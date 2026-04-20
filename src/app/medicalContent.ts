import type { Lang } from "./i18n";

export type AgeBandId = "under3m" | "3to6m" | "6to12m" | "12to18m";
export type SymptomId =
  | "blueLips"
  | "hardBreathing"
  | "hardToWake"
  | "dehydration"
  | "fever"
  | "repeatedVomiting"
  | "earPainAfterCold"
  | "teethingPain"
  | "mildRash"
  | "skillDelayConcern";

export type TriageLevel = "idle" | "emergency" | "sameDay" | "schedule" | "observe";

type SymptomOption = {
  id: SymptomId;
  label: string;
  hint: string;
};

type ConditionCard = {
  title: string;
  summary: string;
  home: string;
  doctor: string;
};

type ConditionGroup = {
  age: string;
  intro: string;
  items: ConditionCard[];
};

type DevelopmentRow = {
  age: string;
  motor: string;
  social: string;
};

type VisitRow = {
  age: string;
  specialists: string;
  tests: string;
};

type MedicalContent = {
  navLabel: string;
  quickLinkTitle: string;
  quickLinkDesc: string;
  hero: {
    badge: string;
    title: string;
    description: string;
    disclaimer: string;
    note: string;
    profileCta: string;
    diaryCta: string;
  };
  safety: {
    title: string;
    points: string[];
  };
  personal: {
    title: string;
    subtitle: string;
    guestTitle: string;
    guestText: string;
    childMissingTitle: string;
    childMissingText: string;
    childLabel: string;
    ageLabel: string;
    recordsLabel: string;
    latestLabel: string;
    noRecords: string;
    journalTitle: string;
    journalText: string;
    journalTips: string[];
  };
  triage: {
    title: string;
    subtitle: string;
    ageLabel: string;
    symptomLabel: string;
    disclaimer: string;
    ageBands: Array<{ id: AgeBandId; label: string }>;
    symptoms: SymptomOption[];
    results: Record<
      TriageLevel,
      {
        badge: string;
        title: string;
        text: string;
        actions: string[];
      }
    >;
  };
  emergency: {
    title: string;
    subtitle: string;
    items: string[];
  };
  development: {
    title: string;
    subtitle: string;
    rows: DevelopmentRow[];
  };
  conditions: {
    title: string;
    subtitle: string;
    groups: ConditionGroup[];
  };
  visits: {
    title: string;
    subtitle: string;
    rows: VisitRow[];
  };
  sources: {
    title: string;
    subtitle: string;
    items: Array<{ label: string; url: string }>;
  };
};

const sources = [
  { label: "WHO Child Growth Standards", url: "https://www.who.int/tools/child-growth-standards" },
  { label: "CDC Developmental Milestones", url: "https://www.cdc.gov/milestones" },
  { label: "AAP Infant Fever Guidance", url: "https://www.aap.org/en/patient-care/infant-fever/" },
  { label: "NHS Dehydration Signs", url: "https://www.nhs.uk/conditions/dehydration/" },
  {
    label: "AAP Bright Futures Schedule",
    url: "https://www.aap.org/en/practice-management/bright-futures/bright-futures-materials-and-tools/bright-futures-guidelines-and-pocket-guide/"
  }
] as const;

