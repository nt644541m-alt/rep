import { Link } from "react-router-dom";
import type { Lang } from "../i18n";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Clock3,
  Heart,
  Quote,
  Sparkles,
  Target,
} from "lucide-react";
import { educationContent } from "../content/education";
import { useI18n } from "../i18n";
import { ImageWithFallback } from "./figma/ImageWithFallback";

const modelIcons = [Heart, Sparkles, Brain];

const articleFont = {
  fontFamily: '"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Georgia, serif',
};

const chrome: Record<
  Lang,
  {
    badge: string;
    updated: string;
    readTime: string;
    inArticle: string;
    takeawaysTitle: string;
    quickTitle: string;
    quickItems: string[];
    authorLabel: string;
    authorName: string;
    authorText: string;
    expertLabel: string;
    expertName: string;
    expertText: string;
    leadLabel: string;
    leadText: string;
    theorySectionText: string;
    quoteLabel: string;
    resultsLead: string;
    relatedTitle: string;
    stepLabel: string;
    timelineLabel: string;
    readMoreLabel: string;
    contents: Array<{ href: string; label: string }>;
    related: Array<{ to: string; badge: string; title: string; description: string }>;
  }
> = {
  ru: {
    badge: "Гид для мам",
    updated: "Обновлено в 2025",
    readTime: "12 минут чтения",
    inArticle: "В статье",
    takeawaysTitle: "Коротко по делу",
    quickTitle: "Что важно запомнить",
    quickItems: [
      "Понимание этапов развития помогает снизить тревогу и принимать спокойные решения.",
      "Фрейд, Эриксон и Пиаже описывают один и тот же ранний период с трёх полезных сторон.",
      "Главная опора для малыша в первые месяцы жизни — стабильный отклик, контакт и чувство безопасности.",
    ],
    authorLabel: "Редакция",
    authorName: "Путь развития",
    authorText:
      "Собрали теорию в формате понятной статьи, чтобы молодой маме не приходилось читать сухие учебники.",
    expertLabel: "Основа материала",
    expertName: "Фрейд, Эриксон, Пиаже",
    expertText:
      "Мы перевели классические психологические модели на язык практики, заботы и ежедневных родительских решений.",
    leadLabel: "Почему этот материал важен",
    leadText:
      "Вместо разрозненных советов и тревожных форумов здесь собрана одна спокойная линия чтения: что происходит с ребёнком, почему это нормально и как мама может поддержать развитие без перегруза.",
    theorySectionText:
      "Ниже — три классические модели, которые помогают смотреть на один возрастной период под разными углами: через тело, отношения и мышление.",
    quoteLabel: "Главная мысль",
    resultsLead:
      "Когда мама понимает, что именно стоит за поведением малыша, ежедневный уход становится увереннее и мягче.",
    relatedTitle: "Ещё в этом стиле",
    stepLabel: "Этап",
    timelineLabel: "Шкала",
    readMoreLabel: "Перейти",
    contents: [
      { href: "#overview", label: "Почему это важно" },
      { href: "#models", label: "Три модели" },
      { href: "#timeline", label: "Шкала по возрасту" },
      { href: "#results", label: "Что взять с собой" },
    ],
    related: [
      {
        to: "/milestones",
        badge: "Этапы",
        title: "Этапы развития по месяцам",
        description: "Смотрите, какие навыки обычно появляются в каждом возрасте.",
      },
      {
        to: "/tracker",
        badge: "Трекер",
        title: "Отмечайте реальный прогресс",
        description: "Соберите свои наблюдения и не сравнивайте ребёнка с абстрактной нормой.",
      },
      {
        to: "/dashboard",
        badge: "Профиль",
        title: "Перейти в личный кабинет",
        description: "Откройте профиль ребёнка и сохраните рекомендации под ваш возраст.",
      },
    ],
  },
  en: {
    badge: "Guide for moms",
    updated: "Updated in 2025",
    readTime: "12 min read",
    inArticle: "In this article",
    takeawaysTitle: "Quick summary",
    quickTitle: "What matters most",
    quickItems: [
      "Understanding development stages lowers anxiety and makes decisions calmer.",
      "Freud, Erikson, and Piaget describe the same early period from three useful angles.",
      "A baby's main foundation in the first months is responsive care, closeness, and safety.",
    ],
    authorLabel: "Editorial team",
    authorName: "Path of Development",
    authorText:
      "We turned theory into an easy-to-read article, so young moms do not need to dig through dry textbooks.",
    expertLabel: "Based on",
    expertName: "Freud, Erikson, Piaget",
    expertText:
      "Classical psychological models are translated here into the language of everyday care and practical parenting choices.",
    leadLabel: "Why this article matters",
    leadText:
      "Instead of scattered tips and stressful forum threads, this page gives one calm reading path: what is happening with your baby, why it is normal, and how to support growth without overload.",
    theorySectionText:
      "Below are three classic models that describe the same age period through the body, relationships, and thinking.",
    quoteLabel: "Main idea",
    resultsLead:
      "When a mom understands what is behind the baby's behavior, daily care becomes steadier, warmer, and more confident.",
    relatedTitle: "Read next",
    stepLabel: "Step",
    timelineLabel: "Timeline",
    readMoreLabel: "Open",
    contents: [
      { href: "#overview", label: "Why it matters" },
      { href: "#models", label: "Three models" },
      { href: "#timeline", label: "Age timeline" },
      { href: "#results", label: "Takeaways" },
    ],
    related: [
      {
        to: "/milestones",
        badge: "Milestones",
        title: "Monthly development milestones",
        description: "See which skills usually appear during each age period.",
      },
      {
        to: "/tracker",
        badge: "Tracker",
        title: "Track real-life progress",
        description: "Collect your own observations instead of comparing your child to a vague standard.",
      },
      {
        to: "/dashboard",
        badge: "Profile",
        title: "Open the personal dashboard",
        description: "Save recommendations and keep them tied to your child's age.",
      },
    ],
  },
  uz: {
    badge: "Onalar uchun gid",
    updated: "2025 yilda yangilangan",
    readTime: "12 daqiqa o‘qish",
    inArticle: "Maqolada",
    takeawaysTitle: "Qisqacha mazmun",
    quickTitle: "Eslab qolish kerak",
    quickItems: [
      "Rivojlanish bosqichlarini tushunish xavotirni kamaytiradi va qarorlarni tinchroq qiladi.",
      "Freyd, Erikson va Piaje bir davrni uch xil foydali rakursda tushuntiradi.",
      "Birinchi oylarda chaqaloq uchun eng muhim tayanch — javob beruvchi parvarish, yaqinlik va xavfsizlik hissi.",
    ],
    authorLabel: "Tahririyat",
    authorName: "Rivojlanish yo‘li",
    authorText:
      "Nazariyani tushunarli maqola ko‘rinishiga keltirdik, shunda yosh onalar quruq darsliklarni varaqlashiga to‘g‘ri kelmaydi.",
    expertLabel: "Asos",
    expertName: "Freyd, Erikson, Piaje",
    expertText:
      "Klassik psixologik modellarning mazmuni kundalik parvarish va amaliy ota-ona qarorlariga moslab berildi.",
    leadLabel: "Nega bu material muhim",
    leadText:
      "Tarqoq maslahatlar va xavotirli forumlar o‘rniga bu sahifa bitta sokin yo‘lni beradi: bolada nima bo‘lyapti, nega bu normal va rivojlanishni ortiqcha bosimsiz qanday qo‘llab-quvvatirish mumkin.",
    theorySectionText:
      "Quyida uchta klassik model bir xil yosh davrini tana, munosabat va tafakkur nuqtai nazaridan ko‘rsatadi.",
    quoteLabel: "Asosiy fikr",
    resultsLead:
      "Ona bolaning xulqi ortida nima turganini tushunsa, kundalik parvarish ishonchliroq va iliqroq bo‘ladi.",
    relatedTitle: "Shu uslubda yana",
    stepLabel: "Bosqich",
    timelineLabel: "Shkala",
    readMoreLabel: "O‘tish",
    contents: [
      { href: "#overview", label: "Nega bu muhim" },
      { href: "#models", label: "Uch model" },
      { href: "#timeline", label: "Yosh bo‘yicha shkala" },
      { href: "#results", label: "Xulosa" },
    ],
    related: [
      {
        to: "/milestones",
        badge: "Bosqichlar",
        title: "Oyma-oy rivojlanish bosqichlari",
        description: "Har bir davrda odatda paydo bo‘ladigan ko‘nikmalarni ko‘ring.",
      },
      {
        to: "/tracker",
        badge: "Trekker",
        title: "Haqiqiy taraqqiyotni belgilab boring",
        description: "Farzandingizni mavhum me’yor bilan emas, o‘z kuzatuvlaringiz bilan baholang.",
      },
      {
        to: "/dashboard",
        badge: "Profil",
        title: "Shaxsiy kabinetga o‘ting",
        description: "Tavsiyalarni saqlang va ularni farzandingiz yoshiga bog‘lab boring.",
      },
    ],
  },
};

