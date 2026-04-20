import { useState } from "react";
import { Baby, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { saveBabyData } from "../api";
import { useI18n } from "../i18n";

interface BabyDataFormProps {
  onSave?: () => void;
  initialData?: { name: string; birthDate: string };
  onSubmit?: (data: { name: string; birthDate: string }) => Promise<void>;
}

export function BabyDataForm({ onSave, initialData, onSubmit }: BabyDataFormProps) {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    birthDate: initialData?.birthDate || "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!formData.name || !formData.birthDate) return;
    setIsSaving(true);
    setError(null);

    try {
      if (onSubmit) {
        await onSubmit({
          name: formData.name,
          birthDate: formData.birthDate,
        });
      } else {
        await saveBabyData({
          name: formData.name,
          birthDate: formData.birthDate,
        });
      }

      if (onSave) {
        onSave();
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t("form.saveError"));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-card rounded-[24px] p-6 md:p-8 shadow-lg border border-border">
      <h2 className="text-2xl mb-6 text-foreground flex items-center gap-2">
        <Baby size={28} className="text-primary" />
        {t("form.title")}
      </h2>

      <div className="space-y-6">
        {error && (
          <div className="rounded-[16px] border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}
        <div>
          <label className="block mb-2 text-foreground">{t("form.name.label")}</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder={t("form.name.placeholder")}
            className="w-full px-4 py-3 rounded-[16px] bg-input-background border border-border 
              focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
          />
        </div>

        <div>
          <label className="block mb-2 text-foreground">{t("form.birthDate.label")}</label>
          <input
            type="date"
            value={formData.birthDate}
            onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
            max={new Date().toISOString().split("T")[0]}
            className="w-full px-4 py-3 rounded-[16px] bg-input-background border border-border 
              focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
          />
        </div>

        <button
          onClick={handleSave}
          disabled={!formData.name || !formData.birthDate || isSaving}
          className="w-full bg-primary text-primary-foreground px-6 py-4 rounded-[20px] 
            shadow-md hover:shadow-xl transition-all hover:scale-105 active:scale-95
            disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
            flex items-center justify-center gap-2"
        >
          <Check size={20} />
          <span>{isSaving ? t("form.saving") : t("form.save")}</span>
        </button>
      </div>
    </div>
  );
}
