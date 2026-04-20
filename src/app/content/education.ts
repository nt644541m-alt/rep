import type { Lang } from "../i18n";

export type EducationContent = {
  hero: {
    title: string;
    subtitle: string;
    meta: string;
    year: string;
  };
  problem: {
    title: string;
    body: string[];
  };
  goal: {
    title: string;
    bullets: string[];
  };
  models: {
    title: string;
    items: Array<{
      name: string;
      years: string;
      focus: string;
      summary: string;
      stage: string;
    }>;
  };
  freud: {
    title: string;
    summary: string[];
    riskTitle: string;
    risk: string[];
    practiceTitle: string;
    practice: string[];
  };
  erikson: {
    title: string;
    trustTitle: string;
    trust: string[];
    mistrustTitle: string;
    mistrust: string[];
    takeaway: string;
  };
  piaget: {
    title: string;
    stages: string[];
  };
  timeline: {
    title: string;
    items: Array<{
      label: string;
      points: string[];
    }>;
    note: string;
  };
  structure: {
    title: string;
    items: Array<{ title: string; body: string }>;
  };
  ux: {
    title: string;
    items: Array<{ title: string; body: string }>;
  };
  results: {
    title: string;
    items: string[];
    quote: string;
  };
};

export const educationContent: Record<Lang, EducationContent> = {
  ru: {
    hero: {
      title: "Информационно-образовательный сайт для молодых мам",
      subtitle: "Развитие ребёнка: от рождения до первых шагов",
      meta: "Теории: Фрейд · Эриксон · Пиаже",
      year: "2025",
    },
    problem: {
      title: "Проблема",
      body: [
        "Молодые мамы испытывают нехватку научно обоснованной информации о развитии малыша.",
        "Популярные источники часто противоречат друг другу, что вызывает тревогу и растерянность.",
        "Нет единой платформы, сочетающей психологические модели с практическими советами.",
      ],
    },
    goal: {
      title: "Цель сайта",
      bullets: [
        "Доступное изложение теорий Фрейда, Эриксона и Пиаже.",
        "Поддержка мам в принятии осознанных решений.",
        "Практические рекомендации на каждый месяц.",
        "Снижение родительской тревожности через знания.",
      ],
    },
    models: {
      title: "Три психологические модели развития",
      items: [
        {
          name: "Зигмунд Фрейд",
          years: "1856–1939",
          focus: "Психосексуальное развитие",
          summary:
            "Акцент на бессознательных влечениях и удовольствии. Ранние переживания формируют личность.",
          stage: "Оральная стадия (0–18 мес.)",
        },
        {
          name: "Эрик Эриксон",
          years: "1902–1994",
          focus: "Психосоциальное развитие",
          summary:
            "Каждый этап — кризис доверия vs. недоверия. Тёплые отношения с мамой закладывают базовое доверие.",
          stage: "Базовое доверие (0–18 мес.)",
        },
        {
          name: "Жан Пиаже",
          years: "1896–1980",
          focus: "Когнитивное развитие",
          summary:
            "Интеллект развивается через действие. Ребёнок — активный исследователь, строящий модель мира.",
          stage: "Сенсомоторная стадия (0–24 мес.)",
        },
      ],
    },
    freud: {
      title: "Фрейд: оральная стадия (0–18 месяцев)",
      summary: [
        "Ведущая эрогенная зона в первый год жизни — рот. Удовольствие через сосание, жевание и исследование предметов.",
        "Неудовлетворение оральных потребностей может приводить к фиксации и проявляться тревожностью, зависимостями или перееданием.",
      ],
      riskTitle: "Риск фиксации",
      risk: [
        "Постоянное желание что-то держать во рту.",
        "Сосание пальца.",
        "Повышенная тревожность.",
      ],
      practiceTitle: "Практика для мамы",
      practice: [
        "Грудное вскармливание по требованию.",
        "Не ограничивать соску без необходимости.",
        "Тактильный контакт при кормлении.",
        "Разнообразие текстур и вкусов (с 6 мес.).",
        "Чуткое реагирование на плач.",
        "Регулярное ношение на руках.",
      ],
    },
    erikson: {
      title: "Эриксон: базовое доверие (0–18 месяцев)",
      trustTitle: "Доверие",
      trust: [
        "Стабильный и предсказуемый уход.",
        "Мама быстро реагирует на сигналы.",
        "Тепло и ласка при контакте.",
        "Ребёнок чувствует себя в безопасности.",
      ],
      mistrustTitle: "Недоверие",
      mistrust: [
        "Непредсказуемый режим ухода.",
        "Длительное игнорирование плача.",
        "Нестабильная эмоциональная среда.",
        "Тревожность и замкнутость.",
      ],
      takeaway:
        "Отзывчивый уход в первые 18 месяцев формирует базовое доверие к миру — фундамент здоровой личности.",
    },
    piaget: {
      title: "Пиаже: сенсомоторная стадия (0–24 месяца)",
      stages: [
        "1. Рефлексивные схемы (0–1 мес.): врождённые рефлексы — сосание, хватание, плач.",
        "2. Первичные реакции (1–4 мес.): случайные приятные действия повторяются намеренно.",
        "3. Вторичные реакции (4–8 мес.): интерес к внешним объектам, потряхивание игрушки.",
        "4. Координация схем (8–12 мес.): целенаправленные действия, постоянство объекта.",
        "5. Третичные реакции (12–18 мес.): эксперименты «что будет, если…».",
        "6. Мысленное представление (18–24 мес.): решение задач в уме, первые слова-понятия.",
      ],
    },
    timeline: {
      title: "Интегрированная временная шкала (0–18 мес.)",
      items: [
        {
          label: "Фрейд",
          points: [
            "0–4 мес. Оральная стадия — удовольствие через рот, сосание, кормление.",
            "4–18 мес. Ранняя оральная фиксация → переход к анальной стадии (18+ мес.).",
          ],
        },
        {
          label: "Эриксон",
          points: [
            "0–18 мес. Кризис 1: Доверие vs. Недоверие — всё зависит от качества заботы.",
          ],
        },
        {
          label: "Пиаже",
          points: [
            "0–1 мес. Рефлексы.",
            "1–4 мес. Реакции.",
            "4–8 мес. Объекты.",
            "8–18 мес. Постоянство объекта.",
          ],
        },
      ],
      note: "Все три теории описывают один период, но с разных сторон: тело, общество, разум.",
    },
    structure: {
      title: "Структура сайта",
      items: [
        {
          title: "Главная",
          body: "Приветствие для новых мам, навигация по возрасту, вопрос или цитата дня.",
        },
        {
          title: "Теории развития",
          body: "Обзор Фрейда, Эриксона и Пиаже, интерактивные сравнения, видео и инфографика.",
        },
        {
          title: "По месяцам",
          body: "Карточки на каждый месяц, физическое и эмоциональное развитие, игры и упражнения.",
        },
        {
          title: "Форум мам",
          body: "Вопросы и ответы, группы поддержки, истории успеха.",
        },
        {
          title: "Тесты и чек-листы",
          body: "Оценка развития малыша, самодиагностика, скачиваемые материалы.",
        },
        {
          title: "Специалисты",
          body: "База педиатров и психологов, онлайн-консультации, горячая линия поддержки.",
        },
      ],
    },
    ux: {
      title: "Дизайн и пользовательский опыт (UX)",
      items: [
        {
          title: "Мобильная адаптация",
          body: "Сайт удобно использовать одной рукой, держа малыша.",
        },
        {
          title: "Мягкие цвета и крупные шрифты",
          body: "Пастельная палитра и читабельность снижают тревожность.",
        },
        {
          title: "Поиск по возрасту",
          body: "Фильтр показывает только релевантный контент.",
        },
        {
          title: "Избранное и заметки",
          body: "Сохраняйте статьи и делайте личные заметки.",
        },
        {
          title: "Режим ночного кормления",
          body: "Тёмная тема с минимальной яркостью для чтения в темноте.",
        },
        {
          title: "Поддерживающий тон",
          body: "Тексты без осуждения. Посыл: «Ты справляешься!»",
        },
      ],
    },
    results: {
      title: "Ожидаемые результаты",
      items: [
        "Снижение тревожности у молодых мам благодаря научно обоснованной информации.",
        "Повышение уверенности в родительских решениях через понимание моделей развития.",
        "Осознанный уход, стимулирующий физическое и когнитивное развитие ребёнка.",
        "Формирование сообщества поддерживающих мам с общими ценностями и знаниями.",
      ],
      quote: "«Знающая мама — счастливый малыш»",
    },
  },
  en: {
    hero: {
      title: "Information-educational site for young moms",
      subtitle: "Child development: from birth to first steps",
      meta: "Theories: Freud · Erikson · Piaget",
      year: "2025",
    },
    problem: {
      title: "Problem",
      body: [
        "Young moms lack scientifically grounded information about infant development.",
        "Popular sources often contradict each other, causing anxiety and confusion.",
        "There is no single platform that combines psychological models with practical advice.",
      ],
    },
    goal: {
      title: "Site goal",
      bullets: [
        "Accessible explanations of Freud, Erikson and Piaget.",
        "Support moms in making conscious decisions.",
        "Practical recommendations for each month.",
        "Reduce parental anxiety through knowledge.",
      ],
    },
    models: {
      title: "Three psychological models of development",
      items: [
        {
          name: "Sigmund Freud",
          years: "1856–1939",
          focus: "Psychosexual development",
          summary:
            "Focus on unconscious drives and pleasure. Early experiences shape personality.",
          stage: "Oral stage (0–18 months)",
        },
        {
          name: "Erik Erikson",
          years: "1902–1994",
          focus: "Psychosocial development",
          summary:
            "Each stage is a trust vs. mistrust crisis. Warm relationships build basic trust.",
          stage: "Basic trust (0–18 months)",
        },
        {
          name: "Jean Piaget",
          years: "1896–1980",
          focus: "Cognitive development",
          summary:
            "Intelligence develops through action. The child is an active explorer of reality.",
          stage: "Sensorimotor stage (0–24 months)",
        },
      ],
    },
    freud: {
      title: "Freud: oral stage (0–18 months)",
      summary: [
        "The leading erogenous zone in the first year is the mouth. Pleasure comes through sucking, chewing and exploring objects.",
        "Frustrated oral needs may lead to fixation and later manifest as anxiety, dependence or overeating.",
      ],
      riskTitle: "Risk of fixation",
      risk: [
        "Constant need to keep something in the mouth.",
        "Thumb sucking.",
        "Increased anxiety.",
      ],
      practiceTitle: "Practice for mom",
      practice: [
        "Breastfeed on demand.",
        "Don’t limit pacifier use unnecessarily.",
        "Skin-to-skin contact during feeding.",
        "Offer varied textures and tastes (from 6 months).",
        "Respond sensitively to crying.",
        "Regular carrying and holding.",
      ],
    },
    erikson: {
      title: "Erikson: basic trust (0–18 months)",
      trustTitle: "Trust",
      trust: [
        "Stable and predictable care.",
        "Mom responds quickly to signals.",
        "Warmth and affection in contact.",
        "The baby feels safe.",
      ],
      mistrustTitle: "Mistrust",
      mistrust: [
        "Unpredictable care routine.",
        "Long ignoring of crying.",
        "Unstable emotional environment.",
        "Anxiety and withdrawal.",
      ],
      takeaway:
        "Responsive care in the first 18 months builds basic trust in the world — a foundation for a healthy personality.",
    },
    piaget: {
      title: "Piaget: sensorimotor stage (0–24 months)",
      stages: [
        "1. Reflexive schemes (0–1 mo.): innate reflexes — sucking, grasping, crying.",
        "2. Primary circular reactions (1–4 mo.): pleasant actions are repeated intentionally.",
        "3. Secondary circular reactions (4–8 mo.): interest in objects, shaking toys.",
        "4. Coordination of schemes (8–12 mo.): goal-directed actions, object permanence.",
        "5. Tertiary circular reactions (12–18 mo.): experiments — “what if I drop this?”",
        "6. Mental representation (18–24 mo.): solving tasks in mind, first symbolic words.",
      ],
    },
    timeline: {
      title: "Integrated timeline (0–18 months)",
      items: [
        {
          label: "Freud",
          points: [
            "0–4 mo. Oral stage — pleasure through the mouth, sucking and feeding.",
            "4–18 mo. Early oral fixation → transition to anal stage (18+ mo.).",
          ],
        },
        {
          label: "Erikson",
          points: [
            "0–18 mo. Crisis 1: Trust vs. mistrust — depends on the quality of care.",
          ],
        },
        {
          label: "Piaget",
          points: [
            "0–1 mo. Reflexes.",
            "1–4 mo. Primary reactions.",
            "4–8 mo. Objects.",
            "8–18 mo. Object permanence.",
          ],
        },
      ],
      note: "All three theories describe the same period from different angles: body, society, mind.",
    },
    structure: {
      title: "Site structure",
      items: [
        {
          title: "Home",
          body: "Welcome for new moms, age navigation, question or quote of the day.",
        },
        {
          title: "Development theories",
          body: "Freud, Erikson and Piaget overview, interactive comparisons, videos and infographics.",
        },
        {
          title: "By months",
          body: "Cards for each month, physical and emotional development, games and exercises.",
        },
        {
          title: "Moms forum",
          body: "Questions and answers, support groups, success stories.",
        },
        {
          title: "Tests & checklists",
          body: "Development assessment, self-checks, downloadable materials.",
        },
        {
          title: "Specialists",
          body: "Pediatricians and psychologists directory, online consultations, support hotline.",
        },
      ],
    },
    ux: {
      title: "Design and user experience (UX)",
      items: [
        {
          title: "Mobile-first",
          body: "Comfortable to use with one hand while holding a baby.",
        },
        {
          title: "Soft colors and large type",
          body: "Pastel palette and readability reduce anxiety.",
        },
        {
          title: "Age-based search",
          body: "Filters show only relevant content.",
        },
        {
          title: "Favorites and notes",
          body: "Save articles and keep personal notes.",
        },
        {
          title: "Night-feeding mode",
          body: "Dark theme with minimal brightness for late-night reading.",
        },
        {
          title: "Supportive tone",
          body: "Texts without judgment. Message: “You’re doing great.”",
        },
      ],
    },
    results: {
      title: "Expected results",
      items: [
        "Lower anxiety for young moms thanks to scientific information.",
        "Greater confidence in parenting decisions through understanding the models.",
        "Mindful care that supports physical and cognitive growth.",
        "A community of supportive moms with shared values and knowledge.",
      ],
      quote: "“A knowledgeable mom — a happy baby”",
    },
  },
  uz: {
    hero: {
      title: "Yosh onalar uchun axborot-ta'limiy sayt",
      subtitle: "Bola rivoji: tug'ilishdan birinchi qadamgacha",
      meta: "Nazariyalar: Freyd · Erikson · Piaje",
      year: "2025",
    },
    problem: {
      title: "Muammo",
      body: [
        "Yosh onalar bolalar rivoji haqida ilmiy asoslangan ma'lumotga muhtoj.",
        "Ommabop manbalar ko'pincha bir-biriga zid bo'lib, xavotir va ikkilanishni kuchaytiradi.",
        "Nazariya va amaliy maslahatlarni birlashtiradigan yagona platforma yetishmaydi.",
      ],
    },
    goal: {
      title: "Sayt maqsadi",
      bullets: [
        "Freyd, Erikson va Piajeni sodda va tushunarli tushuntirish.",
        "Onalarga ongli qaror qabul qilishda yordam berish.",
        "Har oy uchun amaliy tavsiyalar.",
        "Bilim orqali ota-ona xavotirini kamaytirish.",
      ],
    },
    models: {
      title: "Uchta psixologik rivojlanish modeli",
      items: [
        {
          name: "Zigmund Freyd",
          years: "1856–1939",
          focus: "Psixoseksual rivojlanish",
          summary:
            "Ong osti ehtiyojlari va zavqqa urg'u beradi. Dastlabki tajribalar shaxsni shakllantiradi.",
          stage: "Oral bosqich (0–18 oy)",
        },
        {
          name: "Erik Erikson",
          years: "1902–1994",
          focus: "Psixososial rivojlanish",
          summary:
            "Har bosqich — ishonch vs ishonchsizlik inqirozi. Iliq munosabatlar asosiy ishonchni yaratadi.",
          stage: "Asosiy ishonch (0–18 oy)",
        },
        {
          name: "Jan Piaje",
          years: "1896–1980",
          focus: "Kognitiv rivojlanish",
          summary:
            "Aql faoliyat orqali rivojlanadi. Bola — faol tadqiqotchi.",
          stage: "Sensor-motor bosqich (0–24 oy)",
        },
      ],
    },
    freud: {
      title: "Freyd: oral bosqich (0–18 oy)",
      summary: [
        "Birinchi yilning yetakchi zonasi — og'iz. So'rish, chaynash va buyumlarni og'iz orqali o'rganish orqali zavq olinadi.",
        "Og'iz ehtiyojlari qondirilmasa, fiksatsiya paydo bo'lishi va keyinroq xavotir, qaramlik yoki ortiqcha ovqatlanishga olib kelishi mumkin.",
      ],
      riskTitle: "Fiksatsiya xavfi",
      risk: [
        "Og'izga narsa solish ehtiyoji doimiy bo'lishi.",
        "Barmoq so'rish.",
        "Xavotirning ortishi.",
      ],
      practiceTitle: "Ona uchun amaliyot",
      practice: [
        "Talab bo'yicha emizish.",
        "Keraksiz holatda so'rg'ichni cheklamaslik.",
        "Emizishda tana kontaktini saqlash.",
        "6 oydan boshlab turli tekstura va ta'mlar.",
        "Yig'iga sezgir javob berish.",
        "Ko'p quchoqlab, qo'lda ko'tarib yurish.",
      ],
    },
    erikson: {
      title: "Erikson: asosiy ishonch (0–18 oy)",
      trustTitle: "Ishonch",
      trust: [
        "Barqaror va oldindan bilinarli parvarish.",
        "Ona tezda signalga javob beradi.",
        "Kontakt paytida iliqlik va mehr.",
        "Bola o'zini xavfsiz his qiladi.",
      ],
      mistrustTitle: "Ishonchsizlik",
      mistrust: [
        "Parvarish tartibining beqarorligi.",
        "Yig'ini uzoq e'tiborsiz qoldirish.",
        "Emotsional muhitning barqaror emasligi.",
        "Xavotir va ichiga yopilish.",
      ],
      takeaway:
        "Birinchi 18 oyda sezgir parvarish dunyoga asosiy ishonchni yaratadi — sog'lom shaxs poydevori.",
    },
    piaget: {
      title: "Piaje: sensor-motor bosqich (0–24 oy)",
      stages: [
        "1. Refleksiv sxemalar (0–1 oy): tug'ma reflekslar — so'rish, ushlash, yig'i.",
        "2. Birlamchi aylanish reaksiyalari (1–4 oy): yoqimli harakatlar ataylab takrorlanadi.",
        "3. Ikkilamchi aylanish reaksiyalari (4–8 oy): tashqi buyumlarga qiziqish, o'yinchoqlarni silkitish.",
        "4. Sxemalarni muvofiqlashtirish (8–12 oy): maqsadli harakatlar, buyum doimiyligi.",
        "5. Uchinchi aylanish reaksiyalari (12–18 oy): tajribalar — “agar tushirsam nima bo'ladi?”.",
        "6. Aqliy tasavvur (18–24 oy): muammolarni ongda yechish, dastlabki so'zlar.",
      ],
    },
    timeline: {
      title: "Integratsiyalashgan vaqt shkalasi (0–18 oy)",
      items: [
        {
          label: "Freyd",
          points: [
            "0–4 oy. Oral bosqich — og'iz orqali zavq, so'rish va ovqatlanish.",
            "4–18 oy. Erta oral fiksatsiya → anal bosqichga o'tish (18+ oy).",
          ],
        },
        {
          label: "Erikson",
          points: [
            "0–18 oy. 1-inqiroz: Ishonch vs Ishonchsizlik — parvarish sifatiga bog'liq.",
          ],
        },
        {
          label: "Piaje",
          points: [
            "0–1 oy. Reflekslar.",
            "1–4 oy. Birlamchi reaksiyalar.",
            "4–8 oy. Buyumlar.",
            "8–18 oy. Buyum doimiyligi.",
          ],
        },
      ],
      note: "Uch nazariya bir davrni turli tomondan tasvirlaydi: tana, jamiyat, ong.",
    },
    structure: {
      title: "Sayt tuzilmasi",
      items: [
        {
          title: "Bosh sahifa",
          body: "Yangi onalar uchun kirish, yosh bo'yicha navigatsiya, kun savoli yoki iqtibos.",
        },
        {
          title: "Rivojlanish nazariyalari",
          body: "Freyd, Erikson va Piaje bo'yicha qisqa sharh, taqqoslashlar, video va infografika.",
        },
        {
          title: "Oylar bo'yicha",
          body: "Har oy uchun kartalar, jismoniy va hissiy rivojlanish, o'yinlar.",
        },
        {
          title: "Onalar forumi",
          body: "Savol-javob, qo'llab-quvvatlash guruhlari, muvaffaqiyat hikoyalari.",
        },
        {
          title: "Testlar va chek-listlar",
          body: "Rivojlanishni baholash, o'zini tekshirish, yuklab olinadigan materiallar.",
        },
        {
          title: "Mutaxassislar",
          body: "Pediatr va psixologlar bazasi, onlayn maslahat, qo'llab-quvvatlash liniyasi.",
        },
      ],
    },
    ux: {
      title: "Dizayn va foydalanuvchi tajribasi (UX)",
      items: [
        {
          title: "Mobil moslashuv",
          body: "Bola qo'lda bo'lganda ham bir qo'l bilan qulay foydalanish.",
        },
        {
          title: "Yumshoq ranglar va katta shrift",
          body: "Pastel palitra va o'qilishi oson matn xavotirni kamaytiradi.",
        },
        {
          title: "Yosh bo'yicha qidiruv",
          body: "Filtr faqat kerakli kontentni ko'rsatadi.",
        },
        {
          title: "Sevimlilar va eslatmalar",
          body: "Maqolalarni saqlash va shaxsiy eslatmalar qoldirish.",
        },
        {
          title: "Tungi emizish rejimi",
          body: "Minimal yorqinlikdagi qorong'i mavzu.",
        },
        {
          title: "Qo'llab-quvvatlovchi ohang",
          body: "Hukm qilmaydigan matnlar: “Siz uddalayapsiz!”",
        },
      ],
    },
    results: {
      title: "Kutilayotgan natijalar",
      items: [
        "Ilmiy asoslangan ma'lumotlar orqali onalar xavotirini kamaytirish.",
        "Ota-onalik qarorlarida ishonchni oshirish.",
        "Jismoniy va kognitiv rivojlanishni qo'llab-quvvatlaydigan ongli parvarish.",
        "Qadriyatlari bir xil bo'lgan onalar hamjamiyatini shakllantirish.",
      ],
      quote: "«Bilimli ona — baxtli bola»",
    },
  },
};
