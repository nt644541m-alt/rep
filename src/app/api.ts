export type BabyData = {
  id?: number;
  name: string;
  birthDate: string;
  ageInMonths: number;
};

export type Child = {
  id: number;
  name: string;
  birthDate: string;
  ageInMonths: number | null;
  photoData?: string | null;
};

export type AuthUser = {
  id: number;
  name: string;
  login: string;
  photoData?: string | null;
};

export type Achievement = {
  id: number;
  title: string;
  category: "physical" | "cognitive" | "emotional";
  iconName: string;
  age: number;
  completed: boolean;
};

export type Settings = {
  language: "ru" | "en" | "uz";
  fontScale: number;
  highContrast: boolean;
  reduceMotion: boolean;
  activeChildId: number | null;
};

export type Onboarding = {
  goal: "sleep" | "feeding" | "development" | "safety";
  focus: "motor" | "speech" | "emotional" | "routine";
  experience: "first" | "experienced";
  completed: boolean;
};

export type AdviceSource = {
  label: string;
  url: string;
};

export type AdviceGroup = "infant" | "toddler" | "general";

export type Advice = {
  text: string;
  date: string;
  language: "ru" | "en" | "uz";
  sources?: AdviceSource[];
  group?: AdviceGroup;
};

export type DiaryEntry = {
  id: number;
  date: string;
  note: string;
  photoData?: string | null;
};

export type GrowthRecord = {
  id: number;
  date: string;
  weightKg?: number | null;
  heightCm?: number | null;
  temperatureC?: number | null;
  feedingsCount?: number | null;
  stoolNote?: string | null;
  symptomsNote?: string | null;
};

export type AdviceEntry = {
  id: number;
  text: string;
};

export type AdminLog = {
  id: number;
  action: string;
  meta: Record<string, unknown>;
  createdAt: string;
};

export type AdminExport = {
  children: Child[];
  childAchievements: Array<{ childId: number; achievementId: number; completed: boolean }>;
  achievements: Array<Omit<Achievement, "completed">>;
  settings: Settings | null;
  onboarding: Onboarding | null;
  advice: Array<{ id: number; language: "ru" | "en" | "uz"; group: AdviceGroup; text: string }>;
  diary: DiaryEntry[];
  growth: GrowthRecord[];
};

type ApiPayload<T> = {
  code?: string;
  data: T;
  error?: string;
  message?: string;
};

const API_BASE = "/api";
const AUTH_TOKEN_KEY = "child-development-auth-token";

function hasWindow() {
  return typeof window !== "undefined";
}

export function getStoredAuthToken() {
  if (!hasWindow()) return null;
  return window.localStorage.getItem(AUTH_TOKEN_KEY);
}

