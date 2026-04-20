import "dotenv/config";
import cors from "cors";
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";
import {
  initDb,
  queryOne,
  queryAll,
  run,
  logAdminAction,
  ensureChildAchievements,
  claimLegacyChildrenForUser,
} from "./db.js";
import {
  babySchema,
  achievementUpdateSchema,
  settingsSchema,
  adminLoginSchema,
  authLoginSchema,
  authRegisterSchema,
  onboardingSchema,
  adviceEntrySchema,
  adviceUpdateSchema,
  childSchema,
  diaryEntrySchema,
  diaryUpdateSchema,
  growthRecordSchema,
  growthUpdateSchema,
  profileUpdateSchema,
  photoUpdateSchema,
} from "./validation.js";
import { calculateAgeInMonths, isFutureDate, isValidDateString } from "./utils.js";
import { getDailyAdvice } from "./advice.js";

const app = express();
const PORT = Number(process.env.PORT) || 5174;
const NODE_ENV = process.env.NODE_ENV || "development";
const isDev = NODE_ENV !== "production";
const HOST = process.env.HOST || (isDev ? "127.0.0.1" : "0.0.0.0");

app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(express.json({ limit: "600kb", strict: true, type: "application/json" }));

if (isDev) {
  app.use(helmet({ contentSecurityPolicy: false }));
  const devOriginPattern = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || devOriginPattern.test(origin)) {
          return callback(null, true);
        }
        return callback(new Error("Not allowed by CORS"));
      },
    })
  );
} else {
  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          "img-src": ["'self'", "data:", "https://images.unsplash.com"],
          "style-src": ["'self'", "'unsafe-inline'"],
        },
      },
      crossOriginResourcePolicy: { policy: "same-site" },
    })
  );
}

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api", apiLimiter);

await initDb();

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "";
const ADMIN_USER = process.env.ADMIN_USER || "";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";
const ADMIN_ALLOWED_IPS = (process.env.ADMIN_ALLOWED_IPS || "")
  .split(",")
  .map((ip) => ip.trim())
  .filter(Boolean);
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;

const adviceCache = new Map();

function sendError(res, status, code, error) {
  return res.status(status).json({ code, error });
}

function createAttemptLimiter(max, code, error) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    handler: (_req, res) => sendError(res, 429, code, error),
  });
}

const userAuthLimiter = createAttemptLimiter(
  12,
  "AUTH_RATE_LIMIT",
  "Слишком много попыток входа или регистрации. Попробуйте чуть позже."
);

const adminAuthLimiter = createAttemptLimiter(
  6,
  "ADMIN_RATE_LIMIT",
  "Слишком много попыток входа администратора. Попробуйте чуть позже."
);

function timingSafeEqualString(a, b) {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  const maxLen = Math.max(aBuf.length, bBuf.length);
  const aPadded = Buffer.concat([aBuf, Buffer.alloc(maxLen - aBuf.length)]);
  const bPadded = Buffer.concat([bBuf, Buffer.alloc(maxLen - bBuf.length)]);
  const isEqual = aBuf.length === bBuf.length && timingSafeEqual(aPadded, bPadded);
  return isEqual;
}

function normalizeIp(value) {
  if (!value) return "";
  if (value === "::1") return "127.0.0.1";
  return value.startsWith("::ffff:") ? value.slice(7) : value;
}

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return normalizeIp(forwarded.split(",")[0].trim());
  }
  return normalizeIp(req.ip);
}

function isAdminIpAllowed(req) {
  if (ADMIN_ALLOWED_IPS.length === 0) return true;
  const clientIp = getClientIp(req);
  return ADMIN_ALLOWED_IPS.includes(clientIp);
}

function clearAdviceCache(language) {
  for (const key of adviceCache.keys()) {
    if (key.startsWith(`${language}:`)) {
      adviceCache.delete(key);
    }
  }
}

function normalizeLogin(value) {
  return value.trim().toLowerCase();
}

function hashPassword(password, salt = randomBytes(16).toString("hex")) {
  const hash = scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}

function verifyPassword(password, salt, expectedHash) {
  const { hash } = hashPassword(password, salt);
  return timingSafeEqualString(hash, expectedHash);
}

function createSession(userId) {
  const token = randomBytes(32).toString("hex");
  const createdAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  run(
    "INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
    [token, userId, createdAt, expiresAt]
  );
  return token;
}

function readInsertedId(sql, params = []) {
  const row = queryOne(sql, params);
  return row?.id ? Number(row.id) : null;
}

