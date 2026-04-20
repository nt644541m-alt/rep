import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Baby,
  BookOpen,
  CalendarDays,
  ChevronRight,
  HeartPulse,
  Info,
  ShieldAlert,
  Stethoscope,
} from "lucide-react";
import { useAuth } from "../auth";
import { getBabyData, getGrowthRecords, type BabyData, type GrowthRecord } from "../api";
import { formatMonths, useI18n } from "../i18n";
import {
  getMedicalContent,
  type AgeBandId,
  type SymptomId,
  type TriageLevel,
} from "../medicalContent";

const emptySymptoms: Record<SymptomId, boolean> = {
  blueLips: false,
  hardBreathing: false,
  hardToWake: false,
  dehydration: false,
  fever: false,
  repeatedVomiting: false,
  earPainAfterCold: false,
  teethingPain: false,
  mildRash: false,
  skillDelayConcern: false,
};

type SourceKind = "who" | "cdc" | "aap" | "nhs" | "brightFutures";

function formatDisplayDate(lang: string, date?: string | null) {
  if (!date) return "-";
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

function getAgeBand(months: number | null | undefined): AgeBandId {
  if (months == null || months < 3) return "under3m";
  if (months < 6) return "3to6m";
  if (months < 12) return "6to12m";
  return "12to18m";
}

function getConditionGroupIndex(ageBand: AgeBandId) {
  if (ageBand === "under3m") return 0;
  if (ageBand === "3to6m") return 1;
  return 2;
}

function getSourceKind(url: string): SourceKind {
  if (url.includes("who.int")) return "who";
  if (url.includes("cdc.gov")) return "cdc";
  if (url.includes("nhs.uk")) return "nhs";
  if (url.includes("bright-futures")) return "brightFutures";
  return "aap";
}

function SourceLogo({ kind }: { kind: SourceKind }) {
  if (kind === "who") {
    return (
      <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
        <circle cx="32" cy="32" r="26" fill="#0B5CAB" opacity="0.12" />
        <circle cx="32" cy="32" r="18" fill="none" stroke="#0B5CAB" strokeWidth="2.8" />
        <path d="M20 32h24M32 20c4 5 4 19 0 24m0-24c-4 5-4 19 0 24m-9-18c3 2 15 2 18 0m-18 12c3-2 15-2 18 0" stroke="#0B5CAB" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M32 14v36" stroke="#0B5CAB" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === "cdc") {
    return (
      <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
        <rect x="7" y="10" width="50" height="44" rx="14" fill="#005DAA" />
        <path d="M13 43 51 18M16 49 54 24M10 37 48 12" stroke="#7DC3FF" strokeWidth="3.2" strokeLinecap="round" opacity="0.7" />
        <text x="32" y="39" textAnchor="middle" fill="white" fontSize="18" fontWeight="700" fontFamily="Arial, sans-serif">
          CDC
        </text>
      </svg>
    );
  }

  if (kind === "nhs") {
    return (
      <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
        <rect x="6" y="16" width="52" height="32" rx="8" fill="#005EB8" />
        <text x="32" y="38" textAnchor="middle" fill="white" fontSize="20" fontWeight="700" fontFamily="Arial, sans-serif">
          NHS
        </text>
      </svg>
    );
  }

  if (kind === "brightFutures") {
    return (
      <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
        <defs>
          <linearGradient id="bfGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EE6B4D" />
            <stop offset="100%" stopColor="#F4B544" />
          </linearGradient>
        </defs>
        <rect x="8" y="8" width="48" height="48" rx="14" fill="url(#bfGradient)" />
        <text x="32" y="30" textAnchor="middle" fill="white" fontSize="15" fontWeight="700" fontFamily="Arial, sans-serif">
          BRIGHT
        </text>
        <text x="32" y="43" textAnchor="middle" fill="white" fontSize="13" fontWeight="700" fontFamily="Arial, sans-serif">
          FUTURES
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
      <circle cx="32" cy="32" r="26" fill="#C81E1E" opacity="0.12" />
      <circle cx="32" cy="32" r="18" fill="#C81E1E" opacity="0.16" />
      <text x="32" y="38" textAnchor="middle" fill="#C81E1E" fontSize="20" fontWeight="700" fontFamily="Arial, sans-serif">
        AAP
      </text>
    </svg>
  );
}

function getTriageLevel(symptoms: Record<SymptomId, boolean>, ageBand: AgeBandId): TriageLevel {
  const emergency =
    symptoms.blueLips ||
    symptoms.hardBreathing ||
    symptoms.hardToWake ||
    symptoms.dehydration ||
    (symptoms.fever && ageBand === "under3m");

  if (emergency) return "emergency";
  if (symptoms.fever || symptoms.repeatedVomiting || symptoms.earPainAfterCold) return "sameDay";
  if (symptoms.skillDelayConcern) return "schedule";
  if (symptoms.teethingPain || symptoms.mildRash) return "observe";
  return "idle";
}

function isRelevantDevelopmentRow(index: number, ageBand: AgeBandId) {
  return (
    (ageBand === "under3m" && index === 0) ||
    (ageBand === "3to6m" && (index === 1 || index === 2)) ||
    (ageBand === "6to12m" && (index === 3 || index === 4)) ||
    (ageBand === "12to18m" && index === 5)
  );
}

export function Medical() {
  const { user } = useAuth();
  const { lang, activeChildId } = useI18n();
  const content = getMedicalContent(lang);
  const labels = {
    ru: {
      age: "Возраст",
      motor: "Моторика",
      social: "Социально-когнитивное",
      home: "Дома",
      doctor: "Когда нужен врач",
      overview: "Коротко по делу",
      overviewText:
        "Смотрите на общее состояние ребенка, а не только на одну цифру. Если что-то вас по-настоящему тревожит, очная помощь важнее любой подсказки на сайте.",
      focus: "Сейчас в фокусе",
      snapshot: "Личная сводка",
      latest: "Последняя запись",
      noSnapshot: "Пока нет активного профиля или записей роста.",
      currentWindow: "Возрастное окно",
      checkNow: "Проверьте прямо сейчас",
      callWith: "Что сказать врачу",
      doNotWait: "Не ждите дома",
      diaryStep1: "Что фиксировать",
      diaryStep2: "Что важнее графика",
      diaryStep3: "Что показать на приеме",
      sourceDomain: "Официальный источник",
      feedingsShort: "кормлений",
      metricWeight: "Вес",
      metricHeight: "Рост",
      metricTemperature: "Температура",
      metricFeedings: "Кормления",
      metricStool: "Стул",
      metricSymptoms: "Симптомы",
    },
    en: {
      age: "Age",
      motor: "Motor",
      social: "Social / cognitive",
      home: "Home",
      doctor: "Doctor",
      overview: "Quick brief",
      overviewText:
        "Look at the child’s overall condition, not just a single number. If your concern feels real, in-person care matters more than any site hint.",
      focus: "Current focus",
      snapshot: "Personal snapshot",
      latest: "Latest entry",
      noSnapshot: "There is no active profile or growth entry yet.",
      currentWindow: "Age window",
      checkNow: "Check right now",
      callWith: "Tell the clinician",
      doNotWait: "Do not wait at home",
      diaryStep1: "What to log",
      diaryStep2: "What matters more than the chart",
      diaryStep3: "What to bring to the visit",
      sourceDomain: "Official source",
      feedingsShort: "feeds",
      metricWeight: "Weight",
      metricHeight: "Height",
      metricTemperature: "Temperature",
      metricFeedings: "Feedings",
      metricStool: "Stool",
      metricSymptoms: "Symptoms",
    },
    uz: {
      age: "Yosh",
      motor: "Motorika",
      social: "Ijtimoiy / kognitiv",
      home: "Uyda",
      doctor: "Qachon shifokor kerak",
      overview: "Qisqa xulosa",
      overviewText:
        "Faqat bitta raqamga emas, bolaning umumiy holatiga qarang. Agar ichki xavotiringiz kuchli bo'lsa, sayt maslahatidan ko'ra shifokor ko'rigi muhimroq.",
      focus: "Hozirgi fokus",
      snapshot: "Shaxsiy ko'rinish",
      latest: "Oxirgi yozuv",
      noSnapshot: "Hali faol profil yoki o'sish yozuvi yo'q.",
      currentWindow: "Yosh oralig'i",
      checkNow: "Hozir tekshiring",
      callWith: "Shifokorga ayting",
      doNotWait: "Uyda kutmang",
      diaryStep1: "Nimani yozib boring",
      diaryStep2: "Grafikdan muhimroq narsa",
      diaryStep3: "Qabulga nimani olib boring",
      sourceDomain: "Rasmiy manba",
      feedingsShort: "emizish",
      metricWeight: "Vazn",
      metricHeight: "Bo'y",
      metricTemperature: "Harorat",
      metricFeedings: "Emizishlar",
      metricStool: "Najas",
      metricSymptoms: "Simptomlar",
    },
  }[lang];
  const [babyData, setBabyData] = useState<BabyData | null>(null);
  const [growthRecords, setGrowthRecords] = useState<GrowthRecord[]>([]);
  const [ageBand, setAgeBand] = useState<AgeBandId>("under3m");
  const [symptoms, setSymptoms] = useState<Record<SymptomId, boolean>>(emptySymptoms);

  useEffect(() => {
    let active = true;
    if (!user || !activeChildId) {
      setBabyData(null);
      setGrowthRecords([]);
      return () => {
        active = false;
      };
    }

    getBabyData(activeChildId)
      .then((data) => {
        if (!active) return;
        setBabyData(data);
        setAgeBand(getAgeBand(data?.ageInMonths));
      })
      .catch(() => {
        if (!active) return;
        setBabyData(null);
      });

    getGrowthRecords(activeChildId)
      .then((data) => {
        if (!active) return;
        const sorted = [...data].sort((a, b) => b.date.localeCompare(a.date));
        setGrowthRecords(sorted);
      })
      .catch(() => {
        if (!active) return;
        setGrowthRecords([]);
      });

    return () => {
      active = false;
    };
  }, [activeChildId, user]);

  const triageLevel = useMemo(() => getTriageLevel(symptoms, ageBand), [ageBand, symptoms]);
  const triageResult = content.triage.results[triageLevel];
  const latestGrowth = growthRecords[0] ?? null;
  const highlightedConditionGroup = getConditionGroupIndex(ageBand);
  const activeAgeLabel =
    content.triage.ageBands.find((item) => item.id === ageBand)?.label ??
    content.triage.ageBands[0]?.label ??
    "";
  const activeConditionGroup = content.conditions.groups[highlightedConditionGroup];
  const focusedDevelopmentRows = content.development.rows.filter((_, index) =>
    isRelevantDevelopmentRow(index, ageBand)
  );
  const secondaryDevelopmentRows = content.development.rows.filter(
    (_, index) => !isRelevantDevelopmentRow(index, ageBand)
  );
  const emergencyPanels = {
    ru: [
      {
        title: labels.checkNow,
        lines: [
          "Дыхание ровное или ребенку тяжело вдохнуть?",
          "Цвет губ обычный или появляется синюшность?",
          "Ребенок реагирует как обычно или его трудно разбудить?",
        ],
      },
      {
        title: labels.callWith,
        lines: [
          "Возраст ребенка и дата рождения.",
          "Температура и когда вы ее измерили.",
          "Сколько мочеиспусканий было за последние часы и как ребенок пьет.",
        ],
      },
      {
        title: labels.doNotWait,
        lines: [
          "Если состояние быстро меняется или становится тяжелее.",
          "Если младенцу первых месяцев жизни горячо даже один раз.",
          "Если питье снижается, мочи мало или ребенок становится очень вялым.",
        ],
      },
    ],
    en: [
      {
        title: labels.checkNow,
        lines: [
          "Is breathing comfortable or does each breath look hard work?",
          "Are the lips their usual color or turning blue?",
          "Is the child reacting normally or difficult to wake?",
        ],
      },
      {
        title: labels.callWith,
        lines: [
          "Child’s age and birth date.",
          "Measured temperature and when it was checked.",
          "How many wet diapers/urinations there were and how drinking is going.",
        ],
      },
      {
        title: labels.doNotWait,
        lines: [
          "If the child is getting worse quickly.",
          "If a very young infant feels feverish even once.",
          "If intake is dropping, urine is low, or the child looks very sleepy.",
        ],
      },
    ],
    uz: [
      {
        title: labels.checkNow,
        lines: [
          "Nafas bemalolmi yoki har nafas qiyin ko'rinyaptimi?",
          "Lablar odatiy rangdami yoki ko'karayaptimi?",
          "Bola odatdagidek javob beryaptimi yoki uyg'otish qiyinmi?",
        ],
      },
      {
        title: labels.callWith,
        lines: [
          "Bolaning yoshi va tug'ilgan sanasi.",
          "Harorat va qachon o'lchangani.",
          "So'nggi soatlarda siydik nechta bo'lgani va ichishi qandayligi.",
        ],
      },
      {
        title: labels.doNotWait,
        lines: [
          "Holat tez yomonlashsa yoki og'irlashsa.",
          "Hayotning ilk oylaridagi chaqaloqda isitma bo'lsa.",
          "Ichishi kamayib, siydigi ozaysa yoki bola juda sust ko'rinsa.",
        ],
      },
    ],
  }[lang];
  const journalPanels = {
    ru: [
      {
        title: labels.diaryStep1,
        lines: [
          "Записывайте дату, вес, рост, температуру и количество кормлений.",
          "Коротко отмечайте стул, аппетит, сыпь, кашель и другие заметные симптомы.",
        ],
      },
      {
        title: labels.diaryStep2,
        lines: [
          "Сонливость, обезвоживание, тяжелое дыхание и плохой контакт важнее любой красивой линии на графике.",
          "Резкое изменение поведения всегда проверяйте отдельно, даже если прошлые записи были спокойными.",
        ],
      },
      {
        title: labels.diaryStep3,
        lines: [
          "На приеме показывайте несколько последних записей подряд, а не одну удачную дату.",
          "Удобно заранее открыть температуру, число кормлений и заметки о симптомах.",
        ],
      },
    ],
    en: [
      {
        title: labels.diaryStep1,
        lines: [
          "Log the date, weight, height, temperature, and number of feeds.",
          "Add brief notes about stool, appetite, rash, cough, or any other symptom that stood out.",
        ],
      },
      {
        title: labels.diaryStep2,
        lines: [
          "Sleepiness, dehydration, breathing trouble, and poor interaction matter more than a neat chart line.",
          "A sudden behavior change deserves separate attention even if earlier entries looked calm.",
        ],
      },
      {
        title: labels.diaryStep3,
        lines: [
          "Show several recent entries together instead of one isolated date.",
          "It helps to have temperature, feeding count, and symptom notes ready for the visit.",
        ],
      },
    ],
    uz: [
      {
        title: labels.diaryStep1,
        lines: [
          "Sana, vazn, bo'y, harorat va emizishlar sonini yozing.",
          "Najas, ishtaha, toshma, yo'tal va ko'zga tashlangan boshqa simptomlarni qisqa qayd qiling.",
        ],
      },
      {
        title: labels.diaryStep2,
        lines: [
          "Uyquchanlik, suvsizlanish, og'ir nafas va sust reaksiya grafikdagi chiziqdan muhimroq.",
          "Xulqdagi keskin o'zgarishni oldingi yozuvlar tinch bo'lsa ham alohida baholang.",
        ],
      },
      {
        title: labels.diaryStep3,
        lines: [
          "Qabulda faqat bitta emas, bir nechta ketma-ket yozuvni ko'rsating.",
          "Harorat, emizishlar soni va simptom izohlarini oldindan ochib qo'yish foydali.",
        ],
      },
    ],
  }[lang];
  const sourceDescriptions = {
    ru: {
      who: "Нормы роста и антропометрические ориентиры.",
      cdc: "Возрастные вехи развития и тревожные сигналы.",
      aap: "Педиатрические рекомендации по лихорадке и раннему наблюдению.",
      nhs: "Понятные признаки обезвоживания и безопасная маршрутизация.",
      brightFutures: "Плановые осмотры и профилактическое наблюдение.",
    },
    en: {
      who: "Growth standards and anthropometric reference points.",
      cdc: "Developmental milestones and early concern signals.",
      aap: "Pediatric guidance for fever and early-life follow-up.",
      nhs: "Clear dehydration signs and safe care escalation.",
      brightFutures: "Preventive visit structure and follow-up timing.",
    },
    uz: {
      who: "O'sish me'yorlari va antropometrik ko'rsatkichlar.",
      cdc: "Rivojlanish bosqichlari va erta xavotir belgilar.",
      aap: "Isitma va ilk yosh kuzatuvi bo'yicha pediatrik tavsiyalar.",
      nhs: "Suvsizlanishning aniq belgilar va xavfsiz yo'naltirish.",
      brightFutures: "Profilaktik ko'riklar va kuzatuv vaqt nuqtalari.",
    },
  }[lang];
  const ergonomicText = {
    ru: {
      flowTitle: "Как пользоваться разделом",
      flowBadge: "Маршрут",
      flowItems: [
        { step: "1", title: "Сначала срочность", text: "Проверьте дыхание, контакт и температуру до чтения длинных описаний." },
        { step: "2", title: "Потом действия", text: "Используйте помощник симптомов, чтобы понять безопасный уровень маршрутизации." },
        { step: "3", title: "Потом наблюдение", text: "Фиксируйте динамику в дневнике роста и самочувствия, а не один случайный эпизод." },
      ],
      selectedAge: "Выбранный возраст",
      urgentFocus: "Что важно сейчас",
      helperLead: "Сначала отметьте только те признаки, которые видите прямо сейчас. Чем меньше лишнего выбора, тем точнее и спокойнее результат.",
      conditionsLead: "Частые состояния для выбранного возрастного окна",
      developmentFocus: "Что сейчас важно отслеживать",
      otherWindows: "Другие возрастные окна",
      supportLead: "Плановые осмотры и официальные источники",
      emergencyBadge: "Экстренно",
      triageBadge: "Оценка",
      journalBadge: "Наблюдение",
      conditionsBadge: "Возраст",
      developmentBadge: "Развитие",
      sourcesBadge: "Справка",
    },
    en: {
      flowTitle: "How to use this section",
      flowBadge: "Flow",
      flowItems: [
        { step: "1", title: "Start with urgency", text: "Check breathing, responsiveness, and temperature before reading long explanations." },
        { step: "2", title: "Then choose action", text: "Use the symptom helper to understand the safest level of escalation." },
        { step: "3", title: "Then observe", text: "Track the pattern in the diary instead of relying on one isolated episode." },
      ],
      selectedAge: "Selected age",
      urgentFocus: "What matters now",
      helperLead: "Mark only the signs you truly see right now. Less noise usually gives a calmer and more accurate result.",
      conditionsLead: "Common issues for the selected age window",
      developmentFocus: "What to watch now",
      otherWindows: "Other age windows",
      supportLead: "Routine follow-up and official references",
      emergencyBadge: "Urgent",
      triageBadge: "Assessment",
      journalBadge: "Observation",
      conditionsBadge: "Age",
      developmentBadge: "Development",
      sourcesBadge: "References",
    },
    uz: {
      flowTitle: "Bo'limdan qanday foydalanish",
      flowBadge: "Yo'l",
      flowItems: [
        { step: "1", title: "Avval shoshilinchlik", text: "Uzun izohlarni o'qishdan oldin nafas, reaksiya va haroratni tekshiring." },
        { step: "2", title: "Keyin amaliy harakat", text: "Simptom yordamchisi xavfsizroq yo'naltirish darajasini tushunishga yordam beradi." },
        { step: "3", title: "Keyin kuzatish", text: "Bir martalik holatga emas, kundalikdagi dinamikaga tayaning." },
      ],
      selectedAge: "Tanlangan yosh",
      urgentFocus: "Hozir muhim narsa",
      helperLead: "Faqat hozir ko'rib turgan belgilarni belgilang. Ortiqcha tanlov kamayganda natija tinchroq va aniqroq bo'ladi.",
      conditionsLead: "Tanlangan yosh oralig'i uchun ko'p uchraydigan holatlar",
      developmentFocus: "Hozir nimalarni kuzatish muhim",
      otherWindows: "Boshqa yosh oralig'lari",
      supportLead: "Rejali kuzatuv va rasmiy manbalar",
      emergencyBadge: "Shoshilinch",
      triageBadge: "Baholash",
      journalBadge: "Kuzatish",
      conditionsBadge: "Yosh",
      developmentBadge: "Rivojlanish",
      sourcesBadge: "Manbalar",
    },
  }[lang];

  const toggleSymptom = (id: SymptomId) => {
    setSymptoms((current) => ({ ...current, [id]: !current[id] }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-5 md:py-8 space-y-5">
      <section className="overflow-hidden rounded-[32px] border border-border bg-[radial-gradient(circle_at_top_left,_rgba(251,113,133,0.18),_transparent_34%),linear-gradient(145deg,_rgba(255,255,255,0.98),_rgba(248,250,252,0.98))] p-5 md:p-7 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
        <div className="grid xl:grid-cols-[1.08fr_0.92fr] gap-5 items-start">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/90 px-4 py-2 text-sm text-rose-700">
                <HeartPulse size={16} />
                {content.hero.badge}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-white/90 px-4 py-2 text-sm text-slate-700">
                <CalendarDays size={16} className="text-primary" />
                {ergonomicText.selectedAge}: {activeAgeLabel}
              </span>
            </div>
            <div className="space-y-3">
              <h2 className="max-w-3xl text-3xl md:text-[3.35rem] leading-[1.03] tracking-[-0.03em] text-slate-900">{content.hero.title}</h2>
              <p className="max-w-3xl text-base md:text-lg leading-8 text-slate-700">{content.hero.description}</p>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              <div className="rounded-[24px] border border-amber-200 bg-amber-50/95 p-4 text-sm leading-7 text-amber-900">
                <p className="font-medium">{content.hero.disclaimer}</p>
                <p className="mt-2">{content.hero.note}</p>
              </div>
              <div className="rounded-[24px] border border-slate-200 bg-white/90 p-4">
                <div className="mb-3 flex items-center gap-2 text-slate-900">
                  <Info size={18} className="text-primary" />
                  <h3 className="text-base">{labels.overview}</h3>
                </div>
                <p className="text-sm leading-7 text-slate-700">{labels.overviewText}</p>
              </div>
              <div className="rounded-[24px] border border-slate-200 bg-white/90 p-4">
                <div className="mb-3 flex items-center gap-2 text-slate-900">
                  <CalendarDays size={18} className="text-primary" />
                  <h3 className="text-base">{labels.currentWindow}</h3>
                </div>
                <p className="text-sm text-foreground">{activeConditionGroup.age}</p>
                <p className="mt-2 text-sm leading-7 text-slate-700">{activeConditionGroup.intro}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/dashboard" className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm text-white shadow-md hover:shadow-lg transition-all">
                <Baby size={16} />
                {content.hero.profileCta}
              </Link>
              <Link to="/dashboard" className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-5 py-3 text-sm text-foreground hover:bg-muted transition-colors">
                <BookOpen size={16} />
                {content.hero.diaryCta}
              </Link>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-[28px] border border-border bg-slate-900 p-5 text-white shadow-md">
              <div className="mb-4 flex items-center gap-2 text-white">
                <Stethoscope size={18} className="text-rose-300" />
                <h3 className="text-lg">{labels.snapshot}</h3>
              </div>
              {babyData ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-[20px] bg-white/10 p-3"><div className="text-white/70">{content.personal.childLabel}</div><div className="mt-1 text-base">{babyData.name}</div></div>
                    <div className="rounded-[20px] bg-white/10 p-3"><div className="text-white/70">{content.personal.ageLabel}</div><div className="mt-1 text-base">{formatMonths(lang, babyData.ageInMonths)}</div></div>
                    <div className="rounded-[20px] bg-white/10 p-3"><div className="text-white/70">{content.personal.recordsLabel}</div><div className="mt-1 text-base">{growthRecords.length}</div></div>
                    <div className="rounded-[20px] bg-white/10 p-3"><div className="text-white/70">{labels.latest}</div><div className="mt-1 text-sm">{latestGrowth ? formatDisplayDate(lang, latestGrowth.date) : content.personal.noRecords}</div></div>
                  </div>
                  <p className="text-sm leading-7 text-white/80">{content.personal.subtitle}</p>
                </div>
              ) : (
                <div className="space-y-2 text-sm leading-7 text-white/80">
                  <p className="text-base text-white">{user ? content.personal.childMissingTitle : content.personal.guestTitle}</p>
                  <p>{user ? content.personal.childMissingText : content.personal.guestText}</p>
                </div>
              )}
            </div>

            <div className="grid sm:grid-cols-2 xl:grid-cols-1 gap-4">
              <div className="rounded-[24px] border border-rose-200 bg-rose-50 p-4 shadow-sm">
                <div className="mb-2 flex items-center gap-2 text-rose-900">
                  <AlertTriangle size={18} />
                  <h3 className="text-base">{ergonomicText.urgentFocus}</h3>
                </div>
                <p className="text-sm leading-7 text-rose-900/90">{content.emergency.items[0]}</p>
                <p className="mt-2 text-sm leading-7 text-rose-900/90">{content.emergency.items[1]}</p>
              </div>
              <div className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-2 flex items-center gap-2 text-slate-900">
                  <Stethoscope size={18} className="text-primary" />
                  <h3 className="text-base">{labels.focus}</h3>
                </div>
                <p className="text-sm leading-7 text-slate-700">{ergonomicText.helperLead}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[30px] border border-primary/20 bg-[linear-gradient(145deg,rgba(255,255,255,0.98),rgba(239,246,255,0.92),rgba(248,250,252,0.98))] p-5 shadow-[0_24px_60px_rgba(37,99,235,0.08)]">
        <div className="mb-4 flex flex-wrap items-center gap-3 text-foreground">
          <span className="inline-flex items-center rounded-full border border-primary/20 bg-white/90 px-3 py-1 text-xs uppercase tracking-[0.16em] text-primary">
            {ergonomicText.flowBadge}
          </span>
          <div className="flex items-center gap-2">
            <Info size={20} className="text-primary" />
            <h3 className="text-2xl md:text-[2rem] leading-tight text-slate-900">{ergonomicText.flowTitle}</h3>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {ergonomicText.flowItems.map((item) => (
            <div key={item.step} className="rounded-[24px] border border-primary/15 bg-white/95 p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-sm text-white shadow-sm">
                  {item.step}
                </div>
                <h4 className="text-base text-foreground">{item.title}</h4>
              </div>
              <p className="mt-3 text-sm leading-7 text-slate-600">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid xl:grid-cols-[0.95fr_1.05fr] gap-5">
        <div className="rounded-[30px] border border-red-200 bg-[linear-gradient(145deg,rgba(254,242,242,0.98),rgba(255,251,251,0.96))] p-5 shadow-[0_24px_60px_rgba(185,28,28,0.08)]">
          <div className="mb-4 flex flex-wrap items-center gap-3 text-red-900">
            <span className="inline-flex items-center rounded-full border border-red-200 bg-white/80 px-3 py-1 text-xs uppercase tracking-[0.16em] text-red-700">
              {ergonomicText.emergencyBadge}
            </span>
            <div className="flex items-center gap-2">
              <ShieldAlert size={20} />
              <h3 className="text-2xl md:text-[2rem] leading-tight">{content.emergency.title}</h3>
            </div>
          </div>
          <p className="mb-5 text-sm leading-7 text-red-900/80">{content.emergency.subtitle}</p>
          <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-3">
              {content.emergency.items.map((item) => (
                <div key={item} className="flex gap-3 rounded-[20px] border border-red-200 bg-white/80 p-4 text-sm leading-7 text-slate-800">
                  <AlertTriangle className="mt-1 shrink-0 text-red-500" size={18} />
                  <p>{item}</p>
                </div>
              ))}
            </div>
            <div className="space-y-3">
              {emergencyPanels.map((panel) => (
                <div key={panel.title} className="rounded-[20px] border border-red-200 bg-white/90 p-4">
                  <h4 className="text-sm text-red-900">{panel.title}</h4>
                  <div className="mt-3 space-y-2">
                    {panel.lines.map((line) => (
                      <div key={line} className="flex gap-3 text-sm leading-6 text-slate-700">
                        <ChevronRight size={15} className="mt-1 shrink-0 text-red-500" />
                        <p>{line}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-[30px] border border-border bg-[linear-gradient(145deg,rgba(255,255,255,0.98),rgba(248,250,252,0.98))] p-5 shadow-md">
          <div className="mb-5 flex flex-wrap items-center gap-3 text-foreground">
            <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/8 px-3 py-1 text-xs uppercase tracking-[0.16em] text-primary">
              {ergonomicText.triageBadge}
            </span>
            <div className="flex items-center gap-2">
              <HeartPulse size={20} className="text-primary" />
              <h3 className="text-xl">{content.triage.title}</h3>
            </div>
          </div>
          <p className="mb-6 text-sm leading-7 text-muted-foreground">{content.triage.subtitle}</p>
          <div className="mb-5 flex flex-wrap gap-3">
            {content.triage.ageBands.map((item) => (
              <button key={item.id} onClick={() => setAgeBand(item.id)} className={`rounded-full px-4 py-2 text-sm transition-colors ${ageBand === item.id ? "bg-primary text-primary-foreground" : "border border-border bg-white text-foreground hover:bg-muted"}`}>
                {item.label}
              </button>
            ))}
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {content.triage.symptoms.map((item) => (
              <button key={item.id} onClick={() => toggleSymptom(item.id)} className={`rounded-[22px] border p-4 text-left transition-all ${symptoms[item.id] ? "border-primary bg-primary/8 shadow-sm" : "border-border bg-white hover:bg-muted"}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-foreground">{item.label}</p>
                    <p className="mt-2 text-xs leading-6 text-muted-foreground">{item.hint}</p>
                  </div>
                  <span className={`mt-1 h-4 w-4 rounded-full border ${symptoms[item.id] ? "border-primary bg-primary" : "border-border bg-card"}`} />
                </div>
              </button>
            ))}
          </div>
          <div className="mt-6 rounded-[24px] border border-border bg-muted/40 p-5">
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-white px-3 py-1 text-xs text-muted-foreground">{triageResult.badge}</span>
              <h4 className="text-lg text-foreground">{triageResult.title}</h4>
            </div>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">{triageResult.text}</p>
            <div className="mt-4 space-y-2 text-sm text-foreground">
              {triageResult.actions.map((action) => (
                <div key={action} className="flex gap-3"><ChevronRight size={16} className="mt-1 shrink-0 text-primary" /><p>{action}</p></div>
              ))}
            </div>
            <p className="mt-4 rounded-[18px] border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-6 text-amber-900">{content.triage.disclaimer}</p>
          </div>
        </div>
      </section>

      <section className="grid xl:grid-cols-[0.9fr_1.1fr] gap-5">
        <div className="rounded-[30px] border border-border bg-[linear-gradient(145deg,rgba(255,255,255,0.98),rgba(250,250,255,0.96))] p-5 shadow-md">
          <div className="mb-5 flex flex-wrap items-center gap-3 text-foreground">
            <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/8 px-3 py-1 text-xs uppercase tracking-[0.16em] text-primary">
              {ergonomicText.journalBadge}
            </span>
            <div className="flex items-center gap-2">
              <BookOpen size={20} className="text-primary" />
              <h3 className="text-xl">{content.personal.journalTitle}</h3>
            </div>
          </div>
          <p className="text-sm leading-7 text-muted-foreground">{content.personal.journalText}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-full bg-primary/10 px-3 py-2 text-sm text-foreground">{labels.metricWeight}</span>
            <span className="rounded-full bg-secondary/10 px-3 py-2 text-sm text-foreground">{labels.metricHeight}</span>
            <span className="rounded-full bg-accent/10 px-3 py-2 text-sm text-foreground">{labels.metricTemperature}</span>
            <span className="rounded-full bg-muted px-3 py-2 text-sm text-foreground">{labels.metricFeedings}</span>
            <span className="rounded-full bg-muted px-3 py-2 text-sm text-foreground">{labels.metricStool}</span>
            <span className="rounded-full bg-muted px-3 py-2 text-sm text-foreground">{labels.metricSymptoms}</span>
          </div>
          <div className="mt-5 grid gap-3 lg:grid-cols-3">
            {journalPanels.map((panel) => (
              <div key={panel.title} className="rounded-[20px] border border-border bg-white p-4">
                <h4 className="text-sm text-foreground">{panel.title}</h4>
                <div className="mt-3 space-y-2">
                  {panel.lines.map((line) => (
                    <div key={line} className="flex gap-3 text-sm leading-6 text-muted-foreground">
                      <ChevronRight size={15} className="mt-1 shrink-0 text-primary" />
                      <p>{line}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-3">
              {content.personal.journalTips.map((tip) => (
                <div key={tip} className="rounded-[20px] border border-border bg-white p-4 text-sm leading-7 text-foreground">
                  {tip}
                </div>
              ))}
            </div>
            <div className="rounded-[22px] border border-border bg-muted/35 p-4">
              <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                {labels.snapshot}
              </div>
              {latestGrowth ? (
                <div className="mt-3 space-y-3 text-sm">
                  <p className="text-foreground">{formatDisplayDate(lang, latestGrowth.date)}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-[16px] bg-white px-3 py-3 text-foreground">
                      {latestGrowth.weightKg != null ? `${latestGrowth.weightKg} кг` : "— кг"}
                    </div>
                    <div className="rounded-[16px] bg-white px-3 py-3 text-foreground">
                      {latestGrowth.heightCm != null ? `${latestGrowth.heightCm} см` : "— см"}
                    </div>
                    <div className="rounded-[16px] bg-white px-3 py-3 text-foreground">
                      {latestGrowth.temperatureC != null ? `${latestGrowth.temperatureC} °C` : "— °C"}
                    </div>
                    <div className="rounded-[16px] bg-white px-3 py-3 text-foreground">
                      {latestGrowth.feedingsCount != null ? `${latestGrowth.feedingsCount} ${labels.feedingsShort}` : `— ${labels.feedingsShort}`}
                    </div>
                  </div>
                  <p className="text-muted-foreground">{latestGrowth.symptomsNote || latestGrowth.stoolNote || content.personal.noRecords}</p>
                </div>
              ) : (
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{labels.noSnapshot}</p>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-[30px] border border-border bg-[linear-gradient(145deg,rgba(255,255,255,0.98),rgba(245,248,255,0.96))] p-5 shadow-md">
          <div className="mb-5 flex flex-wrap items-center gap-3 text-foreground">
            <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/8 px-3 py-1 text-xs uppercase tracking-[0.16em] text-primary">
              {ergonomicText.conditionsBadge}
            </span>
            <div className="flex items-center gap-2">
              <Baby size={20} className="text-primary" />
              <h3 className="text-xl">{content.conditions.title}</h3>
            </div>
          </div>
          <p className="mb-5 text-sm leading-7 text-muted-foreground">{ergonomicText.conditionsLead}</p>
          <div className="mb-5 flex flex-wrap gap-3">
            {content.triage.ageBands.map((item) => (
              <button
                key={item.id}
                onClick={() => setAgeBand(item.id)}
                className={`rounded-full px-4 py-2 text-sm transition-colors ${ageBand === item.id ? "bg-slate-900 text-white" : "border border-border bg-white text-foreground hover:bg-muted"}`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="rounded-[24px] border border-primary/20 bg-primary/5 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h4 className="text-lg text-foreground">{activeConditionGroup.age}</h4>
              <span className="rounded-full bg-primary px-3 py-1 text-xs text-primary-foreground">
                {ergonomicText.selectedAge}
              </span>
            </div>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">{activeConditionGroup.intro}</p>
            <div className="mt-4 space-y-3">
              {activeConditionGroup.items.map((item) => (
                <div key={item.title} className="rounded-[20px] border border-border bg-white p-4 md:grid md:grid-cols-[1fr_0.95fr] md:gap-4">
                  <div>
                    <p className="text-base text-foreground">{item.title}</p>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.summary}</p>
                  </div>
                  <div className="mt-3 space-y-2 md:mt-0">
                    <p className="text-sm leading-7 text-foreground"><span className="font-medium">{labels.home}:</span> {item.home}</p>
                    <p className="text-sm leading-7 text-foreground"><span className="font-medium">{labels.doctor}:</span> {item.doctor}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[30px] border border-border bg-[linear-gradient(145deg,rgba(255,255,255,0.98),rgba(246,249,252,0.96))] p-5 shadow-md">
        <div className="mb-5 flex flex-wrap items-center gap-3 text-foreground">
          <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/8 px-3 py-1 text-xs uppercase tracking-[0.16em] text-primary">
            {ergonomicText.developmentBadge}
          </span>
          <div className="flex items-center gap-2">
            <Stethoscope size={20} className="text-primary" />
            <h3 className="text-xl">{content.development.title}</h3>
          </div>
        </div>
        <p className="mb-5 text-sm leading-7 text-muted-foreground">{content.development.subtitle}</p>
        <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="rounded-[24px] border border-primary/20 bg-primary/5 p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h4 className="text-base text-foreground">{ergonomicText.developmentFocus}</h4>
              <span className="rounded-full bg-white px-3 py-1 text-xs text-muted-foreground">
                {activeAgeLabel}
              </span>
            </div>
            <div className="space-y-3">
              {focusedDevelopmentRows.map((row) => (
                <div key={row.age} className="rounded-[20px] border border-border bg-white p-4">
                  <div className="text-sm text-foreground">{row.age}</div>
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    <div>
                      <div className="text-xs uppercase tracking-[0.14em] text-muted-foreground">{labels.motor}</div>
                      <p className="mt-2 text-sm leading-7 text-foreground">{row.motor}</p>
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-[0.14em] text-muted-foreground">{labels.social}</div>
                      <p className="mt-2 text-sm leading-7 text-foreground">{row.social}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-[24px] border border-border bg-muted/25 p-5">
            <h4 className="text-sm text-foreground">{ergonomicText.otherWindows}</h4>
            <div className="mt-3 space-y-2">
              {secondaryDevelopmentRows.map((row) => (
                <div key={row.age} className="rounded-[18px] border border-border bg-white px-4 py-3">
                  <div className="text-sm text-foreground">{row.age}</div>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    {row.motor} {row.social}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid xl:grid-cols-[0.95fr_1.05fr] gap-5">
        <div className="rounded-[30px] border border-border bg-[linear-gradient(145deg,rgba(255,255,255,0.98),rgba(248,250,252,0.96))] p-5 shadow-md">
          <div className="mb-5 flex items-center gap-2 text-foreground">
            <CalendarDays size={20} className="text-primary" />
            <h3 className="text-xl">{content.visits.title}</h3>
          </div>
          <p className="mb-5 text-sm leading-7 text-muted-foreground">{content.visits.subtitle}</p>
          <div className="space-y-4">
            {content.visits.rows.map((row) => (
              <div key={row.age} className="rounded-[22px] border border-border bg-white p-4">
                <p className="text-lg text-foreground">{row.age}</p>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{row.specialists}</p>
                <p className="mt-2 text-sm leading-7 text-foreground">{row.tests}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[30px] border border-border bg-[linear-gradient(145deg,rgba(255,255,255,0.98),rgba(248,250,252,0.96))] p-5 shadow-md">
          <div className="mb-5 flex flex-wrap items-center gap-3 text-foreground">
            <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/8 px-3 py-1 text-xs uppercase tracking-[0.16em] text-primary">
              {ergonomicText.sourcesBadge}
            </span>
            <div className="flex items-center gap-2">
              <Info size={20} className="text-primary" />
              <h3 className="text-xl">{content.sources.title}</h3>
            </div>
          </div>
          <p className="mb-5 text-sm leading-7 text-muted-foreground">{content.sources.subtitle}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {content.sources.items.map((item) => {
              const kind = getSourceKind(item.url);
              return (
                <a key={item.url} href={item.url} target="_blank" rel="noreferrer" className="flex items-center gap-4 rounded-[20px] border border-border bg-white px-4 py-4 text-sm text-foreground hover:bg-muted transition-colors">
                  <div className="shrink-0 rounded-[18px] border border-border/80 bg-muted/30 p-2">
                    <SourceLogo kind={kind} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                      {labels.sourceDomain}
                    </div>
                    <p className="mt-1 text-sm text-foreground">{item.label}</p>
                    <p className="mt-1 text-xs leading-6 text-muted-foreground">{sourceDescriptions[kind]}</p>
                  </div>
                  <ChevronRight size={16} className="shrink-0 text-primary" />
                </a>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
