import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Brain, Heart, Sparkles } from "lucide-react";
import { useAuth } from "../auth";
import { getBabyData } from "../api";
import { getTheoryContent, useI18n } from "../i18n";
import { BabyDataForm } from "./BabyDataForm";
import { ImageWithFallback } from "./figma/ImageWithFallback";

export function Home() {
  const navigate = useNavigate();
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const [hasBabyData, setHasBabyData] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const startLabel = t("home.cta.start");

  useEffect(() => {
    let active = true;

    if (!user) {
      setHasBabyData(false);
      setError(null);
      return () => {
        active = false;
      };
    }

    getBabyData()
      .then((data) => {
        if (!active) return;
        setHasBabyData(!!data);
      })
      .catch(() => {
        if (!active) return;
        setError(null);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const handleFormSave = () => {
    setHasBabyData(true);
    setShowForm(false);
    navigate("/dashboard");
  };

  const handlePrimaryAction = () => {
    if (!user) {
      navigate("/dashboard");
      return;
    }
    setShowForm(true);
  };

  const heroLines = t("home.hero.title").split("\n");
  const homeHighlights = {
    ru: [
      "Личный профиль и данные ребенка",
      "Дневник роста, заметок и самочувствия",
      "Гайды, этапы и безопасный мед-раздел",
    ],
    en: [
      "Personal profile and child data",
      "Growth, notes, and wellbeing diary",
      "Guides, milestones, and a safe medical section",
    ],
    uz: [
      "Shaxsiy profil va bola ma'lumotlari",
      "O'sish, qaydlar va holat kundaligi",
      "Gidlar, bosqichlar va xavfsiz tibbiy bo'lim",
    ],
  }[lang];

  const theories = getTheoryContent(lang).map((item) => {
    if (item.id === 1) {
      return { ...item, icon: Heart, color: "bg-primary/10 border-primary" };
    }
    if (item.id === 2) {
      return { ...item, icon: Sparkles, color: "bg-secondary/10 border-secondary" };
    }
    return { ...item, icon: Brain, color: "bg-accent/10 border-accent" };
  });

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="max-w-lg w-full">
            <BabyDataForm onSave={handleFormSave} />
            <button
              onClick={() => setShowForm(false)}
              className="mt-4 w-full px-6 py-3 rounded-[20px] border border-border bg-card text-foreground hover:bg-muted transition-colors"
            >
              {t("home.cancel")}
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="mx-4 mb-6 rounded-[20px] border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <section className="px-4 py-6 md:py-10">
        <div className="bg-card rounded-[24px] overflow-hidden shadow-lg border border-border">
          <div className="grid md:grid-cols-[1.05fr_0.95fr] gap-0">
            <div className="p-6 md:p-10 flex flex-col justify-center">
              <h2 className="text-3xl md:text-4xl mb-4 text-foreground">
                {heroLines.map((part, idx) => (
                  <span key={`${part}-${idx}`}>
                    {part}
                    {idx < heroLines.length - 1 && <br />}
                  </span>
                ))}
              </h2>
              <p className="text-muted-foreground mb-6 text-base md:text-lg leading-relaxed">
                {t("home.hero.subtitle")}
              </p>
              {!hasBabyData ? (
                <button
                  onClick={handlePrimaryAction}
                  className="bg-primary text-primary-foreground px-8 py-4 rounded-[20px] inline-flex items-center justify-center gap-2 shadow-md hover:shadow-xl transition-all hover:scale-105 active:scale-95 text-center"
                >
                  <span>{startLabel}</span>
                  <ArrowRight size={20} />
                </button>
              ) : (
                <Link
                  to="/dashboard"
                  className="bg-primary text-primary-foreground px-8 py-4 rounded-[20px] inline-flex items-center justify-center gap-2 shadow-md hover:shadow-xl transition-all hover:scale-105 active:scale-95 text-center"
                >
                  <span>{startLabel}</span>
                  <ArrowRight size={20} />
                </Link>
              )}
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {theories.map((theory) => (
                  <div
                    key={`hero-${theory.id}`}
                    className="rounded-[18px] border border-border bg-muted/25 px-4 py-3"
                  >
                    <div className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                      {theory.age}
                    </div>
                    <p className="mt-1 text-sm text-foreground">{theory.author}</p>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">{theory.theory}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative h-64 md:h-auto">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1588495644868-1416d25d8b33?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYXBweSUyMG1vdGhlciUyMGJhYnklMjBzbWlsaW5nfGVufDF8fHx8MTc3MjE4MTkyOHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt={t("home.hero.title").replace("\n", " ")}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-4 md:py-6">
        <div className="text-center mb-6">
          <h3 className="text-2xl md:text-3xl mb-3 text-foreground">
            {t("home.science.title")}
          </h3>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {t("home.science.subtitle")}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {theories.map((theory) => {
            const Icon = theory.icon;
            return (
              <div
                key={theory.id}
                className={`bg-card rounded-[24px] p-5 border-2 ${theory.color} shadow-md hover:shadow-xl transition-all hover:-translate-y-1`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-card rounded-[16px] shadow-sm">
                    <Icon size={24} className="text-foreground" />
                  </div>
                  <span className="text-xs px-3 py-1 bg-muted rounded-full text-muted-foreground">
                    {theory.age}
                  </span>
                </div>

                <h4 className="text-lg mb-2 text-foreground">{theory.author}</h4>
                <h5 className="text-base mb-3 text-primary">{theory.theory}</h5>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {theory.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="px-4 pt-2 pb-8 md:pb-10">
        <div className="bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20 rounded-[24px] p-6 md:p-8 border border-border shadow-lg">
          <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <h3 className="text-2xl md:text-3xl mb-4 text-foreground">
                {t("home.cta.title")}
              </h3>
              <p className="text-muted-foreground max-w-xl">
                {t("home.cta.subtitle")}
              </p>
            </div>
              <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
                <div className="grid gap-2 text-sm text-foreground/80">
                  {homeHighlights.map((item) => (
                    <div key={item} className="rounded-[18px] bg-white/70 px-4 py-3">
                      {item}
                    </div>
                  ))}
                </div>
              {!hasBabyData ? (
                <button
                  onClick={handlePrimaryAction}
                  className="bg-card text-foreground px-8 py-4 rounded-[20px] inline-flex items-center justify-center gap-2 shadow-md hover:shadow-xl transition-all hover:scale-105 active:scale-95 border border-border"
                >
                  {startLabel}
                </button>
              ) : (
                <Link
                  to="/dashboard"
                  className="bg-card text-foreground px-8 py-4 rounded-[20px] inline-flex items-center justify-center gap-2 shadow-md hover:shadow-xl transition-all hover:scale-105 active:scale-95 border border-border"
                >
                  {startLabel}
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