function getTokenFromRequest(req) {
  const authHeader = req.header("authorization") || "";
  if (!authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  return token || null;
}

function getSessionUser(req) {
  const token = getTokenFromRequest(req);
  if (!token) return null;

  run("DELETE FROM sessions WHERE expires_at <= ?", [new Date().toISOString()]);

  const user = queryOne(
    `SELECT u.id, u.name, u.login, u.photo_data as photoData
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token = ? AND s.expires_at > ?`,
    [token, new Date().toISOString()]
  );

  if (!user) return null;
  return {
    token,
    user: {
      id: Number(user.id),
      name: user.name,
      login: user.login,
      photoData: user.photoData || null,
    },
  };
}

function getDefaultChildId(userId) {
  const row = queryOne(
    "SELECT id FROM children WHERE user_id = ? ORDER BY created_at, id LIMIT 1",
    [userId]
  );
  return row?.id ? Number(row.id) : null;
}

function resolveChildId(req, userId) {
  const queryId = typeof req.query.childId === "string" ? Number(req.query.childId) : null;
  if (queryId && Number.isInteger(queryId)) return queryId;
  return getDefaultChildId(userId);
}

if (ADMIN_TOKEN === "change-me") {
  console.warn(
    "Security warning: replace ADMIN_TOKEN in .env with a long random secret before production."
  );
}

function requireUser(req, res, next) {
  const session = getSessionUser(req);
  if (!session) {
    return sendError(
      res,
      401,
      "AUTH_REQUIRED",
      "Чтобы продолжить, войдите в свой профиль."
    );
  }
  req.user = session.user;
  req.sessionToken = session.token;
  return next();
}

function requireAdmin(req, res, next) {
  if (!ADMIN_TOKEN) {
    return res.status(500).json({ error: "Admin token not configured" });
  }
  if (!isAdminIpAllowed(req)) {
    return res.status(403).json({ error: "Admin access denied" });
  }
  const token = req.header("x-admin-token");
  if (token !== ADMIN_TOKEN) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  return next();
}

app.post("/api/auth/register", userAuthLimiter, (req, res) => {
  const parsed = authRegisterSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      "AUTH_REGISTER_INVALID",
      parsed.error.errors[0]?.message || "Проверьте данные для регистрации."
    );
  }

  const name = parsed.data.name.trim();
  const login = normalizeLogin(parsed.data.login);
  const existing = queryOne("SELECT id FROM users WHERE login = ?", [login]);
  if (existing) {
    return sendError(
      res,
      409,
      "AUTH_LOGIN_TAKEN",
      "Такой логин уже занят. Попробуйте другой."
    );
  }

  const { salt, hash } = hashPassword(parsed.data.password);
  const now = new Date().toISOString();
  try {
    run(
      "INSERT INTO users (name, login, password_hash, password_salt, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
      [name, login, hash, salt, now, now]
    );
  } catch (error) {
    if (String(error).toLowerCase().includes("unique")) {
      return sendError(
        res,
        409,
        "AUTH_LOGIN_TAKEN",
        "Такой логин уже занят. Попробуйте другой."
      );
    }
    return sendError(
      res,
      500,
      "AUTH_REGISTER_FAILED",
      "Не удалось создать аккаунт. Попробуйте еще раз."
    );
  }

  const userId = readInsertedId(
    "SELECT id FROM users WHERE login = ? ORDER BY id DESC LIMIT 1",
    [login]
  );
  if (!userId) {
    return sendError(
      res,
      500,
      "AUTH_REGISTER_FAILED",
      "Не удалось создать аккаунт. Попробуйте еще раз."
    );
  }

  const totalUsers = queryOne("SELECT COUNT(1) as total FROM users");
  if (Number(totalUsers?.total || 0) === 1) {
    claimLegacyChildrenForUser(userId);
  }

  const token = createSession(userId);
  return res.json({
    data: {
      token,
      user: {
        id: userId,
        name,
        login,
        photoData: null,
      },
    },
  });
});

app.post("/api/auth/login", userAuthLimiter, (req, res) => {
  const parsed = authLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      "AUTH_LOGIN_INVALID",
      parsed.error.errors[0]?.message || "Введите логин и пароль."
    );
  }

  const login = normalizeLogin(parsed.data.login);
  const user = queryOne(
    "SELECT id, name, login, password_hash as passwordHash, password_salt as passwordSalt, photo_data as photoData FROM users WHERE login = ?",
    [login]
  );

  if (!user || !verifyPassword(parsed.data.password, user.passwordSalt, user.passwordHash)) {
    return sendError(
      res,
      401,
      "AUTH_LOGIN_FAILED",
      "Не удалось войти. Проверьте логин и пароль."
    );
  }

  const token = createSession(Number(user.id));
  return res.json({
    data: {
      token,
      user: {
        id: Number(user.id),
        name: user.name,
        login: user.login,
        photoData: user.photoData || null,
      },
    },
  });
});

app.get("/api/auth/me", (req, res) => {
  const session = getSessionUser(req);
  return res.json({ data: session?.user ?? null });
});

app.post("/api/auth/logout", requireUser, (req, res) => {
  run("DELETE FROM sessions WHERE token = ?", [req.sessionToken]);
  return res.json({ data: { ok: true } });
});

app.put("/api/profile", requireUser, (req, res) => {
  const parsed = profileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      "PROFILE_INVALID",
      parsed.error.errors[0]?.message || "Проверьте имя и фото профиля."
    );
  }

  run(
    "UPDATE users SET name = ?, photo_data = ?, updated_at = ? WHERE id = ?",
    [
      parsed.data.name.trim(),
      parsed.data.photoData || null,
      new Date().toISOString(),
      req.user.id,
    ]
  );

  return res.json({
    data: {
      id: req.user.id,
      name: parsed.data.name.trim(),
      login: req.user.login,
      photoData: parsed.data.photoData || null,
    },
  });
});

app.post("/api/admin/login", adminAuthLimiter, (req, res) => {
  if (!ADMIN_TOKEN || !ADMIN_USER || !ADMIN_PASSWORD) {
    return res.status(500).json({ error: "Admin credentials not configured" });
  }
  if (!isAdminIpAllowed(req)) {
    return res.status(403).json({ error: "Admin access denied" });
  }

  const parsed = adminLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid credentials" });
  }

  const username = normalizeLogin(parsed.data.username);
  const password = parsed.data.password;
  const userOk = timingSafeEqualString(username, normalizeLogin(ADMIN_USER));
  const passOk = timingSafeEqualString(password, ADMIN_PASSWORD);

  if (!userOk || !passOk) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  logAdminAction("login", { username, ip: getClientIp(req) });
  return res.json({ data: { token: ADMIN_TOKEN } });
});

