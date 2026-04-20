import fs from "fs";
import path from "path";
import initSqlJs from "sql.js";
import { fileURLToPath } from "url";
import { initialAdviceEntries } from "./advice.js";

let db;
let SQL;

const initialAchievements = [
  { id: 1, title: "Держит голову", category: "physical", iconName: "Eye", age: 3 },
  { id: 2, title: "Хватает игрушки", category: "physical", iconName: "Hand", age: 4 },
  { id: 3, title: "Переворачивается", category: "physical", iconName: "Footprints", age: 5 },
  { id: 4, title: "Сидит без поддержки", category: "physical", iconName: "Footprints", age: 7 },
  { id: 5, title: "Ползает", category: "physical", iconName: "Footprints", age: 8 },
  { id: 6, title: "Встает с опорой", category: "physical", iconName: "Footprints", age: 10 },
  { id: 7, title: "Делает первые шаги", category: "physical", iconName: "Footprints", age: 12 },
  { id: 8, title: "Следит за объектами", category: "cognitive", iconName: "Eye", age: 2 },
  { id: 9, title: "Узнает родителей", category: "cognitive", iconName: "Users", age: 4 },
  { id: 10, title: "Реагирует на имя", category: "cognitive", iconName: "MessageCircle", age: 6 },
  { id: 11, title: "Играет в 'ку-ку'", category: "cognitive", iconName: "Smile", age: 8 },
  { id: 12, title: "Понимает 'нет'", category: "cognitive", iconName: "MessageCircle", age: 10 },
  { id: 13, title: "Говорит первые слова", category: "cognitive", iconName: "MessageCircle", age: 12 },
  { id: 14, title: "Социальная улыбка", category: "emotional", iconName: "Smile", age: 2 },
  { id: 15, title: "Смеется", category: "emotional", iconName: "Smile", age: 4 },
  { id: 16, title: "Показывает привязанность", category: "emotional", iconName: "Users", age: 6 },
  { id: 17, title: "Тревога при разлуке", category: "emotional", iconName: "Users", age: 9 },
  { id: 18, title: "Выражает эмоции", category: "emotional", iconName: "Smile", age: 11 },
];

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(process.env.DB_PATH || "./data/app.db");
const wasmDir = path.resolve(__dirname, "../node_modules/sql.js/dist");

