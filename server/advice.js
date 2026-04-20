const advice = {
  ru: {
    infant: [
      "Чаще разговаривайте с малышом — голос помогает чувствовать безопасность.",
      "Короткие сессии на животике укрепляют мышцы и улучшают контроль головы.",
      "Ритуалы сна помогают сформировать спокойный режим.",
      "Смотрите в глаза малышу — это развивает эмоциональную связь.",
      "Меняйте игрушки по очереди, чтобы поддерживать интерес.",
      "Мягкая музыка или белый шум могут помочь успокоиться.",
      "Показывайте простые выражения лица и ждите реакции.",
      "Контакт кожа-к-коже снижает стресс и укрепляет доверие.",
    ],
    toddler: [
      "Давайте простые выборы: две безопасные опции — это развивает самостоятельность.",
      "Называйте эмоции малыша, чтобы он учился их распознавать.",
      "Чаще играйте в подражание — это ускоряет развитие речи.",
      "Короткие прогулки и смена обстановки стимулируют интерес.",
      "Читайте вместе короткие книги с картинками каждый день.",
      "Хвалите за усилия, а не только за результат.",
      "Ставьте безопасные препятствия для ползания и ходьбы.",
      "Давайте время на самостоятельные попытки, не торопите.",
    ],
    general: [
      "Стабильный режим и спокойный тон создают ощущение безопасности.",
      "Плавные переходы между занятиями помогают избежать стресса.",
      "Отмечайте маленькие успехи — это мотивирует и вас, и малыша.",
      "Создайте уголок с безопасными игрушками для самостоятельной игры.",
      "Чередуйте активность и отдых, чтобы не перегружать ребёнка.",
      "Следите за сигналами усталости и вовремя делайте паузы.",
      "Разговаривайте о том, что делаете — это развивает речь.",
      "Ритмичные игры с руками улучшают координацию.",
    ],
  },
  en: {
    infant: [
      "Talk to your baby often — your voice builds a sense of safety.",
      "Short tummy time sessions strengthen muscles and head control.",
      "Sleep routines help build a calm daily rhythm.",
      "Make eye contact — it supports emotional bonding.",
      "Rotate toys to keep curiosity alive.",
      "Soft music or white noise can help soothe.",
      "Show simple facial expressions and wait for reactions.",
      "Skin-to-skin contact reduces stress and builds trust.",
    ],
    toddler: [
      "Offer simple choices — it builds independence.",
      "Name your child’s emotions to help them recognize feelings.",
      "Imitation games boost early speech development.",
      "Short walks and new scenes stimulate curiosity.",
      "Read short picture books together every day.",
      "Praise effort, not only results.",
      "Create safe obstacles for crawling and walking.",
      "Give time for independent attempts without rushing.",
    ],
    general: [
      "A steady routine and calm tone create safety.",
      "Smooth transitions between activities reduce stress.",
      "Celebrate small wins — it motivates both you and your baby.",
      "Create a safe corner for independent play.",
      "Alternate activity and rest to avoid overload.",
      "Watch for tiredness cues and pause on time.",
      "Talk through your actions to build language.",
      "Rhythm games with hands improve coordination.",
    ],
  },
  uz: {
    infant: [
      "Chaqalog'ingiz bilan tez-tez gaplashing — ovozingiz xavfsizlik hissini beradi.",
      "Qorinda yotish mashqlari mushaklarni mustahkamlaydi.",
      "Uyqu marosimlari tinch rejimga yordam beradi.",
      "Ko'z bilan aloqa hissiy bog'lanishni kuchaytiradi.",
      "O'yinchoqlarni almashtirib turing — qiziqish saqlanadi.",
      "Mayin musiqa yoki oq shovqin tinchlantirishi mumkin.",
      "Oddiy mimikalarni ko'rsatib, javobni kuting.",
      "Teriga-tegish stressni kamaytiradi va ishonchni oshiradi.",
    ],
    toddler: [
      "Oddiy tanlovlar bering — mustaqillikni rivojlantiradi.",
      "Hissiyotlarni nomlab bering — ularni tushunishni o'rgatadi.",
      "Taqlid o'yinlari nutqni tezlashtiradi.",
      "Qisqa sayrlar va yangi muhit qiziqishni oshiradi.",
      "Har kuni qisqa rasmlı kitoblarni birga o'qing.",
      "Natijadan ko'ra harakatni ko'proq maqtang.",
      "Emaklash va yurish uchun xavfsiz to'siqlar yarating.",
      "Mustaqil urinishlarga vaqt bering, shoshilmang.",
    ],
    general: [
      "Barqaror rejim va sokin ohang xavfsizlik hissini beradi.",
      "Faoliyatlar o'rtasida silliq o'tishlar stressni kamaytiradi.",
      "Kichik yutuqlarni nishonlang — bu motivatsiya beradi.",
      "Mustaqil o'yin uchun xavfsiz burchak yarating.",
      "Faollik va dam olishni navbatma-navbat qiling.",
      "Charchoq belgilarini kuzatib, vaqtida tanaffus qiling.",
      "Nima qilayotganingizni aytib turing — nutq rivojlanadi.",
      "Ritmli qo'l o'yinlari muvofiqlikni oshiradi.",
    ],
  },
};

export const initialAdviceEntries = Object.entries(advice).flatMap(
  ([language, groups]) =>
    Object.entries(groups).flatMap(([group, list]) =>
      list.map((text) => ({ language, group, text }))
    )
);

const sources = {
  ru: [
    { label: "ВОЗ", url: "https://www.who.int" },
    { label: "UNICEF", url: "https://www.unicef.org" },
    { label: "AAP HealthyChildren", url: "https://www.healthychildren.org" },
  ],
  en: [
    { label: "WHO", url: "https://www.who.int" },
    { label: "UNICEF", url: "https://www.unicef.org" },
    { label: "AAP HealthyChildren", url: "https://www.healthychildren.org" },
  ],
  uz: [
    { label: "JSST", url: "https://www.who.int" },
    { label: "UNICEF", url: "https://www.unicef.org" },
    { label: "AAP HealthyChildren", url: "https://www.healthychildren.org" },
  ],
};

function getDayOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / 86400000);
}

export function getDailyAdvice(lang, ageInMonths, options = {}) {
  const language = advice[lang] ? lang : "en";
  let group = "general";
  if (typeof ageInMonths === "number") {
    group = ageInMonths <= 6 ? "infant" : "toddler";
  }

  const overrideList = Array.isArray(options.list) ? options.list : null;
  const list =
    overrideList && overrideList.length > 0
      ? overrideList
      : advice[language][group] || advice[language].general;
  const day = getDayOfYear(new Date());
  const text = list[day % list.length];

  return {
    text,
    date: new Date().toISOString().slice(0, 10),
    language,
    group,
    sources: sources[language] || sources.en,
  };
}