app.get("/api/admin/advice", requireAdmin, (req, res) => {
  const langParam = typeof req.query.lang === "string" ? req.query.lang : "";
  const groupParam = typeof req.query.group === "string" ? req.query.group : "";
  const languages = ["ru", "en", "uz"];
  const groups = ["infant", "toddler", "general"];

  if (!languages.includes(langParam) || !groups.includes(groupParam)) {
    return res.status(400).json({ error: "Invalid advice query" });
  }

  const rows = queryAll(
    "SELECT id, text FROM advice_entries WHERE language = ? AND group_name = ? ORDER BY id",
    [langParam, groupParam]
  );
  return res.json({ data: rows });
});

app.post("/api/admin/advice", requireAdmin, (req, res) => {
  const parsed = adviceEntrySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid advice data" });
  }

  const now = new Date().toISOString();
  run(
    "INSERT INTO advice_entries (language, group_name, text, updated_at) VALUES (?, ?, ?, ?)",
    [parsed.data.language, parsed.data.group, parsed.data.text, now]
  );
  const createdId = readInsertedId(
    `SELECT id
     FROM advice_entries
     WHERE language = ? AND group_name = ? AND text = ? AND updated_at = ?
     ORDER BY id DESC
     LIMIT 1`,
    [parsed.data.language, parsed.data.group, parsed.data.text, now]
  );
  if (!createdId) {
    return res.status(500).json({ error: "Failed to create advice" });
  }

  clearAdviceCache(parsed.data.language);
  logAdminAction("advice_create", {
    id: createdId,
    language: parsed.data.language,
    group: parsed.data.group,
    ip: getClientIp(req),
  });

  return res.json({
    data: {
      id: createdId,
      text: parsed.data.text,
    },
  });
});

app.put("/api/admin/advice/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Invalid id" });
  }

  const parsed = adviceUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid advice data" });
  }

  const existing = queryOne(
    "SELECT language FROM advice_entries WHERE id = ?",
    [id]
  );
  if (!existing) {
    return res.status(404).json({ error: "Advice not found" });
  }

  run("UPDATE advice_entries SET text = ?, updated_at = ? WHERE id = ?", [
    parsed.data.text,
    new Date().toISOString(),
    id,
  ]);
  clearAdviceCache(existing.language);
  logAdminAction("advice_update", {
    id,
    language: existing.language,
    ip: getClientIp(req),
  });

  return res.json({ data: { id, text: parsed.data.text } });
});

app.delete("/api/admin/advice/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Invalid id" });
  }

  const existing = queryOne(
    "SELECT language FROM advice_entries WHERE id = ?",
    [id]
  );
  if (!existing) {
    return res.status(404).json({ error: "Advice not found" });
  }

  run("DELETE FROM advice_entries WHERE id = ?", [id]);
  clearAdviceCache(existing.language);
  logAdminAction("advice_delete", {
    id,
    language: existing.language,
    ip: getClientIp(req),
  });

  return res.json({ data: { ok: true } });
});

app.get("/api/admin/logs", requireAdmin, (req, res) => {
  const rawLimit = typeof req.query.limit === "string" ? req.query.limit : "";
  const parsedLimit = Number.parseInt(rawLimit, 10);
  const limit =
    Number.isFinite(parsedLimit) && parsedLimit > 0
      ? Math.min(parsedLimit, 100)
      : 20;

  const rows = queryAll(
    "SELECT id, action, meta, created_at as createdAt FROM admin_logs ORDER BY id DESC LIMIT ?",
    [limit]
  );

  const data = rows.map((row) => {
    let meta = {};
    try {
      meta = row.meta ? JSON.parse(row.meta) : {};
    } catch {
      meta = {};
    }
    return { ...row, meta };
  });

  return res.json({ data });
});

app.get("/api/admin/export", requireAdmin, (req, res) => {
  const children = queryAll(
    "SELECT id, name, birth_date as birthDate, created_at as createdAt, updated_at as updatedAt FROM children ORDER BY id"
  );
  const childAchievements = queryAll(
    "SELECT child_id as childId, achievement_id as achievementId, completed FROM child_achievements ORDER BY child_id, achievement_id"
  );
  const achievements = queryAll(
    "SELECT id, title, category, icon_name as iconName, age FROM achievements ORDER BY id"
  );
  const settings = queryOne(
    "SELECT language, font_scale as fontScale, high_contrast as highContrast, reduce_motion as reduceMotion, active_child_id as activeChildId FROM settings WHERE id = 1"
  );
  const onboarding = queryOne(
    "SELECT goal, focus, experience, completed FROM onboarding WHERE id = 1"
  );
  const adviceEntries = queryAll(
    "SELECT id, language, group_name as group, text FROM advice_entries ORDER BY id"
  );
  const diaryEntries = queryAll(
    "SELECT id, child_id as childId, entry_date as date, note, photo_data as photoData FROM diary_entries ORDER BY id"
  );
  const growthRecords = queryAll(
    `SELECT id,
            child_id as childId,
            entry_date as date,
            weight_kg as weightKg,
            height_cm as heightCm,
            temperature_c as temperatureC,
            feedings_count as feedingsCount,
            stool_note as stoolNote,
            symptoms_note as symptomsNote
     FROM growth_records
     ORDER BY id`
  );

  logAdminAction("export", { ip: getClientIp(req) });

  return res.json({
    data: {
      children: children.map((row) => ({
        ...row,
        ageInMonths: calculateAgeInMonths(row.birthDate),
      })),
      childAchievements: childAchievements.map((row) => ({
        ...row,
        completed: Boolean(row.completed),
      })),
      achievements,
      settings: settings
        ? {
            language: settings.language,
            fontScale: settings.fontScale,
            highContrast: Boolean(settings.highContrast),
            reduceMotion: Boolean(settings.reduceMotion),
            activeChildId:
              settings.activeChildId != null
                ? Number(settings.activeChildId)
                : null,
          }
        : null,
      onboarding: onboarding
        ? { ...onboarding, completed: Boolean(onboarding.completed) }
        : null,
      advice: adviceEntries,
      diary: diaryEntries,
      growth: growthRecords,
    },
  });
});

