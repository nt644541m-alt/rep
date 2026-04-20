import { useEffect, useMemo, useState } from "react";
import {
  Eye,
  Footprints,
  Hand,
  MessageCircle,
  Smile,
  type LucideIcon,
  Users,
} from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuth } from "../auth";
import { getAccountText } from "../accountText";
import { getAchievements, updateAchievement } from "../api";
import { formatMonths, getAchievementTitle, getCategoryLabel, useI18n } from "../i18n";
import { AuthRequiredCard } from "./AuthRequiredCard";

interface Achievement {
  id: number;
  title: string;
  category: "physical" | "cognitive" | "emotional";
  iconName: string;
  age: number;
  completed: boolean;
}

const iconMap: Record<string, LucideIcon> = {
  Eye,
  Hand,
  Footprints,
  Smile,
  MessageCircle,
  Users,
};

export function Tracker() {
  const { t, lang, activeChildId } = useI18n();
  const { user } = useAuth();
  const accountText = getAccountText(lang);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    if (!user) {
      setAchievements([]);
      setIsLoading(false);
      return () => {
        active = false;
      };
    }

    setIsLoading(true);
    setError(null);

    if (!activeChildId) {
      setAchievements([]);
      setIsLoading(false);
      return () => {
        active = false;
      };
    }

    getAchievements(activeChildId)
      .then((data) => {
        if (!active) return;
        setAchievements(data);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : t("error.load"));
      })
      .finally(() => {
        if (!active) return;
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeChildId, t, user]);

  const toggleAchievement = async (id: number) => {
    if (!activeChildId) return;
    const current = achievements.find((achievement) => achievement.id === id);
    if (!current) return;

    const previous = achievements;
    setAchievements((items) =>
      items.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );
    setError(null);

    try {
      await updateAchievement(id, !current.completed, activeChildId);
    } catch (err) {
      setAchievements(previous);
      setError(err instanceof Error ? err.message : t("error.save"));
    }
  };

  const filteredAchievements = achievements.filter((achievement) => {
    if (filter === "all") return true;
    if (filter === "completed") return achievement.completed;
    if (filter === "pending") return !achievement.completed;
    return achievement.category === filter;
  });

  const chartLabels = useMemo(
    () => ({
      physical: getCategoryLabel(lang, "physical"),
      cognitive: getCategoryLabel(lang, "cognitive"),
      emotional: getCategoryLabel(lang, "emotional"),
    }),
    [lang]
  );

  const chartData = useMemo(() => {
    const months = Array.from({ length: 13 }, (_, index) => index + 1);
    return months.map((month) => {
      const physicalCount = achievements.filter(
        (achievement) =>
          achievement.category === "physical" &&
          achievement.age <= month &&
          achievement.completed
      ).length;
      const cognitiveCount = achievements.filter(
        (achievement) =>
          achievement.category === "cognitive" &&
          achievement.age <= month &&
          achievement.completed
      ).length;
      const emotionalCount = achievements.filter(
        (achievement) =>
          achievement.category === "emotional" &&
          achievement.age <= month &&
          achievement.completed
      ).length;

      return {
        month: formatMonths(lang, month),
        [chartLabels.physical]: physicalCount,
        [chartLabels.cognitive]: cognitiveCount,
        [chartLabels.emotional]: emotionalCount,
      };
    });
  }, [achievements, chartLabels, lang]);

  if (!user) {
    return <AuthRequiredCard />;
  }

  const totalAchievements = achievements.length;
  const completedCount = achievements.filter((achievement) => achievement.completed).length;
  const progressPercent = totalAchievements
    ? Math.round((completedCount / totalAchievements) * 100)
    : 0;

  const filters = [
    { id: "all", label: t("tracker.filter.all") },
    { id: "physical", label: t("tracker.filter.physical") },
    { id: "cognitive", label: t("tracker.filter.cognitive") },
    { id: "emotional", label: t("tracker.filter.emotional") },
    { id: "completed", label: t("tracker.filter.completed") },
    { id: "pending", label: t("tracker.filter.pending") },
  ];

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "physical":
        return "text-primary";
      case "cognitive":
        return "text-secondary";
      case "emotional":
        return "text-accent";
      default:
        return "text-foreground";
    }
  };

  if (isLoading && achievements.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8 md:py-12 text-muted-foreground">
        {t("dashboard.loading")}
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
      {error && (
        <div className="mb-6 rounded-[16px] border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {!activeChildId && (
        <div className="mb-6 rounded-[20px] border border-border bg-card px-5 py-4 text-sm text-muted-foreground shadow-sm">
          {accountText.noChildrenYet}
        </div>
      )}

      <div className="mb-8">
        <h2 className="text-2xl md:text-3xl mb-3 text-foreground">{t("tracker.title")}</h2>
        <p className="text-muted-foreground mb-6">{t("tracker.subtitle")}</p>

        <div className="bg-card rounded-[24px] p-6 shadow-lg border border-border">
          <div className="flex justify-between items-center mb-3">
            <span className="text-foreground">{t("tracker.progress")}</span>
            <span className="text-primary text-xl">
              {completedCount} / {totalAchievements}
            </span>
          </div>
          <div className="h-4 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary via-secondary to-accent transition-all duration-500 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {progressPercent}% {t("tracker.done")}
          </p>
        </div>
      </div>

      <div className="bg-card rounded-[24px] p-6 md:p-8 shadow-lg border border-border mb-8">
        <h3 className="text-xl mb-6 text-foreground">{t("tracker.chart")}</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="month" stroke="#8B8B8B" style={{ fontSize: "12px" }} />
            <YAxis stroke="#8B8B8B" style={{ fontSize: "12px" }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#FFFFFF",
                border: "1px solid #E5E7EB",
                borderRadius: "12px",
                padding: "12px",
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey={chartLabels.physical}
              stroke="#FFB5A7"
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey={chartLabels.cognitive}
              stroke="#C3E5DC"
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey={chartLabels.emotional}
              stroke="#B8D8E8"
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mb-6 overflow-x-auto">
        <div className="flex gap-3 min-w-max pb-2">
          {filters.map((filterItem) => (
            <button
              key={filterItem.id}
              onClick={() => setFilter(filterItem.id)}
              className={`px-5 py-3 rounded-[20px] border-2 transition-all whitespace-nowrap ${
                filter === filterItem.id
                  ? "bg-primary text-primary-foreground border-primary shadow-md scale-105"
                  : "bg-card border-border text-foreground hover:bg-muted"
              }`}
            >
              {filterItem.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filteredAchievements.map((achievement) => {
          const Icon = iconMap[achievement.iconName] || Smile;
          return (
            <label
              key={achievement.id}
              className={`flex items-center gap-4 p-5 rounded-[20px] border-2 cursor-pointer transition-all hover:shadow-md ${
                achievement.completed
                  ? "bg-muted/50 border-muted"
                  : "bg-card border-border hover:-translate-y-0.5"
              }`}
            >
              <input
                type="checkbox"
                checked={achievement.completed}
                onChange={() => toggleAchievement(achievement.id)}
                className="w-6 h-6 rounded-lg accent-primary cursor-pointer flex-shrink-0"
              />
              <div
                className={`p-3 rounded-[16px] flex-shrink-0 ${
                  achievement.completed ? "bg-muted" : "bg-primary/10"
                }`}
              >
                <Icon
                  size={24}
                  className={
                    achievement.completed
                      ? "text-muted-foreground"
                      : getCategoryColor(achievement.category)
                  }
                />
              </div>
              <div className="flex-1 min-w-0">
                <h4
                  className={`text-base mb-1 ${
                    achievement.completed
                      ? "line-through text-muted-foreground"
                      : "text-foreground"
                  }`}
                >
                  {getAchievementTitle(lang, achievement.id, achievement.title)}
                </h4>
                <p className="text-sm text-muted-foreground">
                  {t("tracker.age")}: {formatMonths(lang, achievement.age)}
                </p>
              </div>
              <span className="text-xs px-3 py-1 bg-muted rounded-full text-muted-foreground whitespace-nowrap">
                {getCategoryLabel(lang, achievement.category)}
              </span>
            </label>
          );
        })}
      </div>

      {filteredAchievements.length === 0 && (
        <div className="text-center py-12 bg-card rounded-[24px] border border-border">
          <p className="text-muted-foreground">{t("tracker.empty")}</p>
        </div>
      )}
    </div>
  );
}
