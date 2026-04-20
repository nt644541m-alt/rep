import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import {
  adminLogin,
  createAdminAdvice,
  deleteAdminAdvice,
  exportAdminData,
  getAdminAdvice,
  getAdminLogs,
  getAdminOverview,
  resetAdminData,
  updateAdminAdvice,
  type AdviceEntry,
  type AdviceGroup,
  type AdminLog,
} from "../api";
import { formatMonths, useI18n } from "../i18n";

type Overview = {
  baby: { name: string; birthDate: string; ageInMonths: number } | null;
  achievements: { total: number; completed: number };
};

const localeMap: Record<string, string> = {
  ru: "ru-RU",
  en: "en-US",
  uz: "uz-UZ",
};

export function Admin() {
  const { t, lang } = useI18n();
  const [token, setToken] = useState(() => sessionStorage.getItem("adminToken") || "");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);

  const [adviceLang, setAdviceLang] = useState<"ru" | "en" | "uz">(() => lang);
  const [adviceGroup, setAdviceGroup] = useState<AdviceGroup>("general");
  const [adviceItems, setAdviceItems] = useState<AdviceEntry[]>([]);
  const [adviceLoading, setAdviceLoading] = useState(false);
  const [adviceError, setAdviceError] = useState<string | null>(null);
  const [newAdviceText, setNewAdviceText] = useState("");

  const logLabels = useMemo<Record<string, string>>(
    () => ({
      login: t("admin.logs.action.login"),
      reset: t("admin.logs.action.reset"),
      export: t("admin.logs.action.export"),
      advice_create: t("admin.logs.action.advice_create"),
      advice_update: t("admin.logs.action.advice_update"),
      advice_delete: t("admin.logs.action.advice_delete"),
    }),
    [t]
  );

  const handleLogout = () => {
    sessionStorage.removeItem("adminToken");
    setToken("");
    setOverview(null);
    setLogs([]);
    setAdviceItems([]);
  };

  const isAuthError = (err: unknown) =>
    err instanceof Error && err.message.toLowerCase().includes("unauthorized");

  const handleAuthError = () => {
    handleLogout();
    setError(t("admin.sessionExpired"));
  };

  const loadOverview = async (adminToken: string, options?: { silent?: boolean }) => {
    if (!options?.silent) {
      setIsLoading(true);
      setError(null);
    }
    try {
      const data = await getAdminOverview(adminToken);
      setOverview(data);
    } catch (err) {
      if (isAuthError(err)) {
        handleAuthError();
      } else {
        setError(t("admin.error"));
      }
    } finally {
      if (!options?.silent) {
        setIsLoading(false);
      }
    }
  };

  const loadLogs = async (adminToken: string) => {
    setLogsLoading(true);
    try {
      const data = await getAdminLogs(adminToken, 20);
      setLogs(data);
    } catch (err) {
      if (isAuthError(err)) {
        handleAuthError();
      }
    } finally {
      setLogsLoading(false);
    }
  };

  const loadAdvice = async (adminToken: string) => {
    setAdviceLoading(true);
    setAdviceError(null);
    try {
      const data = await getAdminAdvice(adminToken, adviceLang, adviceGroup);
      setAdviceItems(data);
    } catch (err) {
      if (isAuthError(err)) {
        handleAuthError();
      } else {
        setAdviceError(t("admin.advice.error"));
      }
    } finally {
      setAdviceLoading(false);
    }
  };

  useEffect(() => {
    if (token && !overview) {
      loadOverview(token);
    }
  }, [token, overview]);

  useEffect(() => {
    if (token) {
      loadLogs(token);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      loadAdvice(token);
    }
  }, [token, adviceLang, adviceGroup]);

  const handleLogin = async (event?: FormEvent) => {
    event?.preventDefault();
    const normalizedUsername = username.trim();
    if (!normalizedUsername || !password) {
      setError(t("admin.loginError"));
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const data = await adminLogin({ username: normalizedUsername, password });
      sessionStorage.setItem("adminToken", data.token);
      setToken(data.token);
      setUsername("");
      setPassword("");
      setShowPassword(false);
      setOverview(null);
    } catch (err) {
      setError(t("admin.loginError"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogoutClick = () => {
    handleLogout();
    setError(null);
  };

  const handleReset = async () => {
    if (!token) return;
    const confirmText = t("admin.reset.confirm");
    if (!window.confirm(confirmText)) return;

    setIsLoading(true);
    setError(null);
    try {
      await resetAdminData(token);
      await loadOverview(token, { silent: true });
      await loadLogs(token);
    } catch (err) {
      if (isAuthError(err)) {
        handleAuthError();
      } else {
        setError(t("admin.error"));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async () => {
    if (!token) return;
    setExporting(true);
    setError(null);
    try {
      const data = await exportAdminData(token);
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `backup-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      await loadLogs(token);
    } catch (err) {
      if (isAuthError(err)) {
        handleAuthError();
      } else {
        setError(t("admin.error"));
      }
    } finally {
      setExporting(false);
    }
  };

  const handleAdviceTextChange = (id: number, text: string) => {
    setAdviceItems((items) =>
      items.map((item) => (item.id === id ? { ...item, text } : item))
    );
  };

  const handleAdviceSave = async (id: number, text: string) => {
    if (!token) return;
    setAdviceError(null);
    try {
      await updateAdminAdvice(token, id, text);
      await loadLogs(token);
    } catch (err) {
      if (isAuthError(err)) {
        handleAuthError();
      } else {
        setAdviceError(t("admin.error"));
      }
    }
  };

  const handleAdviceDelete = async (id: number) => {
    if (!token) return;
    if (!window.confirm(t("admin.advice.delete.confirm"))) return;
    setAdviceError(null);
    try {
      await deleteAdminAdvice(token, id);
      setAdviceItems((items) => items.filter((item) => item.id !== id));
      await loadLogs(token);
    } catch (err) {
      if (isAuthError(err)) {
        handleAuthError();
      } else {
        setAdviceError(t("admin.error"));
      }
    }
  };

  const handleAdviceAdd = async () => {
    if (!token || !newAdviceText.trim()) return;
    setAdviceError(null);
    try {
      const created = await createAdminAdvice(token, {
        language: adviceLang,
        group: adviceGroup,
        text: newAdviceText.trim(),
      });
      setAdviceItems((items) => [...items, created]);
      setNewAdviceText("");
      await loadLogs(token);
    } catch (err) {
      if (isAuthError(err)) {
        handleAuthError();
      } else {
        setAdviceError(t("admin.error"));
      }
    }
  };

  const formatLogTime = (value: string) => {
    const locale = localeMap[lang] || "en-US";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString(locale);
  };

  const passwordToggleLabel =
    lang === "ru"
      ? showPassword
        ? "Скрыть пароль"
        : "Показать пароль"
      : lang === "uz"
        ? showPassword
          ? "Parolni yashirish"
          : "Parolni ko‘rsatish"
        : showPassword
          ? "Hide password"
          : "Show password";

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 md:py-12">
      <div className="bg-card rounded-[24px] p-6 md:p-8 shadow-lg border border-border">
        <div className="flex flex-col gap-2 mb-6">
          <h2 className="text-2xl md:text-3xl text-foreground">{t("admin.title")}</h2>
          <p className="text-muted-foreground">{t("admin.subtitle")}</p>
        </div>

        {token ? (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div className="text-sm text-muted-foreground">{t("admin.loggedIn")}</div>
            <button
              onClick={handleLogoutClick}
              className="px-5 py-3 rounded-[16px] border border-border text-foreground hover:bg-muted"
            >
              {t("admin.logout")}
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleLogin}
            className="grid sm:grid-cols-[1fr_1fr_auto] gap-3 mb-6"
          >
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">{t("admin.username")}</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t("admin.username.placeholder")}
                className="w-full px-4 py-3 rounded-[16px] bg-input-background border border-border 
                  focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">{t("admin.password")}</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("admin.password.placeholder")}
                  className="w-full rounded-[16px] border border-border bg-input-background px-4 py-3 pr-12 text-foreground 
                    focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute inset-y-0 right-3 flex items-center text-muted-foreground hover:text-foreground"
                  aria-label={passwordToggleLabel}
                  title={passwordToggleLabel}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={isLoading}
                className="px-5 py-3 rounded-[16px] bg-primary text-primary-foreground shadow-md disabled:opacity-70"
              >
                {t("admin.login")}
              </button>
            </div>
          </form>
        )}

        {error && (
          <div className="mb-4 rounded-[16px] border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="bg-muted/40 rounded-[20px] p-5 border border-border">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-3">
            <h3 className="text-lg text-foreground">{t("admin.overview")}</h3>
            <div className="flex gap-2">
              <button
                onClick={handleExport}
                disabled={!token || exporting}
                className="px-4 py-2 rounded-[14px] bg-secondary text-secondary-foreground disabled:opacity-60"
              >
                {exporting ? t("admin.exporting") : t("admin.export")}
              </button>
              <button
                onClick={handleReset}
                disabled={isLoading || !token}
                className="px-4 py-2 rounded-[14px] bg-destructive text-destructive-foreground disabled:opacity-60"
              >
                {t("admin.reset")}
              </button>
            </div>
          </div>

          {overview ? (
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-[16px] bg-card p-4 border border-border">
                <p className="text-sm text-muted-foreground mb-2">{t("admin.baby")}</p>
                {overview.baby ? (
                  <div className="space-y-1">
                    <div className="text-foreground font-medium">{overview.baby.name}</div>
                    <div className="text-sm text-muted-foreground">{overview.baby.birthDate}</div>
                    <div className="text-sm text-muted-foreground">
                      {formatMonths(lang, overview.baby.ageInMonths)}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">—</p>
                )}
              </div>
              <div className="rounded-[16px] bg-card p-4 border border-border">
                <p className="text-sm text-muted-foreground mb-2">{t("admin.achievements")}</p>
                <div className="text-foreground font-medium">
                  {overview.achievements.completed} / {overview.achievements.total}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {isLoading ? t("dashboard.loading") : "—"}
            </p>
          )}
        </div>

        {token && (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="bg-card rounded-[20px] p-5 border border-border shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg text-foreground">{t("admin.advice.title")}</h3>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 mb-4">
                <label className="text-sm text-muted-foreground">
                  {t("admin.advice.language")}
                  <select
                    className="mt-2 w-full rounded-[14px] border border-border bg-input-background px-3 py-2 text-foreground"
                    value={adviceLang}
                    onChange={(e) => setAdviceLang(e.target.value as "ru" | "en" | "uz")}
                  >
                    <option value="ru">RU</option>
                    <option value="en">EN</option>
                    <option value="uz">UZ</option>
                  </select>
                </label>
                <label className="text-sm text-muted-foreground">
                  {t("admin.advice.group")}
                  <select
                    className="mt-2 w-full rounded-[14px] border border-border bg-input-background px-3 py-2 text-foreground"
                    value={adviceGroup}
                    onChange={(e) => setAdviceGroup(e.target.value as AdviceGroup)}
                  >
                    <option value="infant">{t("admin.advice.group.infant")}</option>
                    <option value="toddler">{t("admin.advice.group.toddler")}</option>
                    <option value="general">{t("admin.advice.group.general")}</option>
                  </select>
                </label>
              </div>

              {adviceError && (
                <div className="mb-3 rounded-[14px] border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {adviceError}
                </div>
              )}

              {adviceLoading ? (
                <p className="text-sm text-muted-foreground">{t("admin.advice.loading")}</p>
              ) : (
                <div className="space-y-3">
                  {adviceItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-[16px] border border-border bg-muted/30 p-3"
                    >
                      <textarea
                        value={item.text}
                        onChange={(e) => handleAdviceTextChange(item.id, e.target.value)}
                        className="w-full rounded-[12px] border border-border bg-input-background px-3 py-2 text-sm text-foreground"
                        rows={3}
                      />
                      <div className="mt-2 flex gap-2">
                        <button
                          onClick={() => handleAdviceSave(item.id, item.text)}
                          className="px-3 py-2 rounded-[12px] bg-primary text-primary-foreground text-sm"
                        >
                          {t("admin.advice.save")}
                        </button>
                        <button
                          onClick={() => handleAdviceDelete(item.id)}
                          className="px-3 py-2 rounded-[12px] border border-border text-foreground text-sm"
                        >
                          {t("admin.advice.delete")}
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="rounded-[16px] border border-dashed border-border p-3">
                    <textarea
                      value={newAdviceText}
                      onChange={(e) => setNewAdviceText(e.target.value)}
                      placeholder={t("admin.advice.placeholder")}
                      className="w-full rounded-[12px] border border-border bg-input-background px-3 py-2 text-sm text-foreground"
                      rows={3}
                    />
                    <div className="mt-2">
                      <button
                        onClick={handleAdviceAdd}
                        disabled={!newAdviceText.trim()}
                        className="px-3 py-2 rounded-[12px] bg-secondary text-secondary-foreground text-sm disabled:opacity-60"
                      >
                        {t("admin.advice.add")}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-card rounded-[20px] p-5 border border-border shadow-sm">
              <h3 className="text-lg text-foreground mb-3">{t("admin.logs")}</h3>
              {logsLoading ? (
                <p className="text-sm text-muted-foreground">{t("dashboard.loading")}</p>
              ) : logs.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t("admin.logs.empty")}</p>
              ) : (
                <div className="space-y-3">
                  {logs.map((log) => (
                    <div key={log.id} className="rounded-[14px] border border-border p-3">
                      <div className="text-sm text-foreground">
                        {logLabels[log.action] || log.action}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {formatLogTime(log.createdAt)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
