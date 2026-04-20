import { Suspense } from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "./routes";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { LoadingScreen } from "./components/LoadingScreen";
import { useI18n } from "./i18n";

export default function App() {
  const { t } = useI18n();

  const errorFallback = (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="max-w-md w-full bg-card border border-border rounded-[24px] p-6 text-center shadow-lg">
        <h2 className="text-lg text-foreground mb-2">{t("error.boundary.title")}</h2>
        <p className="text-sm text-muted-foreground mb-4">
          {t("error.boundary.text")}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 rounded-full bg-primary text-primary-foreground"
        >
          {t("error.boundary.reload")}
        </button>
      </div>
    </div>
  );

  return (
    <ErrorBoundary fallback={errorFallback}>
      <Suspense fallback={<LoadingScreen />}>
        <RouterProvider router={router} />
      </Suspense>
    </ErrorBoundary>
  );
}
