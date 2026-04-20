import { useState } from "react";
import { Eye, EyeOff, KeyRound, UserPlus } from "lucide-react";
import { useAuth } from "../auth";
import { getAccountText } from "../accountText";
import { useI18n } from "../i18n";

type Mode = "login" | "register";

export function AuthPanel() {
  const { lang } = useI18n();
  const text = getAccountText(lang);
  const { login, register } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [loginValue, setLoginValue] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const confirmPasswordToggleLabel =
    lang === "ru"
      ? showConfirmPassword
        ? "Скрыть пароль"
        : "Показать пароль"
      : lang === "uz"
        ? showConfirmPassword
          ? "Parolni yashirish"
          : "Parolni ko‘rsatish"
        : showConfirmPassword
          ? "Hide password"
          : "Show password";

  const submit = async () => {
    setError(null);

    if (mode === "register" && password !== confirmPassword) {
      setError(text.passwordMismatch);
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === "register") {
        await register({
          name,
          login: loginValue,
          password,
        });
      } else {
        await login({
          login: loginValue,
          password,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 md:py-12">
      <div className="bg-card rounded-[28px] border border-border shadow-xl overflow-hidden">
        <div className="p-6 md:p-8 border-b border-border bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10">
          <h2 className="text-3xl text-foreground mb-3">{text.authTitle}</h2>
          <p className="text-muted-foreground">{text.authSubtitle}</p>
        </div>

        <div className="p-6 md:p-8 space-y-6">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setMode("login")}
              className={`px-4 py-3 rounded-[18px] border-2 transition-all ${
                mode === "login"
                  ? "bg-primary text-primary-foreground border-primary shadow-md"
                  : "bg-card border-border text-foreground hover:bg-muted"
              }`}
            >
              {text.loginTab}
            </button>
            <button
              onClick={() => setMode("register")}
              className={`px-4 py-3 rounded-[18px] border-2 transition-all ${
                mode === "register"
                  ? "bg-primary text-primary-foreground border-primary shadow-md"
                  : "bg-card border-border text-foreground hover:bg-muted"
              }`}
            >
              {text.registerTab}
            </button>
          </div>

          {error && (
            <div className="rounded-[16px] border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="grid gap-4">
            {mode === "register" && (
              <label className="text-sm text-foreground flex flex-col gap-2">
                {text.nameLabel}
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="w-full px-4 py-3 rounded-[16px] bg-input-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                />
              </label>
            )}

            <label className="text-sm text-foreground flex flex-col gap-2">
              {text.loginLabel}
              <input
                type="text"
                value={loginValue}
                onChange={(event) => setLoginValue(event.target.value)}
                className="w-full px-4 py-3 rounded-[16px] bg-input-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
              />
            </label>

            <label className="text-sm text-foreground flex flex-col gap-2">
              {text.passwordLabel}
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-[16px] border border-border bg-input-background px-4 py-3 pr-12 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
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
            </label>

            {mode === "register" && (
              <label className="text-sm text-foreground flex flex-col gap-2">
                {text.confirmPasswordLabel}
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    className="w-full rounded-[16px] border border-border bg-input-background px-4 py-3 pr-12 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    className="absolute inset-y-0 right-3 flex items-center text-muted-foreground hover:text-foreground"
                    aria-label={confirmPasswordToggleLabel}
                    title={confirmPasswordToggleLabel}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </label>
            )}
          </div>

          <button
            onClick={submit}
            disabled={
              isSubmitting ||
              !loginValue.trim() ||
              !password ||
              (mode === "register" && !name.trim())
            }
            className="w-full bg-primary text-primary-foreground px-6 py-4 rounded-[20px] shadow-md hover:shadow-xl transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {mode === "register" ? <UserPlus size={18} /> : <KeyRound size={18} />}
            <span>
              {isSubmitting
                ? text.loadingButton
                : mode === "register"
                  ? text.registerButton
                  : text.loginButton}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