app.get("/api/onboarding", requireUser, (req, res) => {
  const row = queryOne(
    "SELECT goal, focus, experience, completed FROM user_onboarding WHERE user_id = ?",
    [req.user.id]
  );
  if (!row) {
    return res.json({
      data: {
        goal: "development",
        focus: "motor",
        experience: "first",
        completed: false,
      },
    });
  }
  return res.json({
    data: {
      goal: row.goal,
      focus: row.focus,
      experience: row.experience,
      completed: Boolean(row.completed),
    },
  });
});

app.put("/api/onboarding", requireUser, (req, res) => {
  const parsed = onboardingSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      "ONBOARDING_INVALID",
      "Проверьте выбранные ответы и попробуйте снова."
    );
  }

  const now = new Date().toISOString();
  run(
    `INSERT INTO user_onboarding (user_id, goal, focus, experience, completed, updated_at)
     VALUES (?, ?, ?, ?, 1, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       goal = excluded.goal,
       focus = excluded.focus,
       experience = excluded.experience,
       completed = 1,
       updated_at = excluded.updated_at`,
    [req.user.id, parsed.data.goal, parsed.data.focus, parsed.data.experience, now]
  );

  return res.json({
    data: {
      ...parsed.data,
      completed: true,
    },
  });
});

app.get("/api/settings", (req, res) => {
  const row = queryOne(
    "SELECT language, font_scale as fontScale, high_contrast as highContrast, reduce_motion as reduceMotion, active_child_id as activeChildId FROM settings WHERE id = 1"
  );
  if (!row) {
    return res.json({
      data: {
        language: "ru",
        fontScale: 1,
        highContrast: false,
        reduceMotion: false,
        activeChildId: null,
      },
    });
  }
  const activeChildId =
    row.activeChildId != null ? Number(row.activeChildId) : null;
  return res.json({
    data: {
      language: row.language || "ru",
      fontScale: typeof row.fontScale === "number" ? row.fontScale : Number(row.fontScale) || 1,
      highContrast: Boolean(row.highContrast),
      reduceMotion: Boolean(row.reduceMotion),
      activeChildId,
    },
  });
});

app.put("/api/settings", (req, res) => {
  const parsed = settingsSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid settings" });
  }

  run(
    "UPDATE settings SET language = ?, font_scale = ?, high_contrast = ?, reduce_motion = ?, active_child_id = ?, updated_at = ? WHERE id = 1",
    [
      parsed.data.language,
      parsed.data.fontScale,
      parsed.data.highContrast ? 1 : 0,
      parsed.data.reduceMotion ? 1 : 0,
      parsed.data.activeChildId ?? null,
      new Date().toISOString(),
    ]
  );

  return res.json({
    data: {
      ...parsed.data,
    },
  });
});

app.get("/api/children", requireUser, (req, res) => {
  const rows = queryAll(
    "SELECT id, name, birth_date as birthDate, photo_data as photoData FROM children WHERE user_id = ? ORDER BY created_at, id",
    [req.user.id]
  );
  const data = rows.map((row) => ({
    ...row,
    photoData: row.photoData || null,
    ageInMonths: calculateAgeInMonths(row.birthDate),
  }));
  return res.json({ data });
});

app.post("/api/children", requireUser, (req, res) => {
  const parsed = childSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      "CHILD_INVALID",
      parsed.error.errors[0]?.message || "Проверьте имя ребенка и дату рождения."
    );
  }

  const name = parsed.data.name.trim();
  const birthDate = parsed.data.birthDate.trim();

  if (!isValidDateString(birthDate)) {
    return sendError(res, 400, "INVALID_BIRTH_DATE", "Проверьте дату рождения ребенка.");
  }

  if (isFutureDate(birthDate)) {
    return sendError(
      res,
      400,
      "BIRTH_DATE_IN_FUTURE",
      "Дата рождения не может быть в будущем."
    );
  }

  const now = new Date().toISOString();
  run(
    "INSERT INTO children (user_id, name, birth_date, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
    [req.user.id, name, birthDate, now, now]
  );
  const childId = readInsertedId(
    `SELECT id
     FROM children
     WHERE user_id = ? AND name = ? AND birth_date = ? AND created_at = ?
     ORDER BY id DESC
     LIMIT 1`,
    [req.user.id, name, birthDate, now]
  );

  if (!childId) {
    return sendError(
      res,
      500,
      "CHILD_CREATE_FAILED",
      "Не удалось создать профиль ребенка. Попробуйте еще раз."
    );
  }

  ensureChildAchievements(childId);

  return res.json({
    data: {
      id: childId,
      name,
      birthDate,
      photoData: null,
      ageInMonths: calculateAgeInMonths(birthDate),
    },
  });
});