const medicalContent: Record<Lang, MedicalContent> = {
  ru: {
    navLabel: "Мед",
    quickLinkTitle: "Медицинский раздел",
    quickLinkDesc: "Красные флаги, безопасная маршрутизация и план наблюдения",
    hero: {
      badge: "Безопасный медицинский модуль",
      title: "Когда наблюдать дома, а когда обращаться к врачу",
      description:
        "Раздел помогает замечать тревожные признаки, понимать возрастные риски и использовать дневник роста осознанно. Он не ставит диагноз и не заменяет очный осмотр.",
      disclaimer:
        "Любое решение о лечении, лекарствах, анализах и срочности осмотра должен подтверждать врач. При сомнениях выбирайте более безопасный вариант и обращайтесь за помощью раньше.",
      note:
        "Симптомный помощник ниже работает только в браузере: выбранные признаки не отправляются на сервер и не записываются в базу.",
      profileCta: "Открыть профиль ребенка",
      diaryCta: "Перейти к дневнику роста"
    },
    safety: {
      title: "Как мы сделали раздел безопаснее",
      points: [
        "Раздел не пытается диагностировать болезнь и не выдает назначения.",
        "Подсказки строятся по консервативному принципу: лучше лишний раз показать ребенка врачу, чем пропустить опасный признак.",
        "Ответы в блоке оценки симптомов остаются только на устройстве и не сохраняются в базе."
      ]
    },
    personal: {
      title: "Персональная сводка по ребенку",
      subtitle: "Если у вас выбран активный ребенок, раздел подстроится под его возраст и записи роста.",
      guestTitle: "Персонализация появится после входа",
      guestText:
        "После входа сайт сможет показать возраст активного ребенка, последнюю запись роста и подсказки, на что обращать внимание именно сейчас.",
      childMissingTitle: "Добавьте ребенка в кабинете",
      childMissingText:
        "Медицинский раздел уже доступен, но персональные подсказки включаются только после выбора активного профиля ребенка.",
      childLabel: "Активный ребенок",
      ageLabel: "Возраст",
      recordsLabel: "Записей роста",
      latestLabel: "Последняя запись",
      noRecords: "Пока нет измерений",
      journalTitle: "Как использовать дневник роста безопасно",
      journalText:
        "Смотрите не только на одно число, а на последовательность записей: рост, вес, температуру, кормления, стул и симптомы. Для детей до 24 месяцев длину тела обычно измеряют лежа, а любые резкие изменения важно перепроверять у специалиста.",
      journalTips: [
        "Если ребенок ест хуже обычного и мочится реже, не ждите новой записи в дневнике, а связывайтесь с врачом раньше.",
        "Высокая температура, выраженная вялость, синюшность и обезвоживание важнее любых графиков роста.",
        "Дневник помогает подготовиться к визиту: покажите врачу даты, вес, рост и ваши заметки о симптомах."
      ]
    },
    triage: {
      title: "Быстрая оценка ситуации",
      subtitle:
        "Выберите возраст и тревожные признаки. Блок подскажет безопасный уровень срочности, но не заменит осмотр врача.",
      ageLabel: "Возраст ребенка",
      symptomLabel: "Что вы замечаете сейчас",
      disclaimer:
        "Если ребенок выглядит заметно хуже, чем обычно, или вы просто чувствуете, что ситуация нехорошая, обращайтесь за медицинской помощью даже если подсказка ниже кажется спокойной.",
      ageBands: [
        { id: "under3m", label: "0-2 месяца" },
        { id: "3to6m", label: "3-6 месяцев" },
        { id: "6to12m", label: "6-12 месяцев" },
        { id: "12to18m", label: "12-18 месяцев" }
      ],
      symptoms: [
        { id: "blueLips", label: "Губы или лицо стали синеватыми", hint: "Это может говорить о нехватке кислорода." },
        { id: "hardBreathing", label: "Ребенку тяжело дышать или слышно шумное дыхание", hint: "Особенно важно, если втягивается грудная клетка или дыхание очень частое." },
        { id: "hardToWake", label: "Ребенка трудно разбудить, он слишком вялый или почти не реагирует", hint: "Это экстренный признак независимо от причины." },
        { id: "dehydration", label: "Почти нет мочи, сухой рот, запавший родничок или нет слез", hint: "Так могут выглядеть выраженное обезвоживание или тяжелое снижение питья." },
        { id: "fever", label: "Температура 38°C или выше", hint: "Для детей первых месяцев жизни это особенно важно." },
        { id: "repeatedVomiting", label: "Рвота повторяется или ребенок не удерживает жидкость", hint: "Так растет риск обезвоживания." },
        { id: "earPainAfterCold", label: "После насморка ребенок плачет при сосании, трогает ухо или резко беспокоится", hint: "Так может проявляться отит." },
        { id: "teethingPain", label: "Сильнее всего беспокоят слюнотечение и зуд десен", hint: "Прорезывание зубов само по себе не должно давать тяжелое состояние." },
        { id: "mildRash", label: "Есть сыпь или раздражение кожи, но дыхание и поведение без резких изменений", hint: "Наблюдайте, не появляется ли температура, отек или резкое ухудшение." },
        { id: "skillDelayConcern", label: "Беспокоит, что ребенок не осваивает важный навык для своего возраста", hint: "Такую тревогу лучше обсудить с педиатром или неврологом планово, но не откладывая слишком надолго." }
      ],
      results: {
        idle: {
          badge: "Шаг 1",
          title: "Выберите возраст и признаки",
          text:
            "После выбора симптомов вы увидите безопасную подсказку по срочности. Если уже сейчас чувствуете, что ребенку плохо, не ждите расчета и обращайтесь за помощью сразу.",
          actions: [
            "Проверьте дыхание, температуру и поведение ребенка.",
            "Ориентируйтесь не только на цифры, но и на общее состояние."
          ]
        },
        emergency: {
          badge: "Срочно",
          title: "Нужна немедленная медицинская помощь",
          text:
            "Такие признаки относятся к экстренным. Если ребенку тяжело дышать, он синеет, почти не реагирует, выглядит обезвоженным или это младенец первых месяцев жизни с температурой, обращайтесь за неотложной помощью немедленно.",
          actions: [
            "Вызывайте скорую помощь или срочно езжайте в отделение неотложной помощи.",
            "Не ждите, что состояние пройдет само.",
            "Подготовьте дату рождения ребенка, температуру и краткое описание симптомов."
          ]
        },
        sameDay: {
          badge: "Сегодня",
          title: "Свяжитесь с врачом сегодня",
          text:
            "Симптомы не всегда экстренные, но требуют оценки специалиста в тот же день. Это особенно важно при температуре, повторной рвоте, отказе от питья или подозрении на ушную боль после инфекции.",
          actions: [
            "Позвоните педиатру сегодня или обратитесь в неотложный кабинет.",
            "Следите за мочеиспусканием, питьем и уровнем активности до осмотра.",
            "Если появятся проблемы с дыханием или сильная вялость, переходите к экстренному сценарию."
          ]
        },
        schedule: {
          badge: "Планово",
          title: "Запишитесь к врачу в ближайшее время",
          text:
            "Если тревога связана в основном с навыками и развитием, стоит обсудить это с педиатром или профильным специалистом на плановом, но не слишком далеком визите. Чем раньше оценить стойкую задержку, тем легче помочь ребенку.",
          actions: [
            "Запишите конкретные наблюдения: что ребенок делает и чего пока не делает.",
            "Возьмите на прием записи роста и заметки из дневника."
          ]
        },
        observe: {
          badge: "Наблюдение",
          title: "Можно наблюдать дома, если общее состояние хорошее",
          text:
            "Если сейчас похоже только на легкое раздражение кожи или дискомфорт десен, ребенок нормально дышит, пьет и реагирует, обычно допустимо короткое домашнее наблюдение. Но при ухудшении состояния нужен врач.",
          actions: [
            "Продолжайте обычное питье и кормление.",
            "Запишите симптомы в дневник роста или заметок, чтобы не потерять динамику.",
            "Обратитесь к врачу раньше, если появятся температура, сонливость, проблемы с дыханием или отказ от еды."
          ]
        }
      }
    },
    emergency: {
      title: "Красные флаги, которые нельзя ждать",
      subtitle: "Эти признаки требуют немедленной оценки независимо от возраста ребенка.",
      items: [
        "Синюшность губ или лица.",
        "Тяжелое, шумное или очень частое дыхание, втяжение грудной клетки.",
        "Ребенка трудно разбудить, он необычно вялый или перестает реагировать как обычно.",
        "Температура у младенца первых 2-3 месяцев жизни.",
        "Признаки обезвоживания: очень мало мочи, сухие слизистые, запавший родничок, отсутствие слез."
      ]
    },
    development: {
      title: "Возрастные красные флаги развития",
      subtitle:
        "Если какой-то важный навык заметно отсутствует, это не диагноз, но хороший повод обсудить развитие с врачом.",
      rows: [
        { age: "2 месяца", motor: "Плохо удерживает голову на животе.", social: "Не реагирует на громкий звук и не следит взглядом за предметом." },
        { age: "4 месяца", motor: "Голова сильно запрокидывается при подтягивании за руки.", social: "Не улыбается людям и почти не издает звуков." },
        { age: "6 месяцев", motor: "Не переворачивается ни в одну сторону или тело кажется слишком напряженным/слабым.", social: "Не смеется и не тянется к близкому взрослому." },
        { age: "9 месяцев", motor: "Не сидит даже с поддержкой и не опирается на ноги.", social: "Не откликается на имя и не лепечет." },
        { age: "12 месяцев", motor: "Не ползает и не может стоять с поддержкой.", social: "Не показывает на предметы и не машет на прощание." },
        { age: "18 месяцев", motor: "Не ходит самостоятельно.", social: "Не говорит хотя бы несколько понятных слов и не понимает назначение простых бытовых предметов." }
      ]
    },
    conditions: {
      title: "Частые состояния по возрасту",
      subtitle:
        "Карточки ниже помогают понять, что бывает часто в определенный период и когда спокойное наблюдение уже не подходит.",
      groups: [
        {
          age: "0-3 месяца",
          intro: "Период адаптации, становления кормления и наблюдения за кожей, пупком и пищеварением.",
          items: [
            { title: "Колики и газообразование", summary: "Часто усиливаются примерно к 6 неделе: ребенок резко кричит, поджимает ножки, выглядит напряженным.", home: "Проверить технику кормления, уменьшить заглатывание воздуха, попробовать теплую пеленку и мягкий массаж живота.", doctor: "Если есть температура, рвота, кровь в стуле, отказ от еды или ребенок резко выглядит хуже." },
            { title: "Младенческая желтуха", summary: "Желтизна кожи и склер может быть физиологичной в первые дни, но нуждается в наблюдении.", home: "Следить за кормлением, мочеиспусканием и тем, не усиливается ли вялость.", doctor: "Если желтуха нарастает, ребенок сонливый, плохо сосет или кожа стала очень ярко-желтой." },
            { title: "Проблемы с пупочной ранкой", summary: "Покраснение, неприятный запах, выраженный отек или отделяемое могут быть тревожными признаками.", home: "Поддерживать сухость и аккуратную гигиену без агрессивной обработки.", doctor: "Если пупок краснеет, пахнет неприятно или становится болезненным." }
          ]
        },
        {
          age: "4-8 месяцев",
          intro: "Период активного контакта с миром, первых зубов и частых последствий простуды.",
          items: [
            { title: "Прорезывание зубов", summary: "Обычно проявляется зудом десен, желанием грызть предметы и слюнотечением.", home: "Дать безопасный прорезыватель, охлажденную игрушку и больше спокойного контакта.", doctor: "Если на фоне боли появилась высокая температура, сильная диарея, выраженная вялость или отказ от питья." },
            { title: "Средний отит после насморка", summary: "Ребенок может плакать при сосании, тереть ухо и хуже спать после простуды.", home: "Следить за температурой и общим состоянием до связи с врачом.", doctor: "Нужен осмотр в тот же день при боли, температуре или заметном ухудшении состояния." },
            { title: "Сухая кожа и атопический дерматит", summary: "Щеки и сгибы могут краснеть, шелушиться и чесаться.", home: "Бережный уход, увлажнение кожи и минимизация раздражающих факторов.", doctor: "Если сыпь мокнет, присоединяется температура, гной или ребенок не может спать из-за сильного зуда." }
          ]
        },
        {
          age: "9-18 месяцев",
          intro: "Период активной мобильности, инфекций и первых бытовых травм.",
          items: [
            { title: "Розеола", summary: "Часто начинается с нескольких дней высокой температуры, а затем появляется розовая сыпь.", home: "Контролировать температуру, питье и активность ребенка.", doctor: "Если сыпь сопровождается затрудненным дыханием, сильной сонливостью или температура плохо переносится." },
            { title: "Риск дефицита железа", summary: "После года риск растет при скудном рационе и большом количестве коровьего молока.", home: "Следить за рационом и обсуждать питание на плановых осмотрах.", doctor: "Если заметны выраженная бледность, вялость, плохой аппетит или задержка набора веса." },
            { title: "Падения и бытовой травматизм", summary: "Когда ребенок ползает и ходит, число ушибов и опасных ситуаций резко увеличивается.", home: "Проверить дом на уровне пола, закрепить мебель и убрать мелкие опасные предметы.", doctor: "Срочно обращаться, если после падения появилась рвота, потеря сознания, необычная сонливость или судороги." }
          ]
        }
      ]
    },
    visits: {
      title: "Плановые осмотры и контрольные точки",
      subtitle:
        "Точный календарь зависит от страны и врача, но эти возрастные точки часто используются как ориентиры в первый год и после него.",
      rows: [
        { age: "1 месяц", specialists: "Педиатр, невролог, хирург, офтальмолог", tests: "По назначению врача: УЗИ, аудиологический скрининг, оценка набора веса и кормления." },
        { age: "3 месяца", specialists: "Педиатр, при необходимости ортопед или другие специалисты", tests: "Контроль роста, веса, общего состояния, обсуждение режима и вакцинации." },
        { age: "12 месяцев", specialists: "Педиатр и специалисты по национальному графику наблюдения", tests: "Плановые анализы и скрининги по назначению врача, обсуждение питания и навыков." }
      ]
    },
    sources: {
      title: "На чем основан раздел",
      subtitle:
        "Мы опирались на официальные рекомендации по росту, развитию и ранним тревожным признакам, а не на случайные советы из интернета.",
      items: [...sources]
    }
  },
  en: {
    navLabel: "Medical",
    quickLinkTitle: "Medical section",
    quickLinkDesc: "Red flags, safe triage, and follow-up guidance",
    hero: {
      badge: "Safe medical module",
      title: "When home observation is enough and when a doctor is needed",
      description:
        "This section helps parents notice urgent warning signs, understand age-related risks, and use growth notes more thoughtfully. It does not diagnose illness and does not replace an in-person assessment.",
      disclaimer:
        "A clinician should confirm any decision about treatment, medicines, tests, or how urgently a child needs to be seen. When in doubt, choose the safer option and seek help earlier.",
      note:
        "The symptom helper below runs only in your browser: selected symptoms are not sent to the server and are not stored in the database.",
      profileCta: "Open child profile",
      diaryCta: "Open growth diary"
    },
    safety: {
      title: "How this section was made safer",
      points: [
        "It does not try to diagnose a disease or prescribe treatment.",
        "The logic is intentionally conservative: it is better to show a child to a clinician early than miss a dangerous sign.",
        "Symptom helper answers stay on the device and are not saved in the database."
      ]
    },
    personal: {
      title: "Personal child summary",
      subtitle: "If an active child is selected, the page adapts to age and growth entries.",
      guestTitle: "Personalization appears after sign-in",
      guestText: "After sign-in, the page can show the active child's age, the latest growth entry, and age-relevant reminders.",
      childMissingTitle: "Add a child in the dashboard",
      childMissingText: "The medical section is already available, but personal cues appear only after you choose an active child profile.",
      childLabel: "Active child",
      ageLabel: "Age",
      recordsLabel: "Growth records",
      latestLabel: "Latest entry",
      noRecords: "No measurements yet",
      journalTitle: "How to use the growth diary safely",
      journalText: "Do not focus on a single number alone. Watch the pattern across weight, height, temperature, feedings, stool, and symptom notes. For children under 24 months, body length is usually measured lying down, and any sudden change should be checked with a clinician.",
      journalTips: [
        "If feeding is getting worse or wet diapers are becoming less frequent, contact a clinician before waiting for another diary entry.",
        "High fever, unusual sleepiness, blue lips, or dehydration matter more than any chart.",
        "The diary helps you prepare for a visit: bring dates, weight, height, and your symptom notes."
      ]
    },
    triage: {
      title: "Quick safety check",
      subtitle: "Choose the age and warning signs you see. The block gives a conservative urgency cue, but it does not replace a medical exam.",
      ageLabel: "Child age",
      symptomLabel: "What you notice right now",
      disclaimer: "If your child clearly looks much worse than usual, or your instinct says something is wrong, seek medical help even if the suggestion below sounds calm.",
      ageBands: [
        { id: "under3m", label: "0-2 months" },
        { id: "3to6m", label: "3-6 months" },
        { id: "6to12m", label: "6-12 months" },
        { id: "12to18m", label: "12-18 months" }
      ],
      symptoms: [
        { id: "blueLips", label: "Blue lips or bluish face", hint: "This can be a sign of low oxygen." },
        { id: "hardBreathing", label: "Breathing is difficult or noisy", hint: "Especially important if the chest pulls in or breathing is very fast." },
        { id: "hardToWake", label: "Hard to wake, very floppy, or barely reacting", hint: "This is an emergency sign regardless of the cause." },
        { id: "dehydration", label: "Very little urine, dry mouth, sunken fontanelle, or no tears", hint: "This may suggest significant dehydration or poor intake." },
        { id: "fever", label: "Temperature is 38°C / 100.4°F or higher", hint: "This matters even more in the first months of life." },
        { id: "repeatedVomiting", label: "Vomiting keeps happening or fluids do not stay down", hint: "This raises the risk of dehydration." },
        { id: "earPainAfterCold", label: "After a cold, the child cries while feeding, touches the ear, or becomes very upset", hint: "This can fit an ear infection." },
        { id: "teethingPain", label: "Drooling and sore gums seem to be the main problem", hint: "Teething alone should not cause a severe overall illness." },
        { id: "mildRash", label: "There is a rash or irritated skin, but breathing and behavior are not sharply worse", hint: "Watch for fever, swelling, or rapid worsening." },
        { id: "skillDelayConcern", label: "You are worried an important skill is missing for the child's age", hint: "A clinician should review persistent developmental concerns soon, even if it is not an emergency." }
      ],
      results: {
        idle: { badge: "Step 1", title: "Choose age and symptoms", text: "After you select symptoms, you will see a safer urgency suggestion. If your child already looks very unwell, do not wait for the helper and seek care now.", actions: ["Check breathing, temperature, and behavior.", "Use the child's overall condition, not just one number."] },
        emergency: { badge: "Urgent now", title: "Immediate medical help is needed", text: "These signs are emergency-level. If breathing is hard, the child turns blue, is difficult to wake, looks dehydrated, or is a very young infant with fever, seek emergency care right away.", actions: ["Call emergency services or go to urgent/emergency care now.", "Do not wait to see whether it passes on its own.", "Have the child's birth date, temperature, and key symptoms ready."] },
        sameDay: { badge: "Today", title: "Contact a clinician today", text: "These symptoms are not always an emergency, but they do need same-day medical review. This is especially true for fever, repeated vomiting, poor intake, or possible ear pain after a cold.", actions: ["Call your pediatrician today or use urgent care.", "Watch urine output, drinking, and alertness until the child is seen.", "If breathing worsens or the child becomes very sleepy, move to emergency care."] },
        schedule: { badge: "Soon", title: "Book a visit in the near future", text: "If the concern is mainly about developmental skills, it is worth discussing it with a pediatrician or specialist at a timely planned visit.", actions: ["Write down what the child does and does not do yet.", "Bring growth notes and symptom observations to the visit."] },
        observe: { badge: "Observe", title: "Home observation may be reasonable if the child otherwise looks well", text: "If this seems limited to mild skin irritation or gum discomfort and the child is breathing comfortably, drinking, and reacting normally, short home observation is often reasonable. If the child worsens, get medical help.", actions: ["Keep usual fluids and feeding.", "Write symptoms in the diary so the pattern is easy to track.", "Seek care earlier if fever, sleepiness, breathing issues, or food refusal appear."] }
      }
    },
    emergency: { title: "Red flags that should not wait", subtitle: "These signs need immediate assessment regardless of age.", items: ["Blue lips or bluish face.", "Hard, noisy, or very fast breathing, chest pulling in.", "Hard to wake or reacting much less than usual.", "Fever in a very young infant during the first 2-3 months.", "Dehydration signs: very little urine, dry mouth, sunken fontanelle, no tears."] },
    development: {
      title: "Age-based developmental red flags",
      subtitle: "A missing key skill is not a diagnosis, but it is a good reason to review development with a clinician.",
      rows: [
        { age: "2 months", motor: "Does not hold the head up on the tummy.", social: "Does not react to loud sounds and does not follow objects with the eyes." },
        { age: "4 months", motor: "Head strongly falls back when pulled to sit.", social: "Does not smile at people and makes very few sounds." },
        { age: "6 months", motor: "Does not roll either way or the body feels too stiff/too floppy.", social: "Does not laugh and does not reach for close caregivers." },
        { age: "9 months", motor: "Does not sit even with support and does not bear weight on legs.", social: "Does not respond to name and does not babble." },
        { age: "12 months", motor: "Does not crawl and cannot stand with support.", social: "Does not point and does not wave goodbye." },
        { age: "18 months", motor: "Does not walk independently.", social: "Does not say at least a few meaningful words and does not understand simple object use." }
      ]
    },
    conditions: {
      title: "Common age-related issues",
      subtitle: "These cards summarize what often appears in each period and when calm observation is no longer enough.",
      groups: [
        { age: "0-3 months", intro: "A period of adaptation, feeding setup, and close attention to skin, umbilicus, and digestion.", items: [
          { title: "Colic and gas", summary: "Often peaks around 6 weeks: sudden crying, legs pulled up, tense belly.", home: "Review feeding technique, reduce swallowed air, use warmth and gentle tummy massage.", doctor: "Seek review if there is fever, vomiting, blood in stool, poor feeding, or clear worsening." },
          { title: "Newborn jaundice", summary: "Yellow skin and eyes can be common early on, but it still needs observation.", home: "Watch feeding, urine output, and whether the baby is becoming sleepier.", doctor: "Seek review if jaundice is deepening, feeding is poor, or the baby becomes very sleepy." },
          { title: "Umbilical concerns", summary: "Redness, bad smell, swelling, or discharge around the cord area can be concerning.", home: "Keep the area clean and dry without harsh handling.", doctor: "Seek care if the area becomes red, swollen, painful, or foul-smelling." }
        ] },
        { age: "4-8 months", intro: "A period of stronger interaction with the world, early teething, and many after-cold problems.", items: [
          { title: "Teething", summary: "Often causes gum irritation, drooling, and wanting to chew objects.", home: "Offer a safe teether, a cool object, and extra comfort.", doctor: "High fever, marked lethargy, severe diarrhea, or poor drinking need a separate medical review." },
          { title: "Ear infection after a cold", summary: "The child may cry while feeding, rub the ear, and sleep worse after a runny nose.", home: "Track temperature and overall behavior while arranging review.", doctor: "Same-day review is best if there is ear pain, fever, or a clear decline in condition." },
          { title: "Dry skin and eczema", summary: "Cheeks and skin folds can become red, dry, itchy, or flaky.", home: "Use gentle skin care and keep the skin moisturized.", doctor: "Seek review if the rash becomes weepy, infected, feverish, or severely itchy." }
        ] },
        { age: "9-18 months", intro: "A period of mobility, infections, and first home injuries.", items: [
          { title: "Roseola", summary: "Often starts with several days of high fever followed by a pink rash.", home: "Watch temperature, fluids, and activity.", doctor: "Seek urgent care if there is breathing difficulty, marked sleepiness, or poor tolerance of the fever." },
          { title: "Low iron risk", summary: "Risk rises after the first year when the diet is limited or milk intake is high.", home: "Discuss iron-rich foods and diet quality at routine visits.", doctor: "Seek review for marked pallor, lethargy, poor appetite, or poor growth." },
          { title: "Falls and home injuries", summary: "As crawling and walking begin, bruises and unsafe situations become much more common.", home: "Childproof the home, secure furniture, and remove small hazards.", doctor: "Seek urgent help after a fall if there is vomiting, loss of consciousness, unusual sleepiness, or seizures." }
        ] }
      ]
    },
    visits: {
      title: "Routine visits and checkpoints",
      subtitle: "The exact schedule depends on country and clinician, but these time points are commonly used as first-year anchors.",
      rows: [
        { age: "1 month", specialists: "Pediatrician, neurologic and surgical checks, eye review as locally recommended", tests: "As advised: growth review, feeding review, hearing and ultrasound screening depending on local protocol." },
        { age: "3 months", specialists: "Pediatrician and additional specialists when needed", tests: "Growth, feeding, general health, and vaccine discussion." },
        { age: "12 months", specialists: "Pediatrician and specialists according to the national schedule", tests: "Planned screening tests and developmental review as recommended by the clinician." }
      ]
    },
    sources: { title: "What this section is based on", subtitle: "We relied on official guidance for growth, development, and early warning signs rather than random advice online.", items: [...sources] }
  },
  uz: {
    navLabel: "Tibbiy",
    quickLinkTitle: "Tibbiy bo'lim",
    quickLinkDesc: "Xavfli belgilar, xavfsiz yo'naltirish va kuzatuv rejasi",
    hero: {
      badge: "Xavfsiz tibbiy modul",
      title: "Qachon uyda kuzatish mumkin va qachon shifokor kerak",
      description: "Bu bo'lim ota-onaga xavfli belgilarni payqashga, yoshga mos xavflarni tushunishga va o'sish kundaligidan ongli foydalanishga yordam beradi. U tashxis qo'ymaydi va shifokor ko'rigini almashtirmaydi.",
      disclaimer: "Davolash, dori, tahlil va qanchalik tez ko'rik kerakligi haqidagi yakuniy qarorni shifokor tasdiqlashi kerak. Ikkiyoqlama holatda xavfsizroq yo'lni tanlang va erta murojaat qiling.",
      note: "Quyidagi simptom yordamchisi faqat brauzerda ishlaydi: tanlangan belgilar serverga yuborilmaydi va bazaga saqlanmaydi.",
      profileCta: "Bola profilini ochish",
      diaryCta: "O'sish kundaligiga o'tish"
    },
    safety: { title: "Bo'lim qanday xavfsizroq qilindi", points: ["U kasallikka tashxis qo'ymaydi va davolash buyurmaydi.", "Mantiq ataylab ehtiyotkor: xavfli belgini o'tkazib yuborgandan ko'ra, bolani erta shifokorga ko'rsatish afzal.", "Simptom yordamchisi javoblari qurilmada qoladi va bazaga yozilmaydi."] },
    personal: {
      title: "Bola bo'yicha shaxsiy ko'rinish",
      subtitle: "Agar faol bola tanlangan bo'lsa, sahifa yosh va o'sish yozuvlariga moslashadi.",
      guestTitle: "Shaxsiylashtirish kirgandan keyin paydo bo'ladi",
      guestText: "Kirgandan keyin sahifa faol bolaning yoshini, oxirgi o'sish yozuvini va ayni davr uchun eslatmalarni ko'rsatadi.",
      childMissingTitle: "Kabinetda bola qo'shing",
      childMissingText: "Tibbiy bo'lim ochiq, lekin shaxsiy ko'rsatmalar faqat faol bola profili tanlangandan keyin ishlaydi.",
      childLabel: "Faol bola",
      ageLabel: "Yosh",
      recordsLabel: "O'sish yozuvlari",
      latestLabel: "Oxirgi yozuv",
      noRecords: "Hali o'lchov yo'q",
      journalTitle: "O'sish kundaligidan xavfsiz foydalanish",
      journalText: "Faqat bitta songa qaramang. Vazn, bo'y, harorat, emizishlar, najas va simptomlar ketma-ketligini kuzating. 24 oygacha bo'lgan bolalarda tana uzunligi odatda yotgan holatda o'lchanadi, keskin o'zgarishlar esa shifokor bilan tekshirilishi kerak.",
      journalTips: ["Agar ovqatlanish yomonlashsa yoki siydik kamayib qolsa, yangi yozuvni kutmay, shifokorga murojaat qiling.", "Yuqori isitma, g'ayrioddiy uyquchanlik, lablarning ko'karishi yoki suvsizlanish har qanday grafikdan muhimroq.", "Kundalik qabulga tayyorlanishga yordam beradi: sanalar, vazn, bo'y va simptom qaydlarini ko'rsating."]
    },
    triage: {
      title: "Tezkor xavfsizlik tekshiruvi",
      subtitle: "Yoshni va siz ko'rayotgan belgilarni tanlang. Blok xavfsizroq shoshilinchlik darajasini ko'rsatadi, lekin shifokor ko'rigini almashtirmaydi.",
      ageLabel: "Bolaning yoshi",
      symptomLabel: "Hozir nimani ko'ryapsiz",
      disclaimer: "Agar bola odatdagidan ancha yomon ko'rinsa yoki ichki sezgingiz vaziyat yaxshi emas desa, pastdagi maslahat tinch bo'lsa ham tibbiy yordamga murojaat qiling.",
      ageBands: [{ id: "under3m", label: "0-2 oy" }, { id: "3to6m", label: "3-6 oy" }, { id: "6to12m", label: "6-12 oy" }, { id: "12to18m", label: "12-18 oy" }],
      symptoms: [
        { id: "blueLips", label: "Lablar yoki yuz ko'kimtir bo'lib qoldi", hint: "Bu kislorod yetishmovchiligini ko'rsatishi mumkin." },
        { id: "hardBreathing", label: "Nafas olish qiyin yoki shovqinli", hint: "Ayniqsa ko'krak ichi tortilsa yoki nafas juda tez bo'lsa." },
        { id: "hardToWake", label: "Bolani uyg'otish qiyin, juda bo'shashgan yoki deyarli javob bermaydi", hint: "Bu sababidan qat'i nazar shoshilinch belgi." },
        { id: "dehydration", label: "Siydik juda kam, og'iz quruq, buloqcha ichiga tushgan yoki ko'z yoshi yo'q", hint: "Bu kuchli suvsizlanish yoki kam ichishni ko'rsatishi mumkin." },
        { id: "fever", label: "Harorat 38°C yoki undan yuqori", hint: "Hayotning ilk oylarida bu ayniqsa muhim." },
        { id: "repeatedVomiting", label: "Qusish takrorlanmoqda yoki suyuqlik turmayapti", hint: "Bu suvsizlanish xavfini oshiradi." },
        { id: "earPainAfterCold", label: "Shamollashdan keyin emganda yig'laydi, qulog'iga tegadi yoki juda bezovta", hint: "Bu otitga mos kelishi mumkin." },
        { id: "teethingPain", label: "Asosiy muammo so'lak ko'payishi va milk og'rig'iga o'xshaydi", hint: "Tish chiqishi o'zi og'ir umumiy holat bermasligi kerak." },
        { id: "mildRash", label: "Toshma yoki teri bezovtaligi bor, lekin nafas va xulq keskin yomonlashmagan", hint: "Isitma, shish yoki tez yomonlashishni kuzating." },
        { id: "skillDelayConcern", label: "Yoshiga mos muhim ko'nikma yo'qligidan xavotirdasiz", hint: "Doimiy rivojlanish xavotirlari shoshilinch bo'lmasa ham tez orada shifokor bilan ko'rilishi kerak." }
      ],
      results: {
        idle: { badge: "1-qadam", title: "Yosh va belgilarni tanlang", text: "Belgilarni tanlagandan keyin xavfsizroq shoshilinchlik bo'yicha ko'rsatma chiqadi. Agar bola hozirning o'zida yomon ko'rinsa, yordamchini kutmang va darhol murojaat qiling.", actions: ["Nafas, harorat va xulqni tekshiring.", "Faqat bitta raqamga emas, umumiy holatga qarang."] },
        emergency: { badge: "Shoshilinch", title: "Darhol tibbiy yordam kerak", text: "Bu belgilar favqulodda hisoblanadi. Nafas olish qiyin bo'lsa, bola ko'karib qolsa, uyg'otish qiyin bo'lsa, suvsiz ko'rinsa yoki juda kichik chaqaloqda isitma bo'lsa, zudlik bilan yordamga murojaat qiling.", actions: ["Tez yordam chaqiring yoki zudlik bilan shoshilinch yordamga boring.", "O'zi o'tib ketishini kutmang.", "Bolaning tug'ilgan sanasi, harorati va asosiy belgilarini tayyor tuting."] },
        sameDay: { badge: "Bugun", title: "Bugun shifokor bilan bog'laning", text: "Bu belgilar har doim favqulodda bo'lmaydi, lekin o'sha kunning o'zida shifokor ko'rigini talab qiladi.", actions: ["Bugun pediatrga qo'ng'iroq qiling yoki shoshilinch kabinetga boring.", "Ko'rik bo'lguncha siydik, ichish va hushyorlikni kuzating.", "Nafas yomonlashsa yoki bola juda uyquchan bo'lib qolsa, favqulodda yordamga o'ting."] },
        schedule: { badge: "Yaqinda", title: "Yaqin vaqtda qabulga yoziling", text: "Agar xavotir asosan rivojlanish ko'nikmalariga taalluqli bo'lsa, pediatr yoki mutaxassis bilan yaqin rejalashtirilgan qabulda muhokama qilish kerak.", actions: ["Bola nimalarni qilyapti va nimalarni hali qilmayotganini yozib boring.", "Qabulga o'sish yozuvlari va simptom qaydlarini olib boring."] },
        observe: { badge: "Kuzatish", title: "Umumiy holat yaxshi bo'lsa uyda qisqa kuzatish mumkin", text: "Agar holat faqat engil teri bezovtaligi yoki milk noqulayligiga o'xshasa, bola bemalol nafas olsa, ichsa va odatdagidek reaksiya qilsa, qisqa uy kuzatuvi ko'pincha mumkin.", actions: ["Oddiy ichish va ovqatlanishni davom ettiring.", "Belgilarni kundalikka yozib boring, shunda dinamikani ko'rish oson bo'ladi.", "Isitma, uyquchanlik, nafas muammosi yoki ovqatdan bosh tortish paydo bo'lsa, erta murojaat qiling."] }
      }
    },
    emergency: { title: "Kutib bo'lmaydigan xavfli belgilar", subtitle: "Bu belgilar yoshidan qat'i nazar darhol baholanishi kerak.", items: ["Lablar yoki yuzning ko'karishi.", "Qiyin, shovqinli yoki juda tez nafas olish, ko'krakning ichiga tortilishi.", "Bolani uyg'otish qiyin yoki odatdagidan ancha sust bo'lishi.", "Hayotning ilk 2-3 oyidagi chaqaloqda isitma.", "Suvsizlanish: siydik juda kam, og'iz quruq, buloqcha ichiga tushgan, ko'z yoshi yo'q."] },
    development: { title: "Yoshga oid rivojlanish xavotirlari", subtitle: "Muhim ko'nikma yo'qligi tashxis emas, lekin shifokor bilan rivojlanishni muhokama qilish uchun yaxshi sabab.", rows: [
      { age: "2 oy", motor: "Qorni bilan yotganda boshini ushlay olmaydi.", social: "Qattiq tovushga javob bermaydi va ko'zi bilan predmetni kuzatmaydi." },
      { age: "4 oy", motor: "O'tirishga tortilganda boshi orqaga qattiq ketadi.", social: "Odamlarga tabassum qilmaydi va juda kam tovush chiqaradi." },
      { age: "6 oy", motor: "Hech tomonga aylanmaydi yoki tana juda qattiq/juda bo'sh tuyuladi.", social: "Kulmaydi va yaqin parvarish qiluvchiga intilmaydi." },
      { age: "9 oy", motor: "Hatto tayanch bilan ham o'tirmaydi va oyoqlariga tayanmaydi.", social: "Ismiga javob bermaydi va chug'urlamaydi." },
      { age: "12 oy", motor: "Emaklamaydi va tayanch bilan tik tura olmaydi.", social: "Predmetga ishora qilmaydi va xayrlashib qo'l silkitmaydi." },
      { age: "18 oy", motor: "Mustaqil yurmaydi.", social: "Kamida bir necha ma'noli so'z aytmaydi va oddiy buyumlardan qanday foydalanishni tushunmaydi." }
    ] },
    conditions: { title: "Yoshga xos tez-tez uchraydigan holatlar", subtitle: "Kartalar qaysi davrda nimalar ko'p uchrashini va qachon xotirjam kuzatish yetarli emasligini ko'rsatadi.", groups: [
      { age: "0-3 oy", intro: "Moslashuv, emizishni yo'lga qo'yish, teri, kindik va hazmni diqqat bilan kuzatish davri.", items: [
        { title: "Kolika va gaz", summary: "Ko'pincha 6-haftalarda kuchayadi: to'satdan yig'lash, oyoqlarini qorniga tortish, qorin tarangligi.", home: "Emizish texnikasini ko'rib chiqish, havo yutishni kamaytirish, iliqlik va engil qorin massaji.", doctor: "Isitma, qusish, najasda qon, yomon emish yoki aniq yomonlashish bo'lsa ko'rik kerak." },
        { title: "Yangi tug'ilganlar sariqligi", summary: "Teri va ko'zning sarg'ayishi ilk kunlarda uchrashi mumkin, ammo kuzatuv kerak.", home: "Emizish, siydik va bola tobora uyquchan bo'layotgan-bo'lmayotganini kuzatish.", doctor: "Sariqlik kuchaysa, emish yomonlashsa yoki bola juda uyquchan bo'lsa." },
        { title: "Kindik atrofidagi muammo", summary: "Qizarish, yomon hid, shish yoki ajralma xavotirli bo'lishi mumkin.", home: "Joyni toza va quruq saqlash.", doctor: "Qizarish, shish, og'riq yoki yoqimsiz hid bo'lsa darhol ko'rsatish kerak." }
      ] },
      { age: "4-8 oy", intro: "Atrof bilan faol aloqa, tish chiqishi va shamollashdan keyingi muammolar davri.", items: [
        { title: "Tish chiqishi", summary: "Milk qichishi, narsalarni chaynash istagi va so'lak ko'payishi bilan namoyon bo'ladi.", home: "Xavfsiz tishlagich, salqin buyum va ko'proq taskin berish.", doctor: "Yuqori isitma, kuchli holsizlik, ich ketishi yoki ichmaslik bo'lsa alohida ko'rik kerak." },
        { title: "Shamollashdan keyingi otit", summary: "Bola emganda yig'lashi, qulog'iga tegishi va yomonroq uxlashi mumkin.", home: "Ko'rik tashkil etilgunga qadar harorat va holatni kuzatish.", doctor: "Quloq og'rig'i, isitma yoki holat yomonlashsa shu kuni ko'rik yaxshi." },
        { title: "Quruq teri va atopik dermatit", summary: "Yonoq va bukilma joylar qizarishi, quruqlashishi va qichishishi mumkin.", home: "Muloyim parvarish va terini namlab turish.", doctor: "Toshma namlansa, yiringlasa, isitma qo'shilsa yoki qichishish juda kuchli bo'lsa." }
      ] },
      { age: "9-18 oy", intro: "Harakat, infeksiyalar va ilk uy jarohatlari davri.", items: [
        { title: "Rozeola", summary: "Ko'pincha bir necha kun yuqori isitma bilan boshlanib, keyin pushti toshma chiqadi.", home: "Harorat, ichish va faollikni kuzatish.", doctor: "Nafas qiyinlashsa, kuchli uyquchanlik bo'lsa yoki isitma og'ir o'tsa shoshiling." },
        { title: "Temir tanqisligi xavfi", summary: "Bir yoshdan keyin ratsion tor bo'lsa yoki sut juda ko'p bo'lsa xavf ortadi.", home: "Temirga boy ovqatlarni va ratsion sifatini reja ko'riklarida muhokama qiling.", doctor: "Kuchli oqarish, holsizlik, ishtaha pasayishi yoki o'sish sustligi bo'lsa." },
        { title: "Yiqilish va uy jarohatlari", summary: "Emaklash va yurish boshlanganda ko'karishlar va xavfli vaziyatlar keskin ko'payadi.", home: "Uyni bola uchun xavfsiz qiling, mebellarni mahkamlang va mayda xavfli narsalarni olib tashlang.", doctor: "Yiqilgandan keyin qusish, hush yo'qotish, g'ayrioddiy uyquchanlik yoki tirishish bo'lsa shoshiling." }
      ] }
    ] },
    visits: { title: "Rejali ko'riklar va nazorat nuqtalari", subtitle: "Aniq jadval mamlakat va shifokorga bog'liq, lekin bu yosh nuqtalari birinchi yil uchun ko'p ishlatiladi.", rows: [
      { age: "1 oy", specialists: "Pediatr, nevrologik va jarrohlik ko'rigi, kerak bo'lsa ko'z tekshiruvi", tests: "Mahalliy tartibga ko'ra: o'sish, emizish, eshitish va UTT skrininglari." },
      { age: "3 oy", specialists: "Pediatr va zarurat bo'lsa boshqa mutaxassislar", tests: "O'sish, ovqatlanish, umumiy holat va emlash bo'yicha muhokama." },
      { age: "12 oy", specialists: "Pediatr va milliy kuzatuv jadvalidagi mutaxassislar", tests: "Shifokor tavsiyasiga ko'ra reja skrininglar va rivojlanish bahosi." }
    ] },
    sources: { title: "Bo'lim nimaga tayangan", subtitle: "Biz internetdagi tasodifiy maslahatlar emas, balki o'sish, rivojlanish va erta xavfli belgilar bo'yicha rasmiy tavsiyalarga tayandik.", items: [...sources] }
  }
};

export function getMedicalContent(lang: Lang) {
  return medicalContent[lang] || medicalContent.en;
}
