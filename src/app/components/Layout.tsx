import { Outlet, Link, useLocation } from "react-router-dom";
import {
  Home as HomeIcon,
  BookOpen,
  HeartPulse,
  TrendingUp,
  CheckSquare,
  Languages,
  UserCircle2,
} from "lucide-react";
import { useAuth } from "../auth";
import { getAccountText } from "../accountText";
import { useI18n } from "../i18n";
import { getMedicalContent } from "../medicalContent";
import { ProfileAvatar } from "./ProfileAvatar";

export function Layout() {
  const location = useLocation();
  const { t, lang, setLanguage } = useI18n();
  const { user } = useAuth();
  const accountText = getAccountText(lang);
  const medicalText = getMedicalContent(lang);
  const languages = ["ru", "en", "uz"] as const;

  const navItems = [
    { path: "/", icon: HomeIcon, label: t("nav.home") },
    { path: "/education", icon: BookOpen, label: t("nav.education") },
    { path: "/medical", icon: HeartPulse, label: medicalText.navLabel },
    { path: "/milestones", icon: TrendingUp, label: t("nav.milestones") },
    { path: "/tracker", icon: CheckSquare, label: t("nav.tracker") },
  ];

  const isActive = (path: string) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(path);
  };

  const handleLanguageToggle = () => {
    const index = languages.indexOf(lang);
    const next = languages[(index + 1) % languages.length];
    void setLanguage(next);
  };

  return (
    <div className="min-h-screen flex flex-col pb-20 md:pb-0">
      <a href="#main-content" className="skip-link">
        {t("layout.skip")}
      </a>
      {/* Верхний заголовок */}
      <header className="bg-card border-b border-border py-4 px-4 md:px-8 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-xl md:text-2xl text-primary">{t("app.title")}</h1>
          <div className="flex items-center gap-3">
            <p className="text-sm text-muted-foreground hidden sm:block">
              {t("app.subtitle")}
            </p>
            <button
              onClick={handleLanguageToggle}
              className="flex items-center gap-2 px-3 py-2 rounded-full border border-border bg-card hover:bg-muted transition-colors"
              aria-label={t("layout.languageToggle")}
              title={t("layout.languageToggle")}
            >
              <Languages size={18} className="text-foreground" />
              <span className="text-xs font-medium text-foreground uppercase">
                {lang}
              </span>
            </button>
            <Link
              to="/dashboard"
              className="flex items-center justify-center w-11 h-11 rounded-full border border-border bg-card hover:bg-muted transition-colors"
              aria-label={accountText.openProfile}
              title={accountText.openProfile}
            >
              {user ? (
                <ProfileAvatar
                  name={user.name}
                  photoData={user.photoData}
                  size="sm"
                />
              ) : (
                <UserCircle2 size={22} className="text-foreground" />
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Основной контент */}
      <main id="main-content" className="flex-1" tabIndex={-1}>
        <Outlet />
      </main>

      {/* Нижняя навигация (mobile-first) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-lg md:hidden">
        <div className="flex justify-around items-center h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <Icon size={24} strokeWidth={active ? 2.5 : 2} />
                <span className="text-xs mt-1">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Боковая навигация (desktop) */}
      <nav className="hidden md:block fixed left-0 top-[73px] bottom-0 w-64 bg-card border-r border-border p-6">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 px-4 py-3 rounded-[20px] transition-all ${
                    active
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "text-foreground hover:bg-muted"
                  }`}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Отступ для десктопа с боковой панелью */}
      <style>{`
        @media (min-width: 768px) {
          main {
            margin-left: 16rem;
          }
        }
      `}</style>
    </div>
  );
}