app.put("/api/children/:id", requireUser, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return sendError(res, 400, "INVALID_ID", "Не удалось понять, какого ребенка нужно открыть.");
  }

  const parsed = childSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      "CHILD_INVALID",
      parsed.error.errors[0]?.message || "Проверьте имя ребенка и дату рождения."
    );
  }

  const name = parsed.data.name.trim();
  const birthDate = parsed.data.birthDate.trim();

  if (!isValidDateString(birthDate)) {
    return sendError(res, 400, "INVALID_BIRTH_DATE", "Проверьте дату рождения ребенка.");
  }

  if (isFutureDate(birthDate)) {
    return sendError(
      res,
      400,
      "BIRTH_DATE_IN_FUTURE",
      "Дата рождения не может быть в будущем."
    );
  }

  const existing = queryOne(
    "SELECT id, photo_data as photoData FROM children WHERE id = ? AND user_id = ?",
    [id, req.user.id]
  );
  if (!existing) {
    return sendError(
      res,
      404,
      "CHILD_NOT_FOUND",
      "Профиль ребенка не найден."
    );
  }

  run("UPDATE children SET name = ?, birth_date = ?, updated_at = ? WHERE id = ?", [
    name,
    birthDate,
    new Date().toISOString(),
    id,
  ]);

  return res.json({
    data: {
      id,
      name,
      birthDate,
      photoData: existing.photoData || null,
      ageInMonths: calculateAgeInMonths(birthDate),
    },
  });
});

app.put("/api/children/:id/photo", requireUser, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return sendError(res, 400, "INVALID_ID", "Не удалось понять, чье фото нужно обновить.");
  }

  const parsed = photoUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      "PHOTO_INVALID",
      "Не удалось сохранить фото. Выберите изображение поменьше."
    );
  }

  const existing = queryOne(
    "SELECT id, name, birth_date as birthDate FROM children WHERE id = ? AND user_id = ?",
    [id, req.user.id]
  );
  if (!existing) {
    return sendError(
      res,
      404,
      "CHILD_NOT_FOUND",
      "Профиль ребенка не найден."
    );
  }

  run("UPDATE children SET photo_data = ?, updated_at = ? WHERE id = ?", [
    parsed.data.photoData || null,
    new Date().toISOString(),
    id,
  ]);

  return res.json({
    data: {
      id,
      name: existing.name,
      birthDate: existing.birthDate,
      photoData: parsed.data.photoData || null,
      ageInMonths: calculateAgeInMonths(existing.birthDate),
    },
  });
});

app.get("/api/advice", (req, res) => {
  const session = getSessionUser(req);
  const childId = session ? resolveChildId(req, session.user.id) : null;
  const baby = childId && session
    ? queryOne(
        "SELECT birth_date as birthDate FROM children WHERE id = ? AND user_id = ?",
        [childId, session.user.id]
      )
    : null;
  const settings = queryOne("SELECT language FROM settings WHERE id = 1");
  const ageInMonths = baby?.birthDate
    ? calculateAgeInMonths(baby.birthDate)
    : null;

  const langParam = typeof req.query.lang === "string" ? req.query.lang : null;
  const language = ["ru", "en", "uz"].includes(langParam)
    ? langParam
    : settings?.language || "ru";

  const group =
    typeof ageInMonths === "number"
      ? ageInMonths <= 6
        ? "infant"
        : "toddler"
      : "general";
  const today = new Date().toISOString().slice(0, 10);
  for (const key of adviceCache.keys()) {
    if (!key.endsWith(`:${today}`)) {
      adviceCache.delete(key);
    }
  }
  const cacheKey = `${language}:${group}:${today}`;
  const cached = adviceCache.get(cacheKey);
  if (cached) {
    res.set("Cache-Control", "private, max-age=3600");
    return res.json({ data: cached });
  }

  const customRows = queryAll(
    "SELECT text FROM advice_entries WHERE language = ? AND group_name = ? ORDER BY id",
    [language, group]
  );
  const customList = customRows.map((row) => row.text);
  const advice = getDailyAdvice(language, ageInMonths, { list: customList });
  adviceCache.set(cacheKey, advice);
  res.set("Cache-Control", "private, max-age=3600");
  return res.json({ data: advice });
});

app.get("/api/baby", (req, res) => {
  const session = getSessionUser(req);
  if (!session) {
    return res.json({ data: null });
  }

  const childId = resolveChildId(req, session.user.id);
  if (!childId) {
    return res.json({ data: null });
  }

  const row = queryOne(
    "SELECT id, name, birth_date as birthDate FROM children WHERE id = ? AND user_id = ?",
    [childId, session.user.id]
  );

  if (!row) {
    return res.json({ data: null });
  }

  const ageInMonths = calculateAgeInMonths(row.birthDate);
  return res.json({
    data: {
      id: row.id,
      name: row.name,
      birthDate: row.birthDate,
      ageInMonths,
    },
  });
});

