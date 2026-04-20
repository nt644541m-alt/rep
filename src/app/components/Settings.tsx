import { useState } from "react";
import { useI18n } from "../i18n";

const languages = [
  { id: "ru", label: "Русский" },
  { id: "en", label: "English" },
  { id: "uz", label: "O'zbek" },
] as const;

export function Settings() {
  const { lang, setLanguage, t, ui, setUi } = useI18n();
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = async (next: (typeof languages)[number]["id"]) => {
    if (next === lang) return;
    setIsSaving(true);
    await setLanguage(next);
    setIsSaving(false);
  };

  const handleFontScale = async (next: number) => {
    if (next === ui.fontScale) return;
    setIsSaving(true);
    await setUi({ fontScale: next });
    setIsSaving(false);
  };

  const handleToggle = async (key: "highContrast" | "reduceMotion") => {
    setIsSaving(true);
    if (key === "highContrast") {
      await setUi({ highContrast: !ui.highContrast });
    } else {
      await setUi({ reduceMotion: !ui.reduceMotion });
    }
    setIsSaving(false);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 md:py-12">
      <div className="bg-card rounded-[24px] p-6 md:p-8 shadow-lg border border-border">
        <h2 className="text-2xl md:text-3xl mb-2 text-foreground">{t("settings.title")}</h2>
        <p className="text-muted-foreground mb-6">{t("settings.subtitle")}</p>

        <div className="space-y-6">
          <div className="text-sm text-muted-foreground">{t("settings.language")}</div>
          <div className="grid sm:grid-cols-3 gap-3">
            {languages.map((language) => (
              <button
                key={language.id}
                onClick={() => handleChange(language.id)}
                className={`px-5 py-3 rounded-[18px] border-2 transition-all
                  ${
                    lang === language.id
                      ? "bg-primary text-primary-foreground border-primary shadow-md"
                      : "bg-card border-border text-foreground hover:bg-muted"
                  }`}
              >
                {language.label}
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-border">
            <div className="text-sm text-muted-foreground mb-3">
              {t("settings.accessibility")}
            </div>
            <div className="space-y-4">
              <div>
                <div className="text-sm text-muted-foreground mb-2">
                  {t("settings.textSize")}
                </div>
                <div className="grid sm:grid-cols-3 gap-3">
                  {[
                    { value: 1, label: t("settings.textSize.normal") },
                    { value: 1.125, label: t("settings.textSize.large") },
                    { value: 1.25, label: t("settings.textSize.xlarge") },
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => handleFontScale(option.value)}
                      className={`px-5 py-3 rounded-[18px] border-2 transition-all
                        ${
                          ui.fontScale === option.value
                            ? "bg-secondary text-secondary-foreground border-secondary shadow-md"
                            : "bg-card border-border text-foreground hover:bg-muted"
                        }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  onClick={() => handleToggle("highContrast")}
                  className={`px-5 py-3 rounded-[18px] border-2 transition-all text-left
                    ${
                      ui.highContrast
                        ? "bg-primary text-primary-foreground border-primary shadow-md"
                        : "bg-card border-border text-foreground hover:bg-muted"
                    }`}
                  aria-pressed={ui.highContrast}
                >
                  {t("settings.highContrast")}
                </button>
                <button
                  onClick={() => handleToggle("reduceMotion")}
                  className={`px-5 py-3 rounded-[18px] border-2 transition-all text-left
                    ${
                      ui.reduceMotion
                        ? "bg-primary text-primary-foreground border-primary shadow-md"
                        : "bg-card border-border text-foreground hover:bg-muted"
                    }`}
                  aria-pressed={ui.reduceMotion}
                >
                  {t("settings.reduceMotion")}
                </button>
              </div>
            </div>
          </div>
          {isSaving && (
            <p className="text-sm text-muted-foreground">{t("settings.saving")}</p>
          )}
        </div>
      </div>
    </div>
  );
}
