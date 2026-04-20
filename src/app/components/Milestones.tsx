import { useEffect, useState } from "react";
import { Activity, Brain, Filter, Heart } from "lucide-react";
import { useAuth } from "../auth";
import { getAccountText } from "../accountText";
import { getBabyData } from "../api";
import { getMilestones, useI18n } from "../i18n";
import { AuthRequiredCard } from "./AuthRequiredCard";

export function Milestones() {
  const { t, lang, activeChildId } = useI18n();
  const { user } = useAuth();
  const accountText = getAccountText(lang);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [babyAge, setBabyAge] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    if (!user || !activeChildId) {
      setBabyAge(null);
      return () => {
        active = false;
      };
    }

    getBabyData(activeChildId)
      .then((data) => {
        if (!active) return;
        setBabyAge(data?.ageInMonths ?? null);
      })
      .catch(() => {
        if (!active) return;
        setBabyAge(null);
      });

    return () => {
      active = false;
    };
  }, [activeChildId, user]);

  if (!user) {
    return <AuthRequiredCard />;
  }

  const categories = [
    { id: "all", label: t("milestones.filter.all"), icon: Filter },
    { id: "physical", label: t("milestones.filter.physical"), icon: Activity },
    { id: "cognitive", label: t("milestones.filter.cognitive"), icon: Brain },
    { id: "emotional", label: t("milestones.filter.emotional"), icon: Heart },
  ];

  const milestones = getMilestones(lang);
  const filteredMilestones = milestones.filter((milestone) => {
    if (selectedCategory !== "all" && milestone.category !== selectedCategory) {
      return false;
    }
    return true;
  });

  const isRelevantForAge = (minAge: number, maxAge: number) => {
    if (babyAge === null) return false;
    return babyAge >= minAge && babyAge <= maxAge;
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "physical":
        return "border-primary bg-primary/10";
      case "cognitive":
        return "border-secondary bg-secondary/10";
      case "emotional":
        return "border-accent bg-accent/10";
      default:
        return "border-border bg-card";
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "physical":
        return Activity;
      case "cognitive":
        return Brain;
      case "emotional":
        return Heart;
      default:
        return Filter;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
      <div className="mb-8">
        <h2 className="text-2xl md:text-3xl mb-3 text-foreground">{t("milestones.title")}</h2>
        <p className="text-muted-foreground">{t("milestones.subtitle")}</p>
      </div>

      {!activeChildId && (
        <div className="mb-8 rounded-[20px] border border-border bg-card px-5 py-4 text-sm text-muted-foreground shadow-sm">
          {accountText.noChildrenYet}
        </div>
      )}

      <div className="mb-8 overflow-x-auto">
        <div className="flex gap-3 min-w-max pb-2">
          {categories.map((category) => {
            const Icon = category.icon;
            const isActive = selectedCategory === category.id;
            return (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-5 py-3 rounded-[20px] border-2 transition-all flex items-center gap-2 ${
                  isActive
                    ? "bg-primary text-primary-foreground border-primary shadow-md scale-105"
                    : "bg-card border-border text-foreground hover:bg-muted"
                }`}
              >
                <Icon size={18} />
                <span>{category.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredMilestones.map((milestone) => {
          const Icon = getCategoryIcon(milestone.category);
          const isRelevant = isRelevantForAge(milestone.minAge, milestone.maxAge);

          return (
            <div
              key={milestone.id}
              className={`rounded-[24px] p-6 border-2 shadow-md transition-all hover:shadow-xl hover:-translate-y-1 ${getCategoryColor(
                milestone.category
              )} ${isRelevant ? "ring-2 ring-primary/50 ring-offset-2" : ""}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-card rounded-[16px] shadow-sm">
                  <Icon size={22} className="text-foreground" />
                </div>
                <span className="text-xs px-3 py-1 bg-card rounded-full text-muted-foreground border border-border">
                  {milestone.ageRange}
                </span>
              </div>

              <h4 className="text-lg mb-2 text-foreground">{milestone.title}</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {milestone.description}
              </p>

              {isRelevant && (
                <div className="mt-4 pt-4 border-t border-border">
                  <span className="text-xs text-primary flex items-center gap-1">
                    <span className="w-2 h-2 bg-primary rounded-full animate-pulse"></span>
                    {t("milestones.relevant")}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filteredMilestones.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">{t("milestones.empty")}</p>
        </div>
      )}
    </div>
  );
}