export function Education() {
  const { lang } = useI18n();
  const content = educationContent[lang];
  const ui = chrome[lang];

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] bg-[radial-gradient(circle_at_top,_rgba(255,181,167,0.36),_transparent_45%),radial-gradient(circle_at_80%_22%,_rgba(184,216,232,0.35),_transparent_30%),linear-gradient(180deg,_rgba(255,255,255,0)_0%,_rgba(250,247,245,0.95)_100%)]" />

      <div className="relative max-w-6xl mx-auto px-4 py-5 md:py-8 space-y-6 md:space-y-8">
        <section className="overflow-hidden rounded-[32px] border border-border bg-card/95 shadow-[0_30px_90px_rgba(123,94,79,0.12)]">
          <div className="grid xl:grid-cols-[1.05fr_0.95fr]">
            <div className="p-5 md:p-8 xl:p-10">
              <div className="flex flex-wrap items-center gap-3 text-xs md:text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-2 rounded-full bg-primary/12 px-4 py-2 font-semibold text-foreground">
                  <BookOpen size={14} className="text-primary" />
                  {ui.badge}
                </span>
                <span>{ui.updated}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock3 size={14} />
                  {ui.readTime}
                </span>
              </div>

              <h2
                className="mt-5 max-w-3xl text-4xl md:text-5xl xl:text-6xl leading-tight text-foreground"
                style={articleFont}
              >
                {content.hero.title}
              </h2>

              <p className="mt-5 max-w-2xl text-base md:text-lg leading-8 text-muted-foreground">
                {content.hero.subtitle}
              </p>

              <p className="mt-6 max-w-2xl text-sm md:text-base leading-7 text-foreground/80">
                {ui.leadText}
              </p>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-[24px] border border-border bg-muted/40 p-5 shadow-sm">
                  <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    {ui.authorLabel}
                  </div>
                  <div className="mt-2 text-xl text-foreground" style={articleFont}>
                    {ui.authorName}
                  </div>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">{ui.authorText}</p>
                </div>

                <div className="rounded-[24px] border border-border bg-secondary/10 p-5 shadow-sm">
                  <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    {ui.expertLabel}
                  </div>
                  <div className="mt-2 text-xl text-foreground" style={articleFont}>
                    {ui.expertName}
                  </div>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">{ui.expertText}</p>
                </div>
              </div>
            </div>

            <div className="relative min-h-[340px] xl:min-h-full bg-muted">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=1400&q=80"
                alt={content.hero.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-card/96 via-card/28 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 rounded-[28px] border border-white/50 bg-white/78 p-5 shadow-xl backdrop-blur md:bottom-6 md:left-6 md:right-6 md:p-6">
                <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  {ui.takeawaysTitle}
                </div>
                <ul className="mt-4 space-y-3">
                  {ui.quickItems.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm leading-6 text-foreground">
                      <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_320px]">
          <article className="space-y-6">
            <section
              id="overview"
              className="scroll-mt-28 rounded-[28px] border border-border bg-card p-5 shadow-md md:p-7"
            >
              <div className="flex items-center gap-3 text-primary">
                <Target size={20} />
                <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  {ui.leadLabel}
                </div>
              </div>

              <div className="mt-4 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                <div className="space-y-4">
                  <h3 className="text-2xl md:text-3xl text-foreground" style={articleFont}>
                    {content.problem.title}
                  </h3>
                  {content.problem.body.map((line) => (
                    <p key={line} className="text-base leading-8 text-muted-foreground">
                      {line}
                    </p>
                  ))}
                </div>

                <div className="rounded-[24px] border border-border bg-primary/8 p-5">
                  <div className="flex items-center gap-2 text-primary">
                    <CheckCircle2 size={18} />
                    <h4 className="text-lg text-foreground">{content.goal.title}</h4>
                  </div>
                  <ul className="mt-4 space-y-3">
                    {content.goal.bullets.map((line) => (
                      <li key={line} className="flex gap-3 text-sm leading-7 text-muted-foreground">
                        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            <section
              id="models"
              className="scroll-mt-28 rounded-[28px] border border-border bg-card p-5 shadow-md md:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-secondary/20 px-4 py-2 text-xs uppercase tracking-[0.16em] text-muted-foreground">
                    <BookOpen size={14} className="text-secondary-foreground" />
                    {ui.inArticle}
                  </div>
                  <h3 className="mt-4 text-2xl md:text-3xl text-foreground" style={articleFont}>
                    {content.models.title}
                  </h3>
                </div>
                <div className="rounded-full border border-border bg-muted/50 px-4 py-2 text-sm text-muted-foreground">
                  {content.hero.meta}
                </div>
              </div>

              <p className="mt-4 max-w-3xl text-base leading-8 text-muted-foreground">
                {ui.theorySectionText}
              </p>

              <div className="mt-6 space-y-4">
                {content.models.items.map((item, index) => {
                  const Icon = modelIcons[index] || Brain;
                  return (
                    <div
                      key={item.name}
                      className="rounded-[24px] border border-border bg-muted/25 p-5 shadow-sm transition-transform duration-300 hover:-translate-y-1"
                    >
                      <div className="grid gap-4 md:grid-cols-[auto_1fr_auto] md:items-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-card shadow-sm">
                          <Icon size={24} className="text-primary" />
                        </div>

                        <div>
                          <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                            {item.years}
                          </div>
                          <h4 className="mt-1 text-xl text-foreground" style={articleFont}>
                            {item.name}
                          </h4>
                          <p className="mt-1 text-sm font-medium text-primary">{item.focus}</p>
                          <p className="mt-3 text-sm leading-7 text-muted-foreground">
                            {item.summary}
                          </p>
                        </div>

                        <div className="justify-self-start rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground md:justify-self-end">
                          {item.stage}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="grid gap-5 lg:grid-cols-3">
              <article className="rounded-[28px] border border-border bg-card p-5 shadow-md">
                <div className="flex items-center gap-3 text-primary">
                  <Heart size={20} />
                  <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                    Freud
                  </div>
                </div>
                <h3 className="mt-4 text-2xl text-foreground" style={articleFont}>
                  {content.freud.title}
                </h3>
                <div className="mt-4 space-y-4">
                  {content.freud.summary.map((line) => (
                    <p key={line} className="text-sm leading-7 text-muted-foreground">
                      {line}
                    </p>
                  ))}
                </div>
                <div className="mt-6 rounded-[22px] bg-primary/10 p-4">
                  <h4 className="text-sm font-semibold text-foreground">{content.freud.riskTitle}</h4>
                  <ul className="mt-3 space-y-2">
                    {content.freud.risk.map((line) => (
                      <li key={line} className="flex gap-3 text-sm leading-6 text-muted-foreground">
                        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-5">
                  <h4 className="text-sm font-semibold text-foreground">
                    {content.freud.practiceTitle}
                  </h4>
                  <ul className="mt-3 space-y-2">
                    {content.freud.practice.map((line) => (
                      <li key={line} className="flex gap-3 text-sm leading-6 text-muted-foreground">
                        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-secondary" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>

              <article className="rounded-[28px] border border-border bg-card p-5 shadow-md">
                <div className="flex items-center gap-3 text-primary">
                  <Sparkles size={20} />
                  <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                    Erikson
                  </div>
                </div>
                <h3 className="mt-4 text-2xl text-foreground" style={articleFont}>
                  {content.erikson.title}
                </h3>
                <div className="mt-5">
                  <h4 className="text-sm font-semibold text-foreground">
                    {content.erikson.trustTitle}
                  </h4>
                  <ul className="mt-3 space-y-2">
                    {content.erikson.trust.map((line) => (
                      <li key={line} className="flex gap-3 text-sm leading-6 text-muted-foreground">
                        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-secondary" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-5">
                  <h4 className="text-sm font-semibold text-foreground">
                    {content.erikson.mistrustTitle}
                  </h4>
                  <ul className="mt-3 space-y-2">
                    {content.erikson.mistrust.map((line) => (
                      <li key={line} className="flex gap-3 text-sm leading-6 text-muted-foreground">
                        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-destructive" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <blockquote className="mt-6 rounded-[22px] border border-border bg-muted/40 p-4 text-sm leading-7 text-foreground">
                  {content.erikson.takeaway}
                </blockquote>
              </article>

              <article className="rounded-[28px] border border-border bg-card p-5 shadow-md">
                <div className="flex items-center gap-3 text-primary">
                  <Brain size={20} />
                  <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                    Piaget
                  </div>
                </div>
                <h3 className="mt-4 text-2xl text-foreground" style={articleFont}>
                  {content.piaget.title}
                </h3>
                <div className="mt-5 space-y-3">
                  {content.piaget.stages.map((line, index) => (
                    <div key={line} className="rounded-[20px] border border-border bg-muted/20 p-4">
                      <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                        {ui.stepLabel} {index + 1}
                      </div>
                      <p className="mt-2 text-sm leading-7 text-muted-foreground">{line}</p>
                    </div>
                  ))}
                </div>
              </article>
            </section>

            <section
              id="timeline"
              className="scroll-mt-28 rounded-[28px] border border-border bg-card p-5 shadow-md md:p-7"
            >
              <div className="flex items-center gap-3 text-primary">
                <Clock3 size={20} />
                <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  {ui.timelineLabel}
                </div>
              </div>
              <h3 className="mt-4 text-2xl md:text-3xl text-foreground" style={articleFont}>
                {content.timeline.title}
              </h3>
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {content.timeline.items.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-[24px] border border-border bg-gradient-to-b from-card to-muted/35 p-5 shadow-sm"
                  >
                    <div className="text-sm font-semibold text-foreground">{item.label}</div>
                    <ul className="mt-4 space-y-3">
                      {item.points.map((point) => (
                        <li key={point} className="flex gap-3 text-sm leading-7 text-muted-foreground">
                          <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="mt-6 rounded-[22px] border border-border bg-accent/15 px-5 py-4 text-sm leading-7 text-foreground">
                {content.timeline.note}
              </div>
            </section>

            <section
              id="results"
              className="scroll-mt-28 overflow-hidden rounded-[30px] border border-border bg-[linear-gradient(145deg,rgba(255,181,167,0.18),rgba(195,229,220,0.18),rgba(184,216,232,0.22))] p-5 shadow-lg md:p-7"
            >
              <div className="flex items-center gap-3 text-primary">
                <Quote size={20} />
                <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  {ui.quoteLabel}
                </div>
              </div>
              <h3 className="mt-4 text-2xl md:text-3xl text-foreground" style={articleFont}>
                {content.results.title}
              </h3>
              <p className="mt-4 max-w-3xl text-base leading-8 text-foreground/80">
                {ui.resultsLead}
              </p>
              <div className="mt-6 grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
                <blockquote
                  className="rounded-[26px] border border-white/50 bg-white/70 p-6 text-2xl leading-tight text-foreground shadow-sm"
                  style={articleFont}
                >
                  {content.results.quote}
                </blockquote>

                <ul className="space-y-3 rounded-[26px] border border-white/50 bg-white/65 p-6 shadow-sm">
                  {content.results.items.map((line) => (
                    <li key={line} className="flex gap-3 text-sm leading-7 text-foreground/80">
                      <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="rounded-[28px] border border-border bg-card p-5 shadow-md md:p-7">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-2xl md:text-3xl text-foreground" style={articleFont}>
                  {ui.relatedTitle}
                </h3>
                <div className="text-sm text-muted-foreground">{content.hero.year}</div>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {ui.related.map((item) => (
                  <Link
                    key={item.title}
                    to={item.to}
                    className="group rounded-[24px] border border-border bg-muted/20 p-5 transition-all hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="inline-flex rounded-full bg-card px-3 py-1 text-xs uppercase tracking-[0.14em] text-muted-foreground">
                      {item.badge}
                    </div>
                    <h4 className="mt-4 text-xl text-foreground transition-colors group-hover:text-primary">
                      {item.title}
                    </h4>
                    <p className="mt-3 text-sm leading-7 text-muted-foreground">
                      {item.description}
                    </p>
                    <div className="mt-5 inline-flex items-center gap-2 text-sm text-foreground">
                      <span>{ui.readMoreLabel}</span>
                      <ArrowRight size={16} />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </article>

          <aside className="space-y-5 xl:sticky xl:top-28">
            <section className="rounded-[26px] border border-border bg-card p-5 shadow-md">
              <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                {ui.inArticle}
              </div>
              <nav className="mt-4 space-y-2">
                {ui.contents.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="flex items-center justify-between rounded-[18px] border border-transparent bg-muted/30 px-4 py-3 text-sm text-foreground transition-colors hover:border-border hover:bg-card"
                  >
                    <span>{item.label}</span>
                    <ArrowRight size={16} className="text-muted-foreground" />
                  </a>
                ))}
              </nav>
            </section>

            <section className="rounded-[26px] border border-border bg-card p-5 shadow-md">
              <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                {ui.quickTitle}
              </div>
              <ul className="mt-4 space-y-3">
                {content.goal.bullets.slice(0, 3).map((line) => (
                  <li key={line} className="flex gap-3 text-sm leading-7 text-muted-foreground">
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-[26px] border border-border bg-gradient-to-br from-primary/16 via-secondary/16 to-accent/16 p-5 shadow-md">
              <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                {ui.quoteLabel}
              </div>
              <blockquote className="mt-4 text-xl leading-snug text-foreground" style={articleFont}>
                {content.results.quote}
              </blockquote>
              <p className="mt-4 text-sm leading-7 text-foreground/80">{ui.resultsLead}</p>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
