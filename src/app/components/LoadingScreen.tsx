import { useI18n } from "../i18n";

export function LoadingScreen() {
  const { t } = useI18n();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="bg-card border border-border rounded-[24px] px-6 py-4 text-foreground shadow-md">
        {t("dashboard.loading")}
      </div>
    </div>
  );
}
