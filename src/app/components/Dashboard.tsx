import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  CheckSquare,
  HeartPulse,
  LogOut,
  Milk,
  Pencil,
  Plus,
  Ruler,
  Scale,
  Sparkles,
  Thermometer,
  Trash2,
  TrendingUp,
  Upload,
  X,
} from "lucide-react";
import { useAuth } from "../auth";
import { getAccountText } from "../accountText";
import {
  addDiaryEntry,
  addGrowthRecord,
  createChild,
  deleteDiaryEntry,
  deleteGrowthRecord,
  getAdvice,
  getBabyData,
  getChildren,
  getDiaryEntries,
  getGrowthRecords,
  updateGrowthRecord,
  updateChildPhoto,
  type Advice,
  type BabyData,
  type Child,
  type DiaryEntry,
  type GrowthRecord,
} from "../api";
import { MAX_IMAGE_DATA_URL_LENGTH, resizeImage } from "../image";
import { formatMonths, getNextMilestoneText, useI18n } from "../i18n";
import { getMedicalContent } from "../medicalContent";
import { AuthPanel } from "./AuthPanel";
import { BabyDataForm } from "./BabyDataForm";
import { ProfileAvatar } from "./ProfileAvatar";

const todayIso = () => new Date().toISOString().slice(0, 10);