export function setStoredAuthToken(token: string | null) {
  if (!hasWindow()) return;
  if (token) {
    window.localStorage.setItem(AUTH_TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
  }
}

function getFriendlyApiMessage(payload: { code?: string; error?: string; message?: string } | null, status: number) {
  const code = payload?.code;
  const rawMessage = payload?.error || payload?.message || "";

  const codeMessages: Record<string, string> = {
    AUTH_REQUIRED: "Сначала войдите в свой профиль.",
    AUTH_REGISTER_INVALID: "Проверьте данные для регистрации.",
    AUTH_LOGIN_INVALID: "Введите логин и пароль.",
    AUTH_LOGIN_TAKEN: "Такой логин уже занят. Попробуйте другой.",
    AUTH_LOGIN_FAILED: "Не удалось войти. Проверьте логин и пароль.",
    PROFILE_INVALID: "Проверьте имя и фото профиля.",
    PHOTO_INVALID: "Фото не получилось сохранить. Выберите изображение поменьше.",
    CHILD_INVALID: "Проверьте имя ребенка и дату рождения.",
    CHILD_CREATE_FAILED: "Не удалось создать профиль ребенка. Попробуйте еще раз.",
    CHILD_NOT_FOUND: "Профиль ребенка не найден.",
    CHILD_NOT_SELECTED: "Сначала выберите ребенка.",
    INVALID_BIRTH_DATE: "Проверьте дату рождения ребенка.",
    BIRTH_DATE_IN_FUTURE: "Дата рождения не может быть в будущем.",
    INVALID_DATE: "Проверьте дату. Она не должна быть из будущего.",
    DIARY_INVALID: "Проверьте дату, заметку и фото записи.",
    DIARY_NOT_FOUND: "Запись в дневнике не найдена.",
    DIARY_CREATE_FAILED: "Не удалось сохранить запись в дневнике.",
    GROWTH_INVALID: "Проверьте дату, рост, вес и данные о самочувствии.",
    GROWTH_EMPTY: "Добавьте хотя бы один показатель: рост, вес, температуру, кормления, стул или симптомы.",
    GROWTH_NOT_FOUND: "Измерение не найдено.",
    GROWTH_CREATE_FAILED: "Не удалось сохранить измерение.",
    ONBOARDING_INVALID: "Проверьте выбранные ответы и попробуйте снова.",
    ACHIEVEMENT_INVALID: "Не удалось обновить достижение. Попробуйте еще раз.",
    ACHIEVEMENT_NOT_FOUND: "Это достижение не найдено.",
    INVALID_ID: "Не удалось понять, что именно нужно обновить.",
  };

  const rawMessages: Record<string, string> = {
    "Invalid settings": "Не удалось сохранить настройки.",
    "Invalid advice query": "Не удалось загрузить совет дня.",
    "Invalid advice data": "Проверьте текст совета и попробуйте снова.",
    "Advice not found": "Совет не найден.",
    "Server error": "На сервере что-то пошло не так. Попробуйте еще раз чуть позже.",
    "Not found": "Нужная страница или данные не найдены.",
  };

  if (code && codeMessages[code]) {
    return codeMessages[code];
  }
  if (rawMessage && rawMessages[rawMessage]) {
    return rawMessages[rawMessage];
  }
  if (rawMessage) {
    return rawMessage;
  }
  if (status === 401) {
    return "Сессия закончилась. Войдите снова.";
  }
  if (status === 403) {
    return "У вас нет доступа к этому действию.";
  }
  if (status === 404) {
    return "Нужные данные не найдены.";
  }
  if (status >= 500) {
    return "На сервере что-то пошло не так. Попробуйте еще раз чуть позже.";
  }
  return `Не удалось выполнить запрос (${status}).`;
}

async function request<T>(path: string, options?: RequestInit): Promise<ApiPayload<T>> {
  const headers = new Headers(options?.headers || {});
  const token = getStoredAuthToken();

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (options?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const isJson = response.headers.get("content-type")?.includes("application/json");
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    throw new Error(getFriendlyApiMessage(payload, response.status));
  }

  return (payload ?? { data: null }) as ApiPayload<T>;
}

export async function registerUser(input: {
  name: string;
  login: string;
  password: string;
}): Promise<{ token: string; user: AuthUser }> {
  const payload = await request<{ token: string; user: AuthUser }>("/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function loginUser(input: {
  login: string;
  password: string;
}): Promise<{ token: string; user: AuthUser }> {
  const payload = await request<{ token: string; user: AuthUser }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const payload = await request<AuthUser | null>("/auth/me");
  return payload.data ?? null;
}

export async function logoutUser() {
  const payload = await request<{ ok: boolean }>("/auth/logout", {
    method: "POST",
  });
  return payload.data;
}

export async function updateProfile(input: {
  name: string;
  photoData?: string | null;
}): Promise<AuthUser> {
  const payload = await request<AuthUser>("/profile", {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function getBabyData(childId?: number): Promise<BabyData | null> {
  const query = childId ? `?childId=${childId}` : "";
  const payload = await request<BabyData | null>(`/baby${query}`);
  return payload.data ?? null;
}

export async function saveBabyData(input: {
  name: string;
  birthDate: string;
}): Promise<BabyData> {
  const payload = await request<BabyData>("/baby", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function getAchievements(childId?: number): Promise<Achievement[]> {
  const query = childId ? `?childId=${childId}` : "";
  const payload = await request<Achievement[]>(`/achievements${query}`);
  return payload.data ?? [];
}

export async function updateAchievement(
  id: number,
  completed: boolean,
  childId?: number
): Promise<{ id: number; completed: boolean }> {
  const payload = await request<{ id: number; completed: boolean }>(`/achievements/${id}`, {
    method: "PUT",
    body: JSON.stringify({ completed, childId }),
  });
  return payload.data;
}

export async function getSettings(): Promise<Settings | null> {
  const payload = await request<Settings | null>("/settings");
  return payload.data ?? null;
}

export async function saveSettings(input: Settings): Promise<Settings> {
  const payload = await request<Settings>("/settings", {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function getOnboarding(): Promise<Onboarding | null> {
  const payload = await request<Onboarding | null>("/onboarding");
  return payload.data ?? null;
}

export async function saveOnboarding(input: Omit<Onboarding, "completed">): Promise<Onboarding> {
  const payload = await request<Onboarding>("/onboarding", {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function getAdvice(
  lang?: "ru" | "en" | "uz",
  childId?: number
): Promise<Advice | null> {
  const params = new URLSearchParams();
  if (lang) params.set("lang", lang);
  if (childId) params.set("childId", String(childId));
  const query = params.toString();
  const payload = await request<Advice | null>(`/advice${query ? `?${query}` : ""}`);
  return payload.data ?? null;
}

export async function getChildren(): Promise<Child[]> {
  const payload = await request<Child[]>("/children");
  return payload.data ?? [];
}

export async function createChild(input: { name: string; birthDate: string }): Promise<Child> {
  const payload = await request<Child>("/children", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function updateChild(
  id: number,
  input: { name: string; birthDate: string }
): Promise<Child> {
  const payload = await request<Child>(`/children/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function updateChildPhoto(id: number, photoData?: string | null): Promise<Child> {
  const payload = await request<Child>(`/children/${id}/photo`, {
    method: "PUT",
    body: JSON.stringify({ photoData: photoData ?? null }),
  });
  return payload.data;
}

export async function getDiaryEntries(childId?: number): Promise<DiaryEntry[]> {
  const query = childId ? `?childId=${childId}` : "";
  const payload = await request<DiaryEntry[]>(`/diary${query}`);
  return payload.data ?? [];
}

export async function addDiaryEntry(input: {
  childId: number;
  date: string;
  note: string;
  photoData?: string | null;
}): Promise<DiaryEntry> {
  const payload = await request<DiaryEntry>("/diary", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function updateDiaryEntry(
  id: number,
  input: { note: string; photoData?: string | null }
): Promise<DiaryEntry> {
  const payload = await request<DiaryEntry>(`/diary/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function deleteDiaryEntry(id: number) {
  const payload = await request<{ ok: boolean }>(`/diary/${id}`, {
    method: "DELETE",
  });
  return payload.data;
}

export async function getGrowthRecords(childId?: number): Promise<GrowthRecord[]> {
  const query = childId ? `?childId=${childId}` : "";
  const payload = await request<GrowthRecord[]>(`/growth${query}`);
  return payload.data ?? [];
}

export async function addGrowthRecord(input: {
  childId: number;
  date: string;
  weightKg?: number | null;
  heightCm?: number | null;
  temperatureC?: number | null;
  feedingsCount?: number | null;
  stoolNote?: string | null;
  symptomsNote?: string | null;
}): Promise<GrowthRecord> {
  const payload = await request<GrowthRecord>("/growth", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function updateGrowthRecord(
  id: number,
  input: {
    date?: string;
    weightKg?: number | null;
    heightCm?: number | null;
    temperatureC?: number | null;
    feedingsCount?: number | null;
    stoolNote?: string | null;
    symptomsNote?: string | null;
  }
): Promise<GrowthRecord> {
  const payload = await request<GrowthRecord>(`/growth/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function deleteGrowthRecord(id: number) {
  const payload = await request<{ ok: boolean }>(`/growth/${id}`, {
    method: "DELETE",
  });
  return payload.data;
}

export async function getAdminOverview(token: string) {
  const payload = await request("/admin/overview", {
    headers: { "x-admin-token": token },
  });
  return payload?.data ?? null;
}

export async function getAdminAdvice(
  token: string,
  language: "ru" | "en" | "uz",
  group: AdviceGroup
): Promise<AdviceEntry[]> {
  const payload = await request<AdviceEntry[]>(`/admin/advice?lang=${language}&group=${group}`, {
    headers: { "x-admin-token": token },
  });
  return payload.data ?? [];
}

export async function createAdminAdvice(
  token: string,
  input: { language: "ru" | "en" | "uz"; group: AdviceGroup; text: string }
): Promise<AdviceEntry> {
  const payload = await request<AdviceEntry>("/admin/advice", {
    method: "POST",
    headers: { "x-admin-token": token },
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function updateAdminAdvice(
  token: string,
  id: number,
  text: string
): Promise<AdviceEntry> {
  const payload = await request<AdviceEntry>(`/admin/advice/${id}`, {
    method: "PUT",
    headers: { "x-admin-token": token },
    body: JSON.stringify({ text }),
  });
  return payload.data;
}

export async function deleteAdminAdvice(token: string, id: number) {
  const payload = await request<{ ok: boolean }>(`/admin/advice/${id}`, {
    method: "DELETE",
    headers: { "x-admin-token": token },
  });
  return payload.data;
}

export async function getAdminLogs(token: string, limit = 20): Promise<AdminLog[]> {
  const payload = await request<AdminLog[]>(`/admin/logs?limit=${limit}`, {
    headers: { "x-admin-token": token },
  });
  return payload.data ?? [];
}

export async function exportAdminData(token: string): Promise<AdminExport> {
  const payload = await request<AdminExport>("/admin/export", {
    headers: { "x-admin-token": token },
  });
  return payload.data;
}

export async function adminLogin(input: {
  username: string;
  password: string;
}): Promise<{ token: string }> {
  const payload = await request<{ token: string }>("/admin/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function resetAdminData(token: string) {
  const payload = await request<{ ok: boolean }>("/admin/reset", {
    method: "POST",
    headers: { "x-admin-token": token },
  });
  return payload.data;
}