app.post("/api/baby", requireUser, (req, res) => {
  const parsed = childSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      "CHILD_INVALID",
      parsed.error.errors[0]?.message || "Проверьте имя ребенка и дату рождения."
    );
  }

  const name = parsed.data.name.trim();
  const birthDate = parsed.data.birthDate.trim();

  if (!isValidDateString(birthDate)) {
    return sendError(res, 400, "INVALID_BIRTH_DATE", "Проверьте дату рождения ребенка.");
  }

  if (isFutureDate(birthDate)) {
    return sendError(
      res,
      400,
      "BIRTH_DATE_IN_FUTURE",
      "Дата рождения не может быть в будущем."
    );
  }

  const now = new Date().toISOString();
  let childId = resolveChildId(req, req.user.id);

  if (childId) {
    const existing = queryOne("SELECT id FROM children WHERE id = ? AND user_id = ?", [
      childId,
      req.user.id,
    ]);
    if (!existing) {
      childId = null;
    }
  }

  if (childId) {
    run(
      "UPDATE children SET name = ?, birth_date = ?, updated_at = ? WHERE id = ?",
      [name, birthDate, now, childId]
    );
  } else {
    run(
      "INSERT INTO children (user_id, name, birth_date, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
      [req.user.id, name, birthDate, now, now]
    );
    childId = readInsertedId(
      `SELECT id
       FROM children
       WHERE user_id = ? AND name = ? AND birth_date = ? AND created_at = ?
       ORDER BY id DESC
       LIMIT 1`,
      [req.user.id, name, birthDate, now]
    );
    if (!childId) {
      return sendError(
        res,
        500,
        "CHILD_CREATE_FAILED",
        "Не удалось создать профиль ребенка. Попробуйте еще раз."
      );
    }
    ensureChildAchievements(childId);
  }

  const ageInMonths = calculateAgeInMonths(birthDate);
  return res.json({
    data: {
      id: childId,
      name,
      birthDate,
      ageInMonths,
    },
  });
});

app.get("/api/achievements", requireUser, (req, res) => {
  const childId = resolveChildId(req, req.user.id);
  if (!childId) {
    return res.json({ data: [] });
  }

  const child = queryOne("SELECT id FROM children WHERE id = ? AND user_id = ?", [
    childId,
    req.user.id,
  ]);
  if (!child) {
    return res.json({ data: [] });
  }

  ensureChildAchievements(childId);
  const rows = queryAll(
    "SELECT a.id, a.title, a.category, a.icon_name as iconName, a.age, ca.completed FROM achievements a JOIN child_achievements ca ON ca.achievement_id = a.id AND ca.child_id = ? ORDER BY a.id",
    [childId]
  );

  return res.json({
    data: rows.map((row) => ({ ...row, completed: Boolean(row.completed) })),
  });
});

app.put("/api/achievements/:id", requireUser, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return sendError(
      res,
      400,
      "INVALID_ID",
      "Не удалось понять, какое достижение вы хотите отметить."
    );
  }

  const parsed = achievementUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      "ACHIEVEMENT_INVALID",
      "Не удалось обновить достижение. Попробуйте еще раз."
    );
  }

  const childIdFromBody =
    typeof req.body?.childId === "number" ? Number(req.body.childId) : null;
  const childId = childIdFromBody || resolveChildId(req, req.user.id);
  if (!childId) {
    return sendError(
      res,
      400,
      "CHILD_NOT_SELECTED",
      "Сначала выберите ребенка."
    );
  }

  const child = queryOne("SELECT id FROM children WHERE id = ? AND user_id = ?", [
    childId,
    req.user.id,
  ]);
  if (!child) {
    return sendError(
      res,
      404,
      "CHILD_NOT_FOUND",
      "Профиль ребенка не найден."
    );
  }

  const existing = queryOne("SELECT id FROM achievements WHERE id = ?", [id]);
  if (!existing) {
    return sendError(
      res,
      404,
      "ACHIEVEMENT_NOT_FOUND",
      "Это достижение не найдено."
    );
  }

  ensureChildAchievements(childId);
  run(
    "UPDATE child_achievements SET completed = ?, updated_at = ? WHERE child_id = ? AND achievement_id = ?",
    [parsed.data.completed ? 1 : 0, new Date().toISOString(), childId, id]
  );

  return res.json({ data: { id, completed: parsed.data.completed } });
});

app.get("/api/diary", requireUser, (req, res) => {
  const childId = resolveChildId(req, req.user.id);
  if (!childId) {
    return res.json({ data: [] });
  }

  const rows = queryAll(
    `SELECT d.id, d.entry_date as date, d.note, d.photo_data as photoData
     FROM diary_entries d
     JOIN children c ON c.id = d.child_id
     WHERE d.child_id = ? AND c.user_id = ?
     ORDER BY d.entry_date DESC, d.id DESC`,
    [childId, req.user.id]
  );
  return res.json({ data: rows });
});

app.post("/api/diary", requireUser, (req, res) => {
  const parsed = diaryEntrySchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      "DIARY_INVALID",
      "Проверьте дату, текст заметки и фото."
    );
  }

  const { childId, date, note, photoData } = parsed.data;
  if (!isValidDateString(date) || isFutureDate(date)) {
    return sendError(
      res,
      400,
      "INVALID_DATE",
      "Проверьте дату записи. Она не должна быть из будущего."
    );
  }

  const child = queryOne("SELECT id FROM children WHERE id = ? AND user_id = ?", [
    childId,
    req.user.id,
  ]);
  if (!child) {
    return sendError(
      res,
      404,
      "CHILD_NOT_FOUND",
      "Профиль ребенка не найден."
    );
  }

  const now = new Date().toISOString();
  run(
    "INSERT INTO diary_entries (child_id, entry_date, note, photo_data, created_at) VALUES (?, ?, ?, ?, ?)",
    [childId, date, note, photoData || null, now]
  );
  const entryId = readInsertedId(
    `SELECT id
     FROM diary_entries
     WHERE child_id = ? AND entry_date = ? AND note = ? AND created_at = ?
     ORDER BY id DESC
     LIMIT 1`,
    [childId, date, note, now]
  );
  if (!entryId) {
    return sendError(
      res,
      500,
      "DIARY_CREATE_FAILED",
      "Не удалось сохранить запись в дневнике."
    );
  }

  return res.json({
    data: {
      id: entryId,
      date,
      note,
      photoData: photoData || null,
    },
  });
});