function formatDisplayDate(lang: string, date: string) {
  try {
    return new Date(date).toLocaleDateString(lang, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return date;
  }
}

const growthUi = {
  ru: {
    title: "Дневник роста и самочувствия",
    subtitle: "Храните не только рост и вес, но и температуру, кормления, стул и симптомы за день.",
    temperature: "Температура (°C)",
    feedings: "Кормлений за день",
    feedingsValue: "кормлений",
    stool: "Стул",
    symptoms: "Симптомы и заметки",
    stoolPlaceholder: "Например: обычный, жидкий, был 2 раза",
    symptomsPlaceholder: "Например: кашель, сыпь, плохой аппетит",
    missing: "Добавьте хотя бы один показатель или заметку о самочувствии.",
    editing: "Сейчас вы редактируете запись. После сохранения карточка обновится без перезагрузки.",
    save: "Сохранить запись",
    cancel: "Отменить",
    edit: "Редактировать",
    create: "Добавить запись",
    noTemperature: "Температура не указана",
    noFeedings: "Кормления не указаны",
    noStool: "Стул не указан",
    noSymptoms: "Симптомы не указаны",
  },
  en: {
    title: "Growth and wellbeing diary",
    subtitle: "Save not only weight and height, but also temperature, feedings, stool, and symptom notes.",
    temperature: "Temperature (°C)",
    feedings: "Feedings today",
    feedingsValue: "feedings",
    stool: "Stool",
    symptoms: "Symptoms and notes",
    stoolPlaceholder: "For example: normal, loose, twice today",
    symptomsPlaceholder: "For example: cough, rash, low appetite",
    missing: "Add at least one metric or a wellbeing note.",
    editing: "You are editing an existing entry. Saving will update the card in place.",
    save: "Save entry",
    cancel: "Cancel",
    edit: "Edit",
    create: "Add entry",
    noTemperature: "No temperature",
    noFeedings: "No feedings",
    noStool: "No stool notes",
    noSymptoms: "No symptom notes",
  },
  uz: {
    title: "O'sish va holat kundaligi",
    subtitle: "Bo'y va vazndan tashqari harorat, emizishlar, najas va simptomlarni ham yozib boring.",
    temperature: "Harorat (°C)",
    feedings: "Bir kunda emizishlar",
    feedingsValue: "emizish",
    stool: "Najas",
    symptoms: "Simptomlar va izohlar",
    stoolPlaceholder: "Masalan: odatiy, suyuq, 2 marta bo'ldi",
    symptomsPlaceholder: "Masalan: yo'tal, toshma, ishtaha past",
    missing: "Kamida bitta ko'rsatkich yoki holat izohini kiriting.",
    editing: "Siz mavjud yozuvni tahrir qilyapsiz. Saqlagandan keyin karta shu yerning o'zida yangilanadi.",
    save: "Yozuvni saqlash",
    cancel: "Bekor qilish",
    edit: "Tahrirlash",
    create: "Yozuv qo'shish",
    noTemperature: "Harorat yo'q",
    noFeedings: "Emizishlar kiritilmagan",
    noStool: "Najas izohi yo'q",
    noSymptoms: "Simptom izohi yo'q",
  },
} as const;

export function Dashboard() {
  const { user, isLoading: isAuthLoading, logout, saveProfile } = useAuth();
  const { t, lang, activeChildId, setActiveChildId } = useI18n();
  const accountText = getAccountText(lang);
  const medicalText = getMedicalContent(lang);
  const growthText = growthUi[lang];
  const [children, setChildren] = useState<Child[]>([]);
  const [babyData, setBabyData] = useState<BabyData | null>(null);
  const [advice, setAdvice] = useState<Advice | null>(null);
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>([]);
  const [growthRecords, setGrowthRecords] = useState<GrowthRecord[]>([]);
  const [profileName, setProfileName] = useState("");
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [diaryDate, setDiaryDate] = useState(todayIso());
  const [diaryNote, setDiaryNote] = useState("");
  const [diaryPhoto, setDiaryPhoto] = useState<string | null>(null);
  const [diaryError, setDiaryError] = useState<string | null>(null);
  const [growthDate, setGrowthDate] = useState(todayIso());
  const [growthWeight, setGrowthWeight] = useState("");
  const [growthHeight, setGrowthHeight] = useState("");
  const [growthTemperature, setGrowthTemperature] = useState("");
  const [growthFeedings, setGrowthFeedings] = useState("");
  const [growthStool, setGrowthStool] = useState("");
  const [growthSymptoms, setGrowthSymptoms] = useState("");
  const [editingGrowthId, setEditingGrowthId] = useState<number | null>(null);
  const [growthError, setGrowthError] = useState<string | null>(null);
  const [isLoadingChildren, setIsLoadingChildren] = useState(true);
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(true);
  const [isSavingDiary, setIsSavingDiary] = useState(false);
  const [isSavingGrowth, setIsSavingGrowth] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [childPhotoBusyId, setChildPhotoBusyId] = useState<number | null>(null);
  const [showAddChild, setShowAddChild] = useState(false);

  useEffect(() => {
    if (!user) {
      setProfileName("");
      return;
    }
    setProfileName(user.name);
  }, [user]);

  useEffect(() => {
    let active = true;
    if (!user) {
      setChildren([]);
      setIsLoadingChildren(false);
      return () => {
        active = false;
      };
    }
    setIsLoadingChildren(true);
    getChildren()
      .then((data) => {
        if (!active) return;
        setChildren(data);
      })
      .catch(() => {
        if (!active) return;
        setChildren([]);
      })
      .finally(() => {
        if (!active) return;
        setIsLoadingChildren(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!user) {
      if (activeChildId != null) {
        void setActiveChildId(null);
      }
      return;
    }
    if (children.length === 0) {
      if (activeChildId != null) {
        void setActiveChildId(null);
      }
      return;
    }
    if (!activeChildId || !children.some((child) => child.id === activeChildId)) {
      void setActiveChildId(children[0].id);
    }
  }, [activeChildId, children, setActiveChildId, user]);

  useEffect(() => {
    let active = true;
    if (!user || !activeChildId) {
      setBabyData(null);
      setDiaryEntries([]);
      setGrowthRecords([]);
      resetGrowthForm();
      return () => {
        active = false;
      };
    }
    resetGrowthForm();
    getBabyData(activeChildId).then((data) => {
      if (active) setBabyData(data);
    }).catch(() => {
      if (active) setBabyData(null);
    });
    getDiaryEntries(activeChildId).then((data) => {
      if (active) setDiaryEntries(data);
    }).catch(() => {
      if (active) setDiaryEntries([]);
    });
    getGrowthRecords(activeChildId).then((data) => {
      if (active) setGrowthRecords(data);
    }).catch(() => {
      if (active) setGrowthRecords([]);
    });
    return () => {
      active = false;
    };
  }, [activeChildId, user]);

  useEffect(() => {
    let active = true;
    if (!user || !activeChildId) {
      setAdvice(null);
      setIsLoadingAdvice(false);
      return () => {
        active = false;
      };
    }
    setIsLoadingAdvice(true);
    getAdvice(lang, activeChildId)
      .then((data) => {
        if (active) setAdvice(data);
      })
      .catch(() => {
        if (active) setAdvice(null);
      })
      .finally(() => {
        if (active) setIsLoadingAdvice(false);
      });
    return () => {
      active = false;
    };
  }, [activeChildId, lang, user]);

  const nextStage = useMemo(() => {
    if (!babyData?.birthDate || babyData.ageInMonths == null) return null;
    const milestones = [3, 6, 9, 12, 18];
    const next = milestones.find((value) => babyData.ageInMonths < value) ?? 18;
    const date = new Date(babyData.birthDate);
    date.setMonth(date.getMonth() + next);
    return {
      text: getNextMilestoneText(lang, babyData.ageInMonths),
      date: formatDisplayDate(lang, date.toISOString().slice(0, 10)),
    };
  }, [babyData, lang]);

  const sortedGrowthRecords = useMemo(
    () => [...growthRecords].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id),
    [growthRecords]
  );

  const quickLinks = [
    { to: "/education", title: t("dashboard.link.education"), desc: t("dashboard.link.education.desc"), icon: BookOpen },
    { to: "/medical", title: medicalText.quickLinkTitle, desc: medicalText.quickLinkDesc, icon: HeartPulse },
    { to: "/milestones", title: t("dashboard.link.milestones"), desc: t("dashboard.link.milestones.desc"), icon: TrendingUp },
    { to: "/tracker", title: t("dashboard.link.tracker"), desc: t("dashboard.link.tracker.desc"), icon: CheckSquare },
  ];

  const resetGrowthForm = () => {
    setEditingGrowthId(null);
    setGrowthDate(todayIso());
    setGrowthWeight("");
    setGrowthHeight("");
    setGrowthTemperature("");
    setGrowthFeedings("");
    setGrowthStool("");
    setGrowthSymptoms("");
    setGrowthError(null);
  };

  const readAndResize = async (file: File) => {
    const resized = await resizeImage(file, 960, 0.82);
    if (resized.length > MAX_IMAGE_DATA_URL_LENGTH) {
      throw new Error("Фото получилось слишком большим. Выберите изображение поменьше.");
    }
    return resized;
  };

  const handleAddChild = async (data: { name: string; birthDate: string }) => {
    const created = await createChild(data);
    setChildren((previous) => [...previous, created]);
    await setActiveChildId(created.id);
    setShowAddChild(false);
  };

  const handleProfileSave = async () => {
    if (!user) return;
    setIsSavingProfile(true);
    setProfileError(null);
    setProfileMessage(null);
    try {
      await saveProfile({ name: profileName.trim() || user.name, photoData: user.photoData || null });
      setProfileMessage(accountText.profileSaved);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : t("error.save"));
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleProfilePhoto = async (file: File | null) => {
    if (!user || !file) return;
    setIsSavingProfile(true);
    setProfileError(null);
    setProfileMessage(null);
    try {
      const photoData = await readAndResize(file);
      await saveProfile({ name: profileName.trim() || user.name, photoData });
      setProfileMessage(accountText.photoSaved);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : t("error.save"));
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleRemoveProfilePhoto = async () => {
    if (!user) return;
    setIsSavingProfile(true);
    setProfileError(null);
    setProfileMessage(null);
    try {
      await saveProfile({ name: profileName.trim() || user.name, photoData: null });
      setProfileMessage(accountText.photoRemoved);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : t("error.save"));
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChildPhoto = async (child: Child, file: File | null) => {
    if (!file) return;
    setChildPhotoBusyId(child.id);
    setProfileError(null);
    setProfileMessage(null);
    try {
      const photoData = await readAndResize(file);
      const updated = await updateChildPhoto(child.id, photoData);
      setChildren((items) => items.map((item) => (item.id === child.id ? updated : item)));
      setProfileMessage(`${child.name}: ${accountText.photoSaved}`);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : t("error.save"));
    } finally {
      setChildPhotoBusyId(null);
    }
  };

  const handleRemoveChildPhoto = async (child: Child) => {
    setChildPhotoBusyId(child.id);
    setProfileError(null);
    setProfileMessage(null);
    try {
      const updated = await updateChildPhoto(child.id, null);
      setChildren((items) => items.map((item) => (item.id === child.id ? updated : item)));
      setProfileMessage(`${child.name}: ${accountText.photoRemoved}`);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : t("error.save"));
    } finally {
      setChildPhotoBusyId(null);
    }
  };

  const handleDiaryPhotoChange = async (file: File | null) => {
    if (!file) return;
    setDiaryError(null);
    try {
      const resized = await readAndResize(file);
      setDiaryPhoto(resized);
    } catch (err) {
      setDiaryError(err instanceof Error ? err.message : t("error.save"));
    }
  };

  const handleAddDiary = async () => {
    if (!activeChildId || !diaryNote || !diaryDate) return;
    setIsSavingDiary(true);
    setDiaryError(null);
    try {
      const created = await addDiaryEntry({ childId: activeChildId, date: diaryDate, note: diaryNote, photoData: diaryPhoto });
      setDiaryEntries((previous) => [created, ...previous]);
      setDiaryNote("");
      setDiaryPhoto(null);
      setDiaryDate(todayIso());
    } catch (err) {
      setDiaryError(err instanceof Error ? err.message : t("error.save"));
    } finally {
      setIsSavingDiary(false);
    }
  };

  const handleDeleteDiary = async (id: number) => {
    if (!window.confirm(t("diary.delete.confirm"))) return;
    try {
      await deleteDiaryEntry(id);
      setDiaryEntries((previous) => previous.filter((entry) => entry.id !== id));
    } catch (err) {
      setDiaryError(err instanceof Error ? err.message : t("error.save"));
    }
  };

  const handleAddGrowth = async () => {
    if (!activeChildId || !growthDate) return;
    const weight = growthWeight ? Number(growthWeight) : null;
    const height = growthHeight ? Number(growthHeight) : null;
    const temperature = growthTemperature ? Number(growthTemperature) : null;
    const feedings = growthFeedings ? Number(growthFeedings) : null;
    const stoolNote = growthStool.trim();
    const symptomsNote = growthSymptoms.trim();
    if (
      weight == null &&
      height == null &&
      temperature == null &&
      feedings == null &&
      !stoolNote &&
      !symptomsNote
    ) {
      setGrowthError(growthText.missing);
      return;
    }
    setIsSavingGrowth(true);
    setGrowthError(null);
    try {
      if (editingGrowthId) {
        const updated = await updateGrowthRecord(editingGrowthId, {
          date: growthDate,
          weightKg: weight,
          heightCm: height,
          temperatureC: temperature,
          feedingsCount: feedings,
          stoolNote: stoolNote || null,
          symptomsNote: symptomsNote || null,
        });
        setGrowthRecords((previous) =>
          previous.map((entry) => (entry.id === editingGrowthId ? { ...entry, ...updated } : entry))
        );
      } else {
        const created = await addGrowthRecord({
          childId: activeChildId,
          date: growthDate,
          weightKg: weight,
          heightCm: height,
          temperatureC: temperature,
          feedingsCount: feedings,
          stoolNote: stoolNote || null,
          symptomsNote: symptomsNote || null,
        });
        setGrowthRecords((previous) => [created, ...previous]);
      }
      resetGrowthForm();
    } catch (err) {
      setGrowthError(err instanceof Error ? err.message : t("error.save"));
    } finally {
      setIsSavingGrowth(false);
    }
  };

  const handleEditGrowth = (entry: GrowthRecord) => {
    setEditingGrowthId(entry.id);
    setGrowthDate(entry.date);
    setGrowthWeight(entry.weightKg != null ? String(entry.weightKg) : "");
    setGrowthHeight(entry.heightCm != null ? String(entry.heightCm) : "");
    setGrowthTemperature(entry.temperatureC != null ? String(entry.temperatureC) : "");
    setGrowthFeedings(entry.feedingsCount != null ? String(entry.feedingsCount) : "");
    setGrowthStool(entry.stoolNote ?? "");
    setGrowthSymptoms(entry.symptomsNote ?? "");
    setGrowthError(null);
  };

  const handleDeleteGrowth = async (id: number) => {
    if (!window.confirm(t("diary.delete.confirm"))) return;
    try {
      await deleteGrowthRecord(id);
      if (editingGrowthId === id) {
        resetGrowthForm();
      }
      setGrowthRecords((previous) => previous.filter((entry) => entry.id !== id));
    } catch (err) {
      setGrowthError(err instanceof Error ? err.message : t("error.save"));
    }
  };

  const handleLogout = async () => {
    await logout();
    await setActiveChildId(null);
  };

  if (isAuthLoading) {
    return <div className="max-w-3xl mx-auto px-4 py-10 text-muted-foreground">{t("dashboard.loading")}</div>;
  }

  if (!user) {
    return <AuthPanel />;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 md:py-10 space-y-6">
      {showAddChild && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="max-w-lg w-full">
            <BabyDataForm onSubmit={handleAddChild} />
            <button onClick={() => setShowAddChild(false)} className="mt-4 w-full px-6 py-3 rounded-[20px] border border-border bg-card text-foreground hover:bg-muted transition-colors">
              {t("child.add.cancel")}
            </button>
          </div>
        </div>
      )}

      <section className="grid lg:grid-cols-3 gap-5">
        <div className="bg-card rounded-[24px] p-5 border border-border shadow-md space-y-4">
          <div className="flex items-center gap-4">
            <ProfileAvatar name={user.name} photoData={user.photoData} size="lg" />
            <div>
              <h2 className="text-2xl text-foreground">{accountText.profileTitle}</h2>
              <p className="text-sm text-muted-foreground">{accountText.profileSubtitle}</p>
              <p className="text-xs text-muted-foreground mt-2">@{user.login}</p>
            </div>
          </div>

          {(profileMessage || profileError) && (
            <div className={`rounded-[16px] px-4 py-3 text-sm ${profileError ? "border border-destructive/40 bg-destructive/10 text-destructive" : "border border-primary/20 bg-primary/10 text-foreground"}`}>
              {profileError || profileMessage}
            </div>
          )}

          <label className="text-sm text-foreground flex flex-col gap-2">
            {accountText.nameLabel}
            <input type="text" value={profileName} onChange={(event) => setProfileName(event.target.value)} className="w-full px-4 py-3 rounded-[16px] bg-input-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-foreground" />
          </label>

          <div className="space-y-3">
            <div className="text-sm text-muted-foreground">{accountText.profilePhoto}</div>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border text-foreground hover:bg-muted transition-colors cursor-pointer">
              <Upload size={16} />
              {accountText.uploadPhoto}
              <input type="file" accept="image/*" className="hidden" onChange={(event) => { void handleProfilePhoto(event.target.files?.[0] ?? null); event.currentTarget.value = ""; }} />
            </label>
            {user.photoData && (
              <button onClick={handleRemoveProfilePhoto} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border text-foreground hover:bg-muted transition-colors">
                {accountText.removePhoto}
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <button onClick={() => void handleProfileSave()} disabled={isSavingProfile} className="px-5 py-3 rounded-[18px] bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all disabled:opacity-60">
              {isSavingProfile ? t("settings.saving") : accountText.saveProfile}
            </button>
            <button onClick={() => void handleLogout()} className="inline-flex items-center gap-2 px-5 py-3 rounded-[18px] border border-border text-foreground hover:bg-muted transition-colors">
              <LogOut size={16} />
              {accountText.logout}
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 bg-card rounded-[24px] p-5 border border-border shadow-md">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-2xl text-foreground">{accountText.childrenTitle}</h2>
              <p className="text-sm text-muted-foreground">{accountText.childrenSubtitle}</p>
            </div>
            <button onClick={() => setShowAddChild(true)} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
              <Plus size={18} />
              {t("child.add")}
            </button>
          </div>

          {isLoadingChildren ? <p className="text-muted-foreground">{t("dashboard.loading")}</p> : children.length === 0 ? <p className="text-muted-foreground">{accountText.noChildrenYet}</p> : (
            <div className="grid md:grid-cols-2 gap-4">
              {children.map((child) => {
                const active = child.id === activeChildId;
                return (
                  <div key={child.id} className={`rounded-[20px] border p-4 ${active ? "border-primary bg-primary/5" : "border-border bg-muted/20"}`}>
                    <div className="flex items-center gap-3 mb-4">
                      <ProfileAvatar name={child.name} photoData={child.photoData} size="md" />
                      <div className="min-w-0">
                        <h3 className="text-lg text-foreground truncate">{child.name}</h3>
                        <p className="text-sm text-muted-foreground">{child.ageInMonths != null ? formatMonths(lang, child.ageInMonths) : "—"}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => void setActiveChildId(child.id)} className={`px-4 py-2 rounded-full text-sm transition-colors ${active ? "bg-primary text-primary-foreground" : "border border-border text-foreground hover:bg-muted"}`}>
                        {active ? accountText.activeChild : accountText.chooseChild}
                      </button>
                      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border text-sm text-foreground hover:bg-muted transition-colors cursor-pointer">
                        <Upload size={14} />
                        {childPhotoBusyId === child.id ? t("settings.saving") : accountText.childPhoto}
                        <input type="file" accept="image/*" className="hidden" onChange={(event) => { void handleChildPhoto(child, event.target.files?.[0] ?? null); event.currentTarget.value = ""; }} />
                      </label>
                      {child.photoData && <button onClick={() => void handleRemoveChildPhoto(child)} className="px-4 py-2 rounded-full border border-border text-sm text-foreground hover:bg-muted transition-colors">{accountText.removePhoto}</button>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-card rounded-[24px] p-5 border border-border shadow-md">
          <div className="flex items-center gap-2 text-primary mb-4">
            <Sparkles size={20} />
            <h3 className="text-lg text-foreground">{t("dashboard.adviceTitle")}</h3>
          </div>
          {!activeChildId ? <p className="text-muted-foreground">{accountText.noChildrenYet}</p> : isLoadingAdvice ? <p className="text-muted-foreground">{t("dashboard.loading")}</p> : advice ? <div className="space-y-3"><p className="text-foreground text-base leading-relaxed">{advice.text}</p><p className="text-xs text-muted-foreground">{formatDisplayDate(lang, advice.date)}</p></div> : <p className="text-muted-foreground">{t("dashboard.loading")}</p>}
        </div>

        <div className="bg-card rounded-[24px] p-5 border border-border shadow-md">
          <div className="flex items-center gap-2 text-primary mb-4">
            <Sparkles size={20} />
            <h3 className="text-lg text-foreground">{t("dashboard.nextStage")}</h3>
          </div>
          {babyData && nextStage ? <><p className="text-sm text-muted-foreground mb-2">{formatMonths(lang, babyData.ageInMonths)}</p><p className="text-foreground font-medium">{nextStage.text}</p><p className="text-sm text-muted-foreground mt-2">{t("dashboard.nextStageDate", { date: nextStage.date })}</p></> : <p className="text-muted-foreground">{accountText.noChildrenYet}</p>}
        </div>
      </section>

      <section className="bg-card rounded-[24px] p-5 border border-border shadow-md">
        <h3 className="text-lg text-foreground mb-4">{t("dashboard.quickLinks")}</h3>
        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-3">
          {quickLinks.map((link) => {
            const Icon = link.icon;
            return <Link key={link.to} to={link.to} className="flex items-start gap-3 p-3 rounded-[16px] border border-border hover:bg-muted transition-colors"><Icon size={20} className="text-primary mt-1" /><div><p className="text-sm text-foreground">{link.title}</p><p className="text-xs text-muted-foreground">{link.desc}</p></div></Link>;
          })}
        </div>
      </section>

      <section className="bg-card rounded-[24px] p-5 border border-border shadow-md space-y-4">
        <div>
          <h3 className="text-xl text-foreground">{t("diary.title")}</h3>
          <p className="text-sm text-muted-foreground">{t("diary.subtitle")}</p>
        </div>

        {!activeChildId ? <p className="text-muted-foreground">{accountText.noChildrenYet}</p> : (
          <>
            {diaryError && <div className="rounded-[16px] border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{diaryError}</div>}
            <div className="grid md:grid-cols-4 gap-4">
              <label className="text-sm text-foreground flex flex-col gap-2">
                {t("diary.date")}
                <input type="date" value={diaryDate} onChange={(event) => setDiaryDate(event.target.value)} className="w-full px-4 py-3 rounded-[16px] bg-input-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-foreground" />
              </label>
              <label className="text-sm text-foreground flex flex-col gap-2 md:col-span-2">
                {t("diary.note")}
                <input type="text" value={diaryNote} onChange={(event) => setDiaryNote(event.target.value)} className="w-full px-4 py-3 rounded-[16px] bg-input-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-foreground" />
              </label>
              <label className="text-sm text-foreground flex flex-col gap-2">
                {t("diary.photo")}
                <input type="file" accept="image/*" onChange={(event) => void handleDiaryPhotoChange(event.target.files?.[0] ?? null)} className="text-sm" />
              </label>
            </div>
            {diaryPhoto && <div className="flex flex-wrap items-center gap-3"><img src={diaryPhoto} alt={t("diary.photo")} className="w-24 h-24 rounded-[16px] object-cover border border-border" /><button onClick={() => setDiaryPhoto(null)} className="px-3 py-2 rounded-full border border-border text-foreground hover:bg-muted transition-colors">{t("diary.removePhoto")}</button></div>}
            <button onClick={() => void handleAddDiary()} disabled={isSavingDiary || !diaryDate || !diaryNote} className="px-6 py-3 rounded-[20px] bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">{isSavingDiary ? t("diary.saving") : t("diary.add")}</button>
            <div className="space-y-3">
              {diaryEntries.map((entry) => (
                <div key={entry.id} className="border border-border rounded-[20px] p-4 flex flex-col md:flex-row gap-4">
                  {entry.photoData && <img src={entry.photoData} alt={t("diary.photo")} className="w-full md:w-32 md:h-32 rounded-[16px] object-cover border border-border" />}
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">{formatDisplayDate(lang, entry.date)}</p>
                    <p className="text-foreground mt-1">{entry.note}</p>
                  </div>
                  <button onClick={() => void handleDeleteDiary(entry.id)} className="inline-flex items-center gap-2 px-3 py-2 rounded-full border border-border text-foreground hover:bg-muted transition-colors"><Trash2 size={16} />{t("diary.delete")}</button>
                </div>
              ))}
              {diaryEntries.length === 0 && <p className="text-muted-foreground">{t("diary.empty")}</p>}
            </div>
          </>
        )}
      </section>

      <section className="bg-card rounded-[24px] p-5 border border-border shadow-md space-y-4">
        <div>
          <h3 className="text-xl text-foreground">{growthText.title}</h3>
          <p className="text-sm text-muted-foreground">{growthText.subtitle}</p>
        </div>

        {!activeChildId ? <p className="text-muted-foreground">{accountText.noChildrenYet}</p> : (
          <>
            {growthError && <div className="rounded-[16px] border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{growthError}</div>}
            {editingGrowthId && (
              <div className="rounded-[16px] border border-primary/20 bg-primary/10 px-4 py-3 text-sm text-foreground">
                {growthText.editing}
              </div>
            )}
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              <label className="text-sm text-foreground flex flex-col gap-2">
                {t("growth.date")}
                <input type="date" value={growthDate} onChange={(event) => setGrowthDate(event.target.value)} className="w-full px-4 py-3 rounded-[16px] bg-input-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-foreground" />
              </label>
              <label className="text-sm text-foreground flex flex-col gap-2">
                {t("growth.weight")}
                <input type="number" step="0.1" value={growthWeight} onChange={(event) => setGrowthWeight(event.target.value)} className="w-full px-4 py-3 rounded-[16px] bg-input-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-foreground" />
              </label>
              <label className="text-sm text-foreground flex flex-col gap-2">
                {t("growth.height")}
                <input type="number" step="0.1" value={growthHeight} onChange={(event) => setGrowthHeight(event.target.value)} className="w-full px-4 py-3 rounded-[16px] bg-input-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-foreground" />
              </label>
              <label className="text-sm text-foreground flex flex-col gap-2">
                {growthText.temperature}
                <input type="number" step="0.1" value={growthTemperature} onChange={(event) => setGrowthTemperature(event.target.value)} className="w-full px-4 py-3 rounded-[16px] bg-input-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-foreground" />
              </label>
              <label className="text-sm text-foreground flex flex-col gap-2">
                {growthText.feedings}
                <input type="number" step="1" value={growthFeedings} onChange={(event) => setGrowthFeedings(event.target.value)} className="w-full px-4 py-3 rounded-[16px] bg-input-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-foreground" />
              </label>
              <label className="text-sm text-foreground flex flex-col gap-2 md:col-span-2 xl:col-span-1">
                {growthText.stool}
                <input type="text" value={growthStool} onChange={(event) => setGrowthStool(event.target.value)} placeholder={growthText.stoolPlaceholder} className="w-full px-4 py-3 rounded-[16px] bg-input-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-foreground" />
              </label>
              <label className="text-sm text-foreground flex flex-col gap-2 md:col-span-2">
                {growthText.symptoms}
                <textarea value={growthSymptoms} onChange={(event) => setGrowthSymptoms(event.target.value)} placeholder={growthText.symptomsPlaceholder} rows={3} className="w-full px-4 py-3 rounded-[16px] bg-input-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-foreground resize-y" />
              </label>
              <div className="flex items-end md:col-span-2 xl:col-span-1">
                <button onClick={() => void handleAddGrowth()} disabled={isSavingGrowth || !growthDate} className="px-6 py-3 rounded-[20px] bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all w-full">
                  {isSavingGrowth ? t("growth.saving") : editingGrowthId ? growthText.save : growthText.create}
                </button>
              </div>
            </div>
            {editingGrowthId && (
              <div className="flex justify-end">
                <button
                  onClick={resetGrowthForm}
                  className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                >
                  <X size={14} />
                  {growthText.cancel}
                </button>
              </div>
            )}
            <div className="space-y-3">
              {sortedGrowthRecords.map((entry) => (
                <div key={entry.id} className={`border rounded-[20px] p-4 flex flex-col gap-4 ${editingGrowthId === entry.id ? "border-primary bg-primary/5" : "border-border"}`}>
                  <div className="flex flex-col md:flex-row md:items-start gap-4">
                    <div className="flex-1 space-y-3">
                      <p className="text-sm text-muted-foreground">{formatDisplayDate(lang, entry.date)}</p>
                      <div className="flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm text-foreground">
                          <Scale size={14} className="text-primary" />
                          {entry.weightKg != null ? `${entry.weightKg} кг` : "— кг"}
                        </span>
                        <span className="inline-flex items-center gap-2 rounded-full bg-secondary/10 px-3 py-1 text-sm text-foreground">
                          <Ruler size={14} className="text-secondary-foreground" />
                          {entry.heightCm != null ? `${entry.heightCm} см` : "— см"}
                        </span>
                        <span className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-sm text-foreground">
                          <Thermometer size={14} className="text-accent-foreground" />
                          {entry.temperatureC != null ? `${entry.temperatureC} °C` : growthText.noTemperature}
                        </span>
                        <span className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-sm text-foreground">
                          <Milk size={14} className="text-primary" />
                          {entry.feedingsCount != null ? `${entry.feedingsCount} ${growthText.feedingsValue}` : growthText.noFeedings}
                        </span>
                      </div>
                      <div className="grid md:grid-cols-2 gap-3 text-sm">
                        <div className="rounded-[16px] bg-muted/40 px-4 py-3">
                          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-muted-foreground">
                            <BookOpen size={13} />
                            {growthText.stool}
                          </p>
                          <p className="mt-2 text-foreground">{entry.stoolNote || growthText.noStool}</p>
                        </div>
                        <div className="rounded-[16px] bg-muted/40 px-4 py-3">
                          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-muted-foreground">
                            <HeartPulse size={13} />
                            {growthText.symptoms}
                          </p>
                          <p className="mt-2 text-foreground">{entry.symptomsNote || growthText.noSymptoms}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 self-start">
                      <button
                        onClick={() => handleEditGrowth(entry)}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-full border border-border text-foreground hover:bg-muted transition-colors"
                      >
                        <Pencil size={16} />
                        {growthText.edit}
                      </button>
                      <button onClick={() => void handleDeleteGrowth(entry.id)} className="inline-flex items-center gap-2 px-3 py-2 rounded-full border border-border text-foreground hover:bg-muted transition-colors">
                        <Trash2 size={16} />
                        {t("diary.delete")}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {sortedGrowthRecords.length === 0 && <p className="text-muted-foreground">{t("growth.empty")}</p>}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