export async function initDb() {
  if (db) return db;

  if (!SQL) {
    SQL = await initSqlJs({
      locateFile: (file) => path.join(wasmDir, file),
    });
  }

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  if (fs.existsSync(dbPath)) {
    const data = fs.readFileSync(dbPath);
    db = new SQL.Database(new Uint8Array(data));
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS baby (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      name TEXT NOT NULL,
      birth_date TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS achievements (
      id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      icon_name TEXT NOT NULL,
      age INTEGER NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      language TEXT NOT NULL,
      font_scale REAL NOT NULL DEFAULT 1,
      high_contrast INTEGER NOT NULL DEFAULT 0,
      reduce_motion INTEGER NOT NULL DEFAULT 0,
      active_child_id INTEGER,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS onboarding (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      goal TEXT NOT NULL,
      focus TEXT NOT NULL,
      experience TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS advice_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      language TEXT NOT NULL,
      group_name TEXT NOT NULL,
      text TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      meta TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS children (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      birth_date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS child_achievements (
      child_id INTEGER NOT NULL,
      achievement_id INTEGER NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (child_id, achievement_id)
    );

    CREATE TABLE IF NOT EXISTS diary_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      child_id INTEGER NOT NULL,
      entry_date TEXT NOT NULL,
      note TEXT NOT NULL,
      photo_data TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS growth_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      child_id INTEGER NOT NULL,
      entry_date TEXT NOT NULL,
      weight_kg REAL,
      height_cm REAL,
      temperature_c REAL,
      feedings_count INTEGER,
      stool_note TEXT,
      symptoms_note TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      login TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      photo_data TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_onboarding (
      user_id INTEGER PRIMARY KEY,
      goal TEXT NOT NULL,
      focus TEXT NOT NULL,
      experience TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );
  `);

  seedAchievements();
  ensureSettings();
  ensureSettingsSchema();
  ensureChildrenSchema();
  ensureUsersSchema();
  ensureOnboarding();
  ensureGrowthSchema();
  seedAdviceEntries();
  migrateLegacyBaby();
  persistDb();
  return db;
}

export function getDb() {
  if (!db) {
    throw new Error("Database not initialized");
  }
  return db;
}

export function queryOne(sql, params = []) {
  const database = getDb();
  const stmt = database.prepare(sql);
  stmt.bind(params);
  const row = stmt.step() ? stmt.getAsObject() : null;
  stmt.free();
  return row;
}

export function queryAll(sql, params = []) {
  const database = getDb();
  const stmt = database.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

export function run(sql, params = []) {
  const database = getDb();
  database.run(sql, params);
  persistDb();
}

export function ensureChildAchievements(childId) {
  const existing = queryOne(
    "SELECT COUNT(1) as count FROM child_achievements WHERE child_id = ?",
    [childId]
  );
  if (existing?.count > 0) return;

  const now = new Date().toISOString();
  const achievements = queryAll("SELECT id FROM achievements ORDER BY id");
  const database = getDb();
  const stmt = database.prepare(
    "INSERT INTO child_achievements (child_id, achievement_id, completed, updated_at) VALUES (?, ?, 0, ?)"
  );
  database.run("BEGIN TRANSACTION");
  try {
    for (const item of achievements) {
      stmt.run([childId, item.id, now]);
    }
    database.run("COMMIT");
  } catch (error) {
    database.run("ROLLBACK");
    throw error;
  } finally {
    stmt.free();
  }
}

function seedAchievements() {
  const existing = queryOne("SELECT COUNT(1) as count FROM achievements");
  if (existing?.count > 0) return;

  const now = new Date().toISOString();
  const database = getDb();
  const stmt = database.prepare(
    "INSERT INTO achievements (id, title, category, icon_name, age, completed, updated_at) VALUES (?, ?, ?, ?, ?, 0, ?)"
  );

  database.run("BEGIN TRANSACTION");
  try {
    for (const item of initialAchievements) {
      stmt.run([item.id, item.title, item.category, item.iconName, item.age, now]);
    }
    database.run("COMMIT");
  } catch (error) {
    database.run("ROLLBACK");
    throw error;
  } finally {
    stmt.free();
  }
}

function ensureSettings() {
  const existing = queryOne("SELECT id FROM settings WHERE id = 1");
  if (existing) return;
  const now = new Date().toISOString();
  run(
    "INSERT INTO settings (id, language, font_scale, high_contrast, reduce_motion, updated_at) VALUES (1, ?, 1, 0, 0, ?)",
    ["ru", now]
  );
}

function ensureSettingsSchema() {
  const columns = queryAll("PRAGMA table_info(settings)").map((row) => row.name);
  if (!columns.includes("font_scale")) {
    run("ALTER TABLE settings ADD COLUMN font_scale REAL NOT NULL DEFAULT 1");
  }
  if (!columns.includes("high_contrast")) {
    run(
      "ALTER TABLE settings ADD COLUMN high_contrast INTEGER NOT NULL DEFAULT 0"
    );
  }
  if (!columns.includes("reduce_motion")) {
    run(
      "ALTER TABLE settings ADD COLUMN reduce_motion INTEGER NOT NULL DEFAULT 0"
    );
  }
  if (!columns.includes("active_child_id")) {
    run("ALTER TABLE settings ADD COLUMN active_child_id INTEGER");
  }
  run(
    `UPDATE settings
     SET font_scale = COALESCE(font_scale, 1),
         high_contrast = COALESCE(high_contrast, 0),
         reduce_motion = COALESCE(reduce_motion, 0)
     WHERE id = 1`
  );
}

function ensureChildrenSchema() {
  const columns = queryAll("PRAGMA table_info(children)").map((row) => row.name);
  if (!columns.includes("user_id")) {
    run("ALTER TABLE children ADD COLUMN user_id INTEGER");
  }
  if (!columns.includes("photo_data")) {
    run("ALTER TABLE children ADD COLUMN photo_data TEXT");
  }
}

function ensureUsersSchema() {
  const columns = queryAll("PRAGMA table_info(users)").map((row) => row.name);
  if (!columns.includes("photo_data")) {
    run("ALTER TABLE users ADD COLUMN photo_data TEXT");
  }
}

function ensureOnboarding() {
  const existing = queryOne("SELECT id FROM onboarding WHERE id = 1");
  if (existing) return;
  const now = new Date().toISOString();
  run(
    "INSERT INTO onboarding (id, goal, focus, experience, completed, updated_at) VALUES (1, ?, ?, ?, 0, ?)",
    ["development", "motor", "first", now]
  );
}

function ensureGrowthSchema() {
  const columns = queryAll("PRAGMA table_info(growth_records)").map((row) => row.name);
  if (!columns.includes("temperature_c")) {
    run("ALTER TABLE growth_records ADD COLUMN temperature_c REAL");
  }
  if (!columns.includes("feedings_count")) {
    run("ALTER TABLE growth_records ADD COLUMN feedings_count INTEGER");
  }
  if (!columns.includes("stool_note")) {
    run("ALTER TABLE growth_records ADD COLUMN stool_note TEXT");
  }
  if (!columns.includes("symptoms_note")) {
    run("ALTER TABLE growth_records ADD COLUMN symptoms_note TEXT");
  }
}

function seedAdviceEntries() {
  const existing = queryOne("SELECT COUNT(1) as count FROM advice_entries");
  if (existing?.count > 0) return;
  const now = new Date().toISOString();
  const database = getDb();
  const stmt = database.prepare(
    "INSERT INTO advice_entries (language, group_name, text, updated_at) VALUES (?, ?, ?, ?)"
  );

  database.run("BEGIN TRANSACTION");
  try {
    for (const item of initialAdviceEntries) {
      stmt.run([item.language, item.group, item.text, now]);
    }
    database.run("COMMIT");
  } catch (error) {
    database.run("ROLLBACK");
    throw error;
  } finally {
    stmt.free();
  }
}

function migrateLegacyBaby() {
  const existingChildren = queryOne("SELECT COUNT(1) as count FROM children");
  if (existingChildren?.count > 0) return;

  const legacy = queryOne(
    "SELECT name, birth_date as birthDate FROM baby WHERE id = 1"
  );
  if (!legacy) return;

  const now = new Date().toISOString();
  run(
    "INSERT INTO children (name, birth_date, created_at, updated_at) VALUES (?, ?, ?, ?)",
    [legacy.name, legacy.birthDate, now, now]
  );
  const created = queryOne(
    `SELECT id
     FROM children
     WHERE name = ? AND birth_date = ? AND created_at = ?
     ORDER BY id DESC
     LIMIT 1`,
    [legacy.name, legacy.birthDate, now]
  );
  const childId = created?.id ? Number(created.id) : null;
  if (!childId) return;

  run("UPDATE settings SET active_child_id = ? WHERE id = 1", [childId]);

  const achievements = queryAll(
    "SELECT id, completed FROM achievements ORDER BY id"
  );
  const database = getDb();
  const stmt = database.prepare(
    "INSERT INTO child_achievements (child_id, achievement_id, completed, updated_at) VALUES (?, ?, ?, ?)"
  );
  database.run("BEGIN TRANSACTION");
  try {
    for (const item of achievements) {
      stmt.run([
        childId,
        item.id,
        item.completed ? 1 : 0,
        now,
      ]);
    }
    database.run("COMMIT");
  } catch (error) {
    database.run("ROLLBACK");
    throw error;
  } finally {
    stmt.free();
  }
}

function persistDb() {
  if (!db) return;
  const data = db.export();
  fs.writeFileSync(dbPath, Buffer.from(data));
  backupDb();
}

function backupDb() {
  const dir = path.dirname(dbPath);
  const backupDir = path.join(dir, "backups");
  const today = new Date().toISOString().slice(0, 10);
  const backupPath = path.join(backupDir, `backup-${today}.db`);
  if (fs.existsSync(backupPath)) return;
  fs.mkdirSync(backupDir, { recursive: true });
  fs.copyFileSync(dbPath, backupPath);
}

export function logAdminAction(action, meta = {}) {
  const now = new Date().toISOString();
  run(
    "INSERT INTO admin_logs (action, meta, created_at) VALUES (?, ?, ?)",
    [action, JSON.stringify(meta), now]
  );
}

export function claimLegacyChildrenForUser(userId) {
  const now = new Date().toISOString();
  run(
    "UPDATE children SET user_id = ?, updated_at = ? WHERE user_id IS NULL",
    [userId, now]
  );
}