app.put("/api/diary/:id", requireUser, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return sendError(res, 400, "INVALID_ID", "Не удалось понять, какую запись нужно обновить.");
  }

  const parsed = diaryUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      "DIARY_INVALID",
      "Проверьте текст заметки и фото."
    );
  }

  const existing = queryOne(
    `SELECT d.id
     FROM diary_entries d
     JOIN children c ON c.id = d.child_id
     WHERE d.id = ? AND c.user_id = ?`,
    [id, req.user.id]
  );
  if (!existing) {
    return sendError(
      res,
      404,
      "DIARY_NOT_FOUND",
      "Запись в дневнике не найдена."
    );
  }

  run(
    "UPDATE diary_entries SET note = ?, photo_data = ?, created_at = ? WHERE id = ?",
    [parsed.data.note, parsed.data.photoData || null, new Date().toISOString(), id]
  );

  return res.json({
    data: {
      id,
      note: parsed.data.note,
      photoData: parsed.data.photoData || null,
    },
  });
});

app.delete("/api/diary/:id", requireUser, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return sendError(res, 400, "INVALID_ID", "Не удалось понять, какую запись нужно удалить.");
  }

  const existing = queryOne(
    `SELECT d.id
     FROM diary_entries d
     JOIN children c ON c.id = d.child_id
     WHERE d.id = ? AND c.user_id = ?`,
    [id, req.user.id]
  );
  if (!existing) {
    return sendError(
      res,
      404,
      "DIARY_NOT_FOUND",
      "Запись в дневнике не найдена."
    );
  }

  run("DELETE FROM diary_entries WHERE id = ?", [id]);
  return res.json({ data: { ok: true } });
});

app.get("/api/growth", requireUser, (req, res) => {
  const childId = resolveChildId(req, req.user.id);
  if (!childId) {
    return res.json({ data: [] });
  }

  const rows = queryAll(
    `SELECT g.id,
            g.entry_date as date,
            g.weight_kg as weightKg,
            g.height_cm as heightCm,
            g.temperature_c as temperatureC,
            g.feedings_count as feedingsCount,
            g.stool_note as stoolNote,
            g.symptoms_note as symptomsNote
     FROM growth_records g
     JOIN children c ON c.id = g.child_id
     WHERE g.child_id = ? AND c.user_id = ?
     ORDER BY g.entry_date ASC, g.id ASC`,
    [childId, req.user.id]
  );
  return res.json({ data: rows });
});

app.post("/api/growth", requireUser, (req, res) => {
  const parsed = growthRecordSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      "GROWTH_INVALID",
      "Проверьте дату, рост, вес и данные о самочувствии."
    );
  }

  const {
    childId,
    date,
    weightKg,
    heightCm,
    temperatureC,
    feedingsCount,
    stoolNote,
    symptomsNote,
  } = parsed.data;
  if (!isValidDateString(date) || isFutureDate(date)) {
    return sendError(
      res,
      400,
      "INVALID_DATE",
      "Проверьте дату измерения. Она не должна быть из будущего."
    );
  }

  if (
    weightKg == null &&
    heightCm == null &&
    temperatureC == null &&
    feedingsCount == null &&
    !stoolNote &&
    !symptomsNote
  ) {
    return sendError(
      res,
      400,
      "GROWTH_EMPTY",
      "Добавьте хотя бы один показатель: рост, вес, температуру, кормления, стул или симптомы."
    );
  }

  const child = queryOne("SELECT id FROM children WHERE id = ? AND user_id = ?", [
    childId,
    req.user.id,
  ]);
  if (!child) {
    return sendError(
      res,
      404,
      "CHILD_NOT_FOUND",
      "Профиль ребенка не найден."
    );
  }

  const now = new Date().toISOString();
  run(
    `INSERT INTO growth_records (
       child_id,
       entry_date,
       weight_kg,
       height_cm,
       temperature_c,
       feedings_count,
       stool_note,
       symptoms_note,
       created_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      childId,
      date,
      weightKg ?? null,
      heightCm ?? null,
      temperatureC ?? null,
      feedingsCount ?? null,
      stoolNote || null,
      symptomsNote || null,
      now,
    ]
  );
  const recordId = readInsertedId(
    `SELECT id
     FROM growth_records
     WHERE child_id = ? AND entry_date = ? AND created_at = ?
     ORDER BY id DESC
     LIMIT 1`,
    [childId, date, now]
  );
  if (!recordId) {
    return sendError(
      res,
      500,
      "GROWTH_CREATE_FAILED",
      "Не удалось сохранить измерение."
    );
  }

  return res.json({
    data: {
      id: recordId,
      date,
      weightKg: weightKg ?? null,
      heightCm: heightCm ?? null,
      temperatureC: temperatureC ?? null,
      feedingsCount: feedingsCount ?? null,
      stoolNote: stoolNote || null,
      symptomsNote: symptomsNote || null,
    },
  });
});

app.put("/api/growth/:id", requireUser, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return sendError(res, 400, "INVALID_ID", "Не удалось понять, какое измерение нужно обновить.");
  }

  const parsed = growthUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      "GROWTH_INVALID",
      "Проверьте введенные значения роста, веса и самочувствия."
    );
  }

  const existing = queryOne(
    `SELECT g.id, g.date
     FROM growth_records g
     JOIN children c ON c.id = g.child_id
     WHERE g.id = ? AND c.user_id = ?`,
    [id, req.user.id]
  );
  if (!existing) {
    return sendError(
      res,
      404,
      "GROWTH_NOT_FOUND",
      "Измерение не найдено."
    );
  }

  if (
    parsed.data.weightKg == null &&
    parsed.data.heightCm == null &&
    parsed.data.temperatureC == null &&
    parsed.data.feedingsCount == null &&
    !parsed.data.stoolNote &&
    !parsed.data.symptomsNote
  ) {
    return sendError(
      res,
      400,
      "GROWTH_EMPTY",
      "Добавьте хотя бы один показатель: рост, вес, температуру, кормления, стул или симптомы."
    );
  }

  run(
    `UPDATE growth_records
     SET date = ?,
         weight_kg = ?,
         height_cm = ?,
         temperature_c = ?,
         feedings_count = ?,
         stool_note = ?,
         symptoms_note = ?,
         created_at = ?
     WHERE id = ?`,
    [
      parsed.data.date || existing.date,
      parsed.data.weightKg ?? null,
      parsed.data.heightCm ?? null,
      parsed.data.temperatureC ?? null,
      parsed.data.feedingsCount ?? null,
      parsed.data.stoolNote || null,
      parsed.data.symptomsNote || null,
      new Date().toISOString(),
      id,
    ]
  );

  return res.json({
    data: {
      id,
      date: parsed.data.date || existing.date,
      weightKg: parsed.data.weightKg ?? null,
      heightCm: parsed.data.heightCm ?? null,
      temperatureC: parsed.data.temperatureC ?? null,
      feedingsCount: parsed.data.feedingsCount ?? null,
      stoolNote: parsed.data.stoolNote || null,
      symptomsNote: parsed.data.symptomsNote || null,
    },
  });
});

app.delete("/api/growth/:id", requireUser, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return sendError(res, 400, "INVALID_ID", "Не удалось понять, какое измерение нужно удалить.");
  }

  const existing = queryOne(
    `SELECT g.id
     FROM growth_records g
     JOIN children c ON c.id = g.child_id
     WHERE g.id = ? AND c.user_id = ?`,
    [id, req.user.id]
  );
  if (!existing) {
    return sendError(
      res,
      404,
      "GROWTH_NOT_FOUND",
      "Измерение не найдено."
    );
  }

  run("DELETE FROM growth_records WHERE id = ?", [id]);
  return res.json({ data: { ok: true } });
});

app.get("/api/admin/overview", requireAdmin, (req, res) => {
  const firstChild = queryOne("SELECT id FROM children ORDER BY created_at, id LIMIT 1");
  const activeChildId = firstChild?.id ? Number(firstChild.id) : null;
  const baby = activeChildId
    ? queryOne(
        "SELECT name, birth_date as birthDate FROM children WHERE id = ?",
        [activeChildId]
      )
    : null;
  const ageInMonths = baby?.birthDate
    ? calculateAgeInMonths(baby.birthDate)
    : null;

  const childrenCount = queryOne("SELECT COUNT(1) as total FROM children");
  const achievementTotal = queryOne(
    "SELECT COUNT(1) as total FROM achievements"
  );
  const completedRow = activeChildId
    ? queryOne(
        "SELECT SUM(completed) as completed FROM child_achievements WHERE child_id = ?",
        [activeChildId]
      )
    : null;

  return res.json({
    data: {
      baby: baby ? { ...baby, ageInMonths } : null,
      children: {
        total: childrenCount?.total || 0,
      },
      achievements: {
        total: achievementTotal?.total || 0,
        completed: completedRow?.completed || 0,
      },
    },
  });
});

app.post("/api/admin/reset", requireAdmin, (req, res) => {
  const now = new Date().toISOString();
  run("DELETE FROM baby");
  run("DELETE FROM children");
  run("DELETE FROM child_achievements");
  run("DELETE FROM diary_entries");
  run("DELETE FROM growth_records");
  run("UPDATE achievements SET completed = 0, updated_at = ?", [now]);
  run("UPDATE settings SET active_child_id = NULL, updated_at = ?", [now]);
  logAdminAction("reset", { ip: getClientIp(req) });
  return res.json({ data: { ok: true } });
});

app.use("/api", (req, res) => {
  res.status(404).json({ error: "Not found" });
});

if (!isDev) {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const distPath = path.resolve(__dirname, "../dist");

  app.use(express.static(distPath, { maxAge: "1y", index: false }));
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err instanceof SyntaxError && "body" in err) {
    return sendError(res, 400, "INVALID_JSON", "Не удалось прочитать запрос. Проверьте данные и попробуйте снова.");
  }
  const status = err.status || 500;
  const code = status >= 500 ? "INTERNAL_SERVER_ERROR" : "REQUEST_FAILED";
  return sendError(
    res,
    status,
    code,
    status >= 500
      ? "Сервис временно недоступен. Попробуйте чуть позже."
      : "Не удалось выполнить запрос."
  );
});

app.listen(PORT, HOST, () => {
  console.log(`API server listening on http://${HOST}:${PORT}`);
});
