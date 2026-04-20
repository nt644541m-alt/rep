import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { getSettings, saveSettings } from "./api";

export type Lang = "ru" | "en" | "uz";

export type UiSettings = {
  fontScale: number;
  highContrast: boolean;
  reduceMotion: boolean;
};

type SettingsState = UiSettings & {
  language: Lang;
  activeChildId: number | null;
};

const messages = {
  ru: {
    "app.title": "Путь развития",
    "app.subtitle": "Для заботливых мам",
    "nav.home": "Главная",
    "nav.dashboard": "Кабинет",
    "nav.education": "Гайд",
    "nav.milestones": "Этапы",
    "nav.tracker": "Трекер",
    "nav.settings": "Настройки",
    "nav.admin": "Админ",

    "home.hero.title": "Каждый миг —\nэто развитие",
    "home.hero.subtitle":
      "Научно обоснованные рекомендации для первых 18 месяцев жизни вашего малыша. Превратите родительство в осознанное путешествие.",
    "home.hero.start": "Начать путь развития",
    "home.hero.dashboard": "Перейти в кабинет",
    "home.hero.loading": "Загрузка...",
    "home.cancel": "Отмена",
    "home.science.title": "Научная основа",
    "home.science.subtitle":
      "Наши рекомендации базируются на классических теориях детского развития",
    "home.cta.title": "Готовы отслеживать развитие?",
    "home.cta.subtitle":
      "Создайте персональный дашборд и получите индивидуальные рекомендации на основе возраста вашего малыша",
    "home.cta.start": "Начать",
    "home.cta.dashboard": "Перейти в кабинет",

    "form.title": "Расскажите о вашем малыше",
    "form.name.label": "Имя малыша",
    "form.name.placeholder": "Например, Софья",
    "form.birthDate.label": "Дата рождения",
    "form.save": "Сохранить и продолжить",
    "form.saving": "Сохраняем...",
    "form.saveError": "Не удалось сохранить данные",
    "child.select": "Выбор ребенка",
    "child.active": "Активный профиль",
    "child.add": "Добавить ребенка",
    "child.add.title": "Новый ребенок",
    "child.add.cancel": "Отмена",
    "child.empty": "Пока нет профилей",

    "diary.title": "Дневник роста",
    "diary.subtitle": "Фото, заметки и важные события",
    "diary.date": "Дата",
    "diary.note": "Заметка",
    "diary.photo": "Фото (необязательно)",
    "diary.removePhoto": "Убрать фото",
    "diary.add": "Добавить запись",
    "diary.save": "Сохранить запись",
    "diary.saving": "Сохраняем...",
    "diary.empty": "Записей пока нет",
    "diary.delete": "Удалить",
    "diary.delete.confirm": "Удалить запись? Это действие необратимо.",
    "diary.photoLarge": "Фото слишком большое. Попробуйте меньший размер.",

    "growth.title": "График роста",
    "growth.subtitle": "Рост и вес по месяцам",
    "growth.date": "Дата",
    "growth.weight": "Вес (кг)",
    "growth.height": "Рост (см)",
    "growth.add": "Добавить измерение",
    "growth.missing": "Укажите вес или рост",
    "growth.save": "Сохранить измерение",
    "growth.saving": "Сохраняем...",
    "growth.empty": "Измерений пока нет",
    "growth.weightChart": "Вес",
    "growth.heightChart": "Рост",
    "growth.norms": "Ориентиры нормы",
    "growth.disclaimer": "Диапазоны ориентировочные и не являются медицинским заключением.",

    "dashboard.loading": "Загрузка...",
    "dashboard.edit": "Редактировать",
    "dashboard.settings": "Настройки",
    "dashboard.nextStage": "До следующего этапа",
    "dashboard.nextStageDate": "Следующий этап: {date}",
    "dashboard.adviceTitle": "Совет дня",
    "dashboard.sources": "Источники",
    "dashboard.quickLinks": "Быстрые ссылки",
    "dashboard.link.education": "Психологические модели",
    "dashboard.link.education.desc": "Краткое описание основных теорий и шкал",
    "dashboard.link.milestones": "Этапы развития",
    "dashboard.link.milestones.desc":
      "Узнайте, какие навыки должны появиться в этом возрасте",
    "dashboard.link.tracker": "Трекер достижений",
    "dashboard.link.tracker.desc":
      "Отмечайте прогресс и визуализируйте рост навыков",

    "milestones.title": "Этапы развития",
    "milestones.subtitle":
      "Основные вехи развития малыша от 0 до 18 месяцев",
    "milestones.filter.all": "Все",
    "milestones.filter.physical": "Физическое",
    "milestones.filter.cognitive": "Когнитивное",
    "milestones.filter.emotional": "Эмоциональное",
    "milestones.relevant": "Актуально для вашего малыша",
    "milestones.empty": "Нет этапов в выбранной категории",

    "tracker.title": "Трекер достижений",
    "tracker.subtitle":
      "Отмечайте успехи вашего малыша и визуализируйте прогресс",
    "tracker.progress": "Общий прогресс",
    "tracker.chart": "График развития навыков",
    "tracker.filter.all": "Все",
    "tracker.filter.physical": "Физическое",
    "tracker.filter.cognitive": "Когнитивное",
    "tracker.filter.emotional": "Эмоциональное",
    "tracker.filter.completed": "Выполнено",
    "tracker.filter.pending": "В процессе",
    "tracker.done": "достижений выполнено",
    "tracker.age": "Возраст",
    "tracker.empty": "Нет достижений в выбранной категории",

    "settings.title": "Настройки",
    "settings.subtitle": "Настройте язык интерфейса",
    "settings.language": "Язык интерфейса",
    "settings.saving": "Сохраняем...",
    "settings.accessibility": "Доступность",
    "settings.textSize": "Размер текста",
    "settings.textSize.normal": "Обычный",
    "settings.textSize.large": "Крупнее",
    "settings.textSize.xlarge": "Очень крупный",
    "settings.highContrast": "Высокая контрастность",
    "settings.reduceMotion": "Меньше анимаций",

    "layout.skip": "Перейти к содержимому",
    "layout.languageToggle": "Сменить язык",

    "onboarding.title": "Быстрый старт",
    "onboarding.subtitle": "Ответьте на 3 вопроса, чтобы персонализировать советы",
    "onboarding.goal.label": "Главная цель сейчас",
    "onboarding.goal.sleep": "Наладить сон",
    "onboarding.goal.feeding": "Питание и режим",
    "onboarding.goal.development": "Общее развитие",
    "onboarding.goal.safety": "Безопасность дома",
    "onboarding.focus.label": "Что важно развивать",
    "onboarding.focus.motor": "Двигательные навыки",
    "onboarding.focus.speech": "Речь и коммуникация",
    "onboarding.focus.emotional": "Эмоциональную связь",
    "onboarding.focus.routine": "Стабильный распорядок",
    "onboarding.experience.label": "Опыт родительства",
    "onboarding.experience.first": "Первый ребенок",
    "onboarding.experience.experienced": "Уже есть дети",
    "onboarding.save": "Сохранить предпочтения",
    "onboarding.saving": "Сохраняем...",
    "onboarding.edit": "Изменить ответы",

    "plan.title": "Персональные рекомендации",
    "plan.subtitle": "Подобраны по вашим ответам",
    "plan.goal.sleep": "Сделайте одинаковый ритуал за 20–30 минут до сна.",
    "plan.goal.feeding": "Старайтесь кормить по понятным окнам и сигналам голода.",
    "plan.goal.development": "Ежедневно 2–3 короткие развивающие сессии.",
    "plan.goal.safety": "Проверьте пространство на уровне пола и закрепите опасные предметы.",
    "plan.focus.motor": "Добавляйте время на животике и стимуляцию ползания.",
    "plan.focus.speech": "Называйте предметы и повторяйте звуки малыша.",
    "plan.focus.emotional": "Чаще обнимайте и отражайте эмоции малыша.",
    "plan.focus.routine": "Поддерживайте стабильные окна сна и активности.",
    "plan.experience.first": "Подсказка: ведите короткие заметки, что сработало сегодня.",
    "plan.experience.experienced": "Подсказка: вовлекайте старших в мягкие ритуалы.",

    "admin.title": "Админ-панель",
    "admin.subtitle": "Управление данными приложения",
    "admin.token": "Ключ администратора",
    "admin.token.placeholder": "Введите ключ",
    "admin.username": "Логин",
    "admin.username.placeholder": "Введите логин",
    "admin.password": "Пароль",
    "admin.password.placeholder": "Введите пароль",
    "admin.login": "Войти",
    "admin.logout": "Выйти",
    "admin.loggedIn": "Вы вошли как администратор",
    "admin.overview": "Обзор",
    "admin.baby": "Данные малыша",
    "admin.achievements": "Достижения",
    "admin.export": "Экспорт данных",
    "admin.exporting": "Экспортируем...",
    "admin.logs": "Логи действий",
    "admin.logs.empty": "Пока нет действий",
    "admin.logs.action.login": "Вход",
    "admin.logs.action.reset": "Сброс данных",
    "admin.logs.action.export": "Экспорт",
    "admin.logs.action.advice_create": "Добавлен совет",
    "admin.logs.action.advice_update": "Обновлен совет",
    "admin.logs.action.advice_delete": "Удален совет",
    "admin.advice.title": "Советы дня (редактор)",
    "admin.advice.language": "Язык",
    "admin.advice.group": "Группа",
    "admin.advice.group.infant": "0–6 мес",
    "admin.advice.group.toddler": "7–18 мес",
    "admin.advice.group.general": "Общие",
    "admin.advice.add": "Добавить совет",
    "admin.advice.save": "Сохранить",
    "admin.advice.delete": "Удалить",
    "admin.advice.delete.confirm": "Удалить совет? Это действие необратимо.",
    "admin.advice.placeholder": "Текст совета",
    "admin.advice.loading": "Загрузка списка...",
    "admin.advice.error": "Не удалось загрузить советы",
    "admin.reset": "Сбросить данные",
    "admin.reset.confirm": "Сбросить данные? Это действие необратимо.",
    "admin.error": "Не удалось выполнить запрос",
    "admin.loginError": "Неверный логин или пароль",
    "admin.sessionExpired": "Сессия истекла, войдите снова",
    "error.load": "Не удалось загрузить данные",
    "error.save": "Не удалось сохранить изменения",
    "error.boundary.title": "Что-то пошло не так",
    "error.boundary.text": "Произошла ошибка. Обновите страницу, чтобы продолжить.",
    "error.boundary.reload": "Перезагрузить",
  },
  en: {
    "app.title": "Growth Path",
    "app.subtitle": "For caring moms",
    "nav.home": "Home",
    "nav.dashboard": "Dashboard",
    "nav.education": "Guide",
    "nav.milestones": "Milestones",
    "nav.tracker": "Tracker",
    "nav.settings": "Settings",
    "nav.admin": "Admin",

    "home.hero.title": "Every moment is\ngrowth",
    "home.hero.subtitle":
      "Science-based guidance for the first 18 months of your baby’s life. Turn parenting into a mindful journey.",
    "home.hero.start": "Start the growth path",
    "home.hero.dashboard": "Go to dashboard",
    "home.hero.loading": "Loading...",
    "home.cancel": "Cancel",
    "home.science.title": "Scientific foundation",
    "home.science.subtitle":
      "Our recommendations are based on classic child development theories",
    "home.cta.title": "Ready to track development?",
    "home.cta.subtitle":
      "Create a personal dashboard and get recommendations based on your baby’s age",
    "home.cta.start": "Start",
    "home.cta.dashboard": "Go to dashboard",

    "form.title": "Tell us about your baby",
    "form.name.label": "Baby’s name",
    "form.name.placeholder": "For example, Sofia",
    "form.birthDate.label": "Birth date",
    "form.save": "Save and continue",
    "form.saving": "Saving...",
    "form.saveError": "Could not save data",
    "child.select": "Child selection",
    "child.active": "Active profile",
    "child.add": "Add child",
    "child.add.title": "New child",
    "child.add.cancel": "Cancel",
    "child.empty": "No profiles yet",

    "diary.title": "Growth diary",
    "diary.subtitle": "Photos, notes and milestones",
    "diary.date": "Date",
    "diary.note": "Note",
    "diary.photo": "Photo (optional)",
    "diary.removePhoto": "Remove photo",
    "diary.add": "Add entry",
    "diary.save": "Save entry",
    "diary.saving": "Saving...",
    "diary.empty": "No entries yet",
    "diary.delete": "Delete",
    "diary.delete.confirm": "Delete this entry? This cannot be undone.",
    "diary.photoLarge": "Photo is too large. Try a smaller size.",

    "growth.title": "Growth chart",
    "growth.subtitle": "Height and weight by month",
    "growth.date": "Date",
    "growth.weight": "Weight (kg)",
    "growth.height": "Height (cm)",
    "growth.add": "Add measurement",
    "growth.missing": "Enter weight or height",
    "growth.save": "Save measurement",
    "growth.saving": "Saving...",
    "growth.empty": "No measurements yet",
    "growth.weightChart": "Weight",
    "growth.heightChart": "Height",
    "growth.norms": "Reference ranges",
    "growth.disclaimer": "Ranges are approximate and not a medical assessment.",

    "dashboard.loading": "Loading...",
    "dashboard.edit": "Edit",
    "dashboard.settings": "Settings",
    "dashboard.nextStage": "Until next stage",
    "dashboard.nextStageDate": "Next stage: {date}",
    "dashboard.adviceTitle": "Tip of the day",
    "dashboard.sources": "Sources",
    "dashboard.quickLinks": "Quick links",
    "dashboard.link.education": "Psychology guide",
    "dashboard.link.education.desc": "Short overview of core theories and timelines",
    "dashboard.link.milestones": "Development milestones",
    "dashboard.link.milestones.desc":
      "See which skills should appear at this age",
    "dashboard.link.tracker": "Achievements tracker",
    "dashboard.link.tracker.desc":
      "Mark progress and visualize skill growth",

    "milestones.title": "Development milestones",
    "milestones.subtitle":
      "Key development stages from 0 to 18 months",
    "milestones.filter.all": "All",
    "milestones.filter.physical": "Physical",
    "milestones.filter.cognitive": "Cognitive",
    "milestones.filter.emotional": "Emotional",
    "milestones.relevant": "Relevant for your baby",
    "milestones.empty": "No milestones in the selected category",

    "tracker.title": "Achievements tracker",
    "tracker.subtitle": "Mark your baby’s progress and visualize growth",
    "tracker.progress": "Overall progress",
    "tracker.chart": "Skills development chart",
    "tracker.filter.all": "All",
    "tracker.filter.physical": "Physical",
    "tracker.filter.cognitive": "Cognitive",
    "tracker.filter.emotional": "Emotional",
    "tracker.filter.completed": "Completed",
    "tracker.filter.pending": "In progress",
    "tracker.done": "achievements completed",
    "tracker.age": "Age",
    "tracker.empty": "No achievements in the selected category",

    "settings.title": "Settings",
    "settings.subtitle": "Choose interface language",
    "settings.language": "Interface language",
    "settings.saving": "Saving...",
    "settings.accessibility": "Accessibility",
    "settings.textSize": "Text size",
    "settings.textSize.normal": "Normal",
    "settings.textSize.large": "Larger",
    "settings.textSize.xlarge": "Extra large",
    "settings.highContrast": "High contrast",
    "settings.reduceMotion": "Reduce motion",

    "layout.skip": "Skip to content",
    "layout.languageToggle": "Change language",

    "onboarding.title": "Quick start",
    "onboarding.subtitle": "Answer 3 questions to personalize your tips",
    "onboarding.goal.label": "Main goal right now",
    "onboarding.goal.sleep": "Improve sleep",
    "onboarding.goal.feeding": "Feeding and routine",
    "onboarding.goal.development": "Overall development",
    "onboarding.goal.safety": "Home safety",
    "onboarding.focus.label": "What to focus on",
    "onboarding.focus.motor": "Motor skills",
    "onboarding.focus.speech": "Speech and communication",
    "onboarding.focus.emotional": "Emotional connection",
    "onboarding.focus.routine": "Steady routine",
    "onboarding.experience.label": "Parenting experience",
    "onboarding.experience.first": "First baby",
    "onboarding.experience.experienced": "Already have children",
    "onboarding.save": "Save preferences",
    "onboarding.saving": "Saving...",
    "onboarding.edit": "Edit answers",

    "plan.title": "Personal recommendations",
    "plan.subtitle": "Based on your answers",
    "plan.goal.sleep": "Use the same bedtime ritual 20–30 minutes before sleep.",
    "plan.goal.feeding": "Feed within clear windows and watch hunger cues.",
    "plan.goal.development": "Add 2–3 short development sessions daily.",
    "plan.goal.safety": "Check the floor level and secure hazardous items.",
    "plan.focus.motor": "Add tummy time and crawling practice.",
    "plan.focus.speech": "Name objects and mirror your baby’s sounds.",
    "plan.focus.emotional": "Hug more often and mirror emotions.",
    "plan.focus.routine": "Keep consistent sleep and activity windows.",
    "plan.experience.first": "Tip: keep quick notes on what worked today.",
    "plan.experience.experienced": "Tip: include older kids in gentle rituals.",

    "admin.title": "Admin panel",
    "admin.subtitle": "Manage application data",
    "admin.token": "Admin key",
    "admin.token.placeholder": "Enter key",
    "admin.username": "Username",
    "admin.username.placeholder": "Enter username",
    "admin.password": "Password",
    "admin.password.placeholder": "Enter password",
    "admin.login": "Sign in",
    "admin.logout": "Sign out",
    "admin.loggedIn": "Signed in as admin",
    "admin.overview": "Overview",
    "admin.baby": "Baby data",
    "admin.achievements": "Achievements",
    "admin.export": "Export data",
    "admin.exporting": "Exporting...",
    "admin.logs": "Activity logs",
    "admin.logs.empty": "No actions yet",
    "admin.logs.action.login": "Login",
    "admin.logs.action.reset": "Reset data",
    "admin.logs.action.export": "Export",
    "admin.logs.action.advice_create": "Tip added",
    "admin.logs.action.advice_update": "Tip updated",
    "admin.logs.action.advice_delete": "Tip deleted",
    "admin.advice.title": "Tips editor",
    "admin.advice.language": "Language",
    "admin.advice.group": "Group",
    "admin.advice.group.infant": "0–6 months",
    "admin.advice.group.toddler": "7–18 months",
    "admin.advice.group.general": "General",
    "admin.advice.add": "Add tip",
    "admin.advice.save": "Save",
    "admin.advice.delete": "Delete",
    "admin.advice.delete.confirm": "Delete this tip? This cannot be undone.",
    "admin.advice.placeholder": "Tip text",
    "admin.advice.loading": "Loading tips...",
    "admin.advice.error": "Failed to load tips",
    "admin.reset": "Reset data",
    "admin.reset.confirm": "Reset data? This action cannot be undone.",
    "admin.error": "Request failed",
    "admin.loginError": "Invalid username or password",
    "admin.sessionExpired": "Session expired. Please sign in again.",
    "error.load": "Failed to load data",
    "error.save": "Failed to save changes",
    "error.boundary.title": "Something went wrong",
    "error.boundary.text": "An error occurred. Please reload the page to continue.",
    "error.boundary.reload": "Reload",
  },
  uz: {
    "app.title": "Rivojlanish yo'li",
    "app.subtitle": "Mehribon onalar uchun",
    "nav.home": "Bosh sahifa",
    "nav.dashboard": "Kabinet",
    "nav.education": "Qo'llanma",
    "nav.milestones": "Bosqichlar",
    "nav.tracker": "Kuzatuv",
    "nav.settings": "Sozlamalar",
    "nav.admin": "Admin",

    "home.hero.title": "Har bir lahza —\nrivojlanish",
    "home.hero.subtitle":
      "Chaqalog'ingiz hayotining dastlabki 18 oyi uchun ilmiy asoslangan tavsiyalar. Onalikni ongli sayohatga aylantiring.",
    "home.hero.start": "Rivojlanishni boshlash",
    "home.hero.dashboard": "Kabinetga o'tish",
    "home.hero.loading": "Yuklanmoqda...",
    "home.cancel": "Bekor qilish",
    "home.science.title": "Ilmiy asos",
    "home.science.subtitle":
      "Tavsiyalarimiz bolalar rivojlanishi bo'yicha klassik nazariyalarga asoslangan",
    "home.cta.title": "Rivojlanishni kuzatishga tayyormisiz?",
    "home.cta.subtitle":
      "Shaxsiy dashboard yarating va chaqalog'ingiz yoshiga mos tavsiyalar oling",
    "home.cta.start": "Boshlash",
    "home.cta.dashboard": "Kabinetga o'tish",

    "form.title": "Chaqalog'ingiz haqida ayting",
    "form.name.label": "Chaqaloq ismi",
    "form.name.placeholder": "Masalan, Sofiya",
    "form.birthDate.label": "Tug'ilgan sana",
    "form.save": "Saqlash va davom etish",
    "form.saving": "Saqlanmoqda...",
    "form.saveError": "Ma'lumotlarni saqlab bo'lmadi",
    "child.select": "Bola tanlash",
    "child.active": "Faol profil",
    "child.add": "Bola qo'shish",
    "child.add.title": "Yangi bola",
    "child.add.cancel": "Bekor qilish",
    "child.empty": "Hali profil yo'q",

    "diary.title": "O'sish kundaligi",
    "diary.subtitle": "Foto, eslatma va muhim voqealar",
    "diary.date": "Sana",
    "diary.note": "Eslatma",
    "diary.photo": "Foto (ixtiyoriy)",
    "diary.removePhoto": "Rasmni o'chirish",
    "diary.add": "Yozuv qo'shish",
    "diary.save": "Yozuvni saqlash",
    "diary.saving": "Saqlanmoqda...",
    "diary.empty": "Hali yozuvlar yo'q",
    "diary.delete": "O'chirish",
    "diary.delete.confirm": "Yozuv o'chirilsinmi? Bu amalni ortga qaytarib bo'lmaydi.",
    "diary.photoLarge": "Foto juda katta. Kichikroq rasm yuklang.",

    "growth.title": "O'sish grafigi",
    "growth.subtitle": "Oylar bo'yicha bo'y va vazn",
    "growth.date": "Sana",
    "growth.weight": "Vazn (kg)",
    "growth.height": "Bo'y (sm)",
    "growth.add": "O'lchov qo'shish",
    "growth.missing": "Vazn yoki bo'y kiriting",
    "growth.save": "O'lchovni saqlash",
    "growth.saving": "Saqlanmoqda...",
    "growth.empty": "Hali o'lchov yo'q",
    "growth.weightChart": "Vazn",
    "growth.heightChart": "Bo'y",
    "growth.norms": "Me'yor ko'rsatkichlari",
    "growth.disclaimer": "Ko'rsatkichlar taxminiy bo'lib, tibbiy xulosa emas.",

    "dashboard.loading": "Yuklanmoqda...",
    "dashboard.edit": "Tahrirlash",
    "dashboard.settings": "Sozlamalar",
    "dashboard.nextStage": "Keyingi bosqichgacha",
    "dashboard.nextStageDate": "Keyingi bosqich: {date}",
    "dashboard.adviceTitle": "Kunning maslahati",
    "dashboard.sources": "Manbalar",
    "dashboard.quickLinks": "Tezkor havolalar",
    "dashboard.link.education": "Psixologik qo'llanma",
    "dashboard.link.education.desc":
      "Asosiy nazariyalar va vaqt shkalasi bo'yicha qisqa sharh",
    "dashboard.link.milestones": "Rivojlanish bosqichlari",
    "dashboard.link.milestones.desc":
      "Bu yoshda qanday ko'nikmalar paydo bo'lishini bilib oling",
    "dashboard.link.tracker": "Yutuqlar kuzatuvi",
    "dashboard.link.tracker.desc":
      "Progressni belgilang va ko'nikmalar o'sishini ko'ring",

    "milestones.title": "Rivojlanish bosqichlari",
    "milestones.subtitle":
      "0 dan 18 oygacha asosiy rivojlanish bosqichlari",
    "milestones.filter.all": "Barchasi",
    "milestones.filter.physical": "Jismoniy",
    "milestones.filter.cognitive": "Kognitiv",
    "milestones.filter.emotional": "Hissiy",
    "milestones.relevant": "Chaqalog'ingiz uchun dolzarb",
    "milestones.empty": "Tanlangan toifada bosqichlar yo'q",

    "tracker.title": "Yutuqlar kuzatuvi",
    "tracker.subtitle": "Chaqalog'ingiz yutuqlarini belgilang va o'sishni kuzating",
    "tracker.progress": "Umumiy progress",
    "tracker.chart": "Ko'nikmalar rivojlanish grafigi",
    "tracker.filter.all": "Barchasi",
    "tracker.filter.physical": "Jismoniy",
    "tracker.filter.cognitive": "Kognitiv",
    "tracker.filter.emotional": "Hissiy",
    "tracker.filter.completed": "Bajarilgan",
    "tracker.filter.pending": "Jarayonda",
    "tracker.done": "yutuq bajarildi",
    "tracker.age": "Yosh",
    "tracker.empty": "Tanlangan toifada yutuqlar yo'q",

    "settings.title": "Sozlamalar",
    "settings.subtitle": "Interfeys tilini tanlang",
    "settings.language": "Interfeys tili",
    "settings.saving": "Saqlanmoqda...",
    "settings.accessibility": "Kirish imkoniyati",
    "settings.textSize": "Matn o'lchami",
    "settings.textSize.normal": "Oddiy",
    "settings.textSize.large": "Kattaroq",
    "settings.textSize.xlarge": "Juda katta",
    "settings.highContrast": "Yuqori kontrast",
    "settings.reduceMotion": "Kamroq animatsiya",

    "layout.skip": "Tarkibga o'tish",
    "layout.languageToggle": "Tilni almashtirish",

    "onboarding.title": "Tezkor start",
    "onboarding.subtitle": "Maslahatlarni moslash uchun 3 savolga javob bering",
    "onboarding.goal.label": "Asosiy maqsad",
    "onboarding.goal.sleep": "Uyquni yaxshilash",
    "onboarding.goal.feeding": "Ovqatlanish va rejim",
    "onboarding.goal.development": "Umumiy rivojlanish",
    "onboarding.goal.safety": "Uy xavfsizligi",
    "onboarding.focus.label": "Nimaga e'tibor berish",
    "onboarding.focus.motor": "Harakat ko'nikmalari",
    "onboarding.focus.speech": "Nutq va muloqot",
    "onboarding.focus.emotional": "Hissiy bog'lanish",
    "onboarding.focus.routine": "Barqaror rejim",
    "onboarding.experience.label": "Ota-onalik tajribasi",
    "onboarding.experience.first": "Birinchi bola",
    "onboarding.experience.experienced": "Avval ham bolalar bor",
    "onboarding.save": "Sozlamalarni saqlash",
    "onboarding.saving": "Saqlanmoqda...",
    "onboarding.edit": "Javoblarni o'zgartirish",

    "plan.title": "Shaxsiy tavsiyalar",
    "plan.subtitle": "Javoblaringizga asoslanadi",
    "plan.goal.sleep": "Uyqudan 20–30 daqiqa oldin bir xil marosim qiling.",
    "plan.goal.feeding": "Ovqatlanishni aniq oynalar bo'yicha tashkil qiling.",
    "plan.goal.development": "Har kuni 2–3 qisqa rivojlantiruvchi mashg'ulot qo'shing.",
    "plan.goal.safety": "Pol darajasidagi xavfli buyumlarni mahkamlang.",
    "plan.focus.motor": "Qorinda yotish va emaklashni mashq qiling.",
    "plan.focus.speech": "Buyumlarni nomlab, tovushlarni takrorlang.",
    "plan.focus.emotional": "Ko'proq quchoqlang va hissiyotlarni aks ettiring.",
    "plan.focus.routine": "Uyqu va faollik vaqtlarini barqaror qiling.",
    "plan.experience.first": "Maslahat: bugun nima ishlaganini yozib boring.",
    "plan.experience.experienced": "Maslahat: kattaroq bolalarni marosimlarga qo'shing.",

    "admin.title": "Admin panel",
    "admin.subtitle": "Ilova ma'lumotlarini boshqarish",
    "admin.token": "Admin kaliti",
    "admin.token.placeholder": "Kalitni kiriting",
    "admin.username": "Login",
    "admin.username.placeholder": "Loginni kiriting",
    "admin.password": "Parol",
    "admin.password.placeholder": "Parolni kiriting",
    "admin.login": "Kirish",
    "admin.logout": "Chiqish",
    "admin.loggedIn": "Admin sifatida kirildi",
    "admin.overview": "Umumiy ko'rinish",
    "admin.baby": "Chaqaloq ma'lumotlari",
    "admin.achievements": "Yutuqlar",
    "admin.export": "Ma'lumotlarni eksport qilish",
    "admin.exporting": "Eksport qilinmoqda...",
    "admin.logs": "Faoliyat jurnali",
    "admin.logs.empty": "Hali amallar yo'q",
    "admin.logs.action.login": "Kirish",
    "admin.logs.action.reset": "Ma'lumotlar tozalandi",
    "admin.logs.action.export": "Eksport",
    "admin.logs.action.advice_create": "Maslahat qo'shildi",
    "admin.logs.action.advice_update": "Maslahat yangilandi",
    "admin.logs.action.advice_delete": "Maslahat o'chirildi",
    "admin.advice.title": "Maslahatlar muharriri",
    "admin.advice.language": "Til",
    "admin.advice.group": "Guruh",
    "admin.advice.group.infant": "0–6 oy",
    "admin.advice.group.toddler": "7–18 oy",
    "admin.advice.group.general": "Umumiy",
    "admin.advice.add": "Maslahat qo'shish",
    "admin.advice.save": "Saqlash",
    "admin.advice.delete": "O'chirish",
    "admin.advice.delete.confirm": "Maslahat o'chirilsinmi? Bu amalni ortga qaytarib bo'lmaydi.",
    "admin.advice.placeholder": "Maslahat matni",
    "admin.advice.loading": "Maslahatlar yuklanmoqda...",
    "admin.advice.error": "Maslahatlar yuklanmadi",
    "admin.reset": "Ma'lumotlarni tozalash",
    "admin.reset.confirm": "Ma'lumotlar tozalansinmi? Bu amalni ortga qaytarib bo'lmaydi.",
    "admin.error": "So'rov bajarilmadi",
    "admin.loginError": "Login yoki parol noto'g'ri",
    "admin.sessionExpired": "Sessiya tugadi. Qayta kiring.",
    "error.load": "Ma'lumotlar yuklanmadi",
    "error.save": "O'zgarishlar saqlanmadi",
    "error.boundary.title": "Xatolik yuz berdi",
    "error.boundary.text": "Xatolik yuz berdi. Davom etish uchun sahifani yangilang.",
    "error.boundary.reload": "Yangilash",
  },
} as const;

type MessageKey = keyof (typeof messages)["ru"];

type I18nContextValue = {
  lang: Lang;
  setLanguage: (lang: Lang) => Promise<void>;
  ui: UiSettings;
  setUi: (updates: Partial<UiSettings>) => Promise<void>;
  activeChildId: number | null;
  setActiveChildId: (id: number | null) => Promise<void>;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
  isLoading: boolean;
};

const LanguageContext = createContext<I18nContextValue | undefined>(undefined);

function interpolate(template: string, vars?: Record<string, string | number>) {
  if (!vars) return template;
  return Object.entries(vars).reduce((acc, [key, value]) => {
    return acc.replaceAll(`{${key}}`, String(value));
  }, template);
}

function createTranslator(lang: Lang) {
  return (key: MessageKey, vars?: Record<string, string | number>) => {
    const template = messages[lang][key] ?? messages.en[key] ?? String(key);
    return interpolate(template, vars);
  };
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SettingsState>({
    language: "ru",
    fontScale: 1,
    highContrast: false,
    reduceMotion: false,
    activeChildId: null,
  });
  const [isLoading, setIsLoading] = useState(true);
  const settingsRef = useRef(settings);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    let active = true;
    getSettings()
      .then((loaded) => {
        if (!active) return;
        if (loaded) {
          setSettings({
            language: loaded.language || "ru",
            fontScale:
              typeof loaded.fontScale === "number" && loaded.fontScale > 0
                ? loaded.fontScale
                : 1,
            highContrast: Boolean(loaded.highContrast),
            reduceMotion: Boolean(loaded.reduceMotion),
            activeChildId:
              typeof loaded.activeChildId === "number" && loaded.activeChildId > 0
                ? loaded.activeChildId
                : null,
          });
        }
      })
      .catch(() => {
        if (!active) return;
      })
      .finally(() => {
        if (!active) return;
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const applyUiSettings = useCallback((next: UiSettings) => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    const base = 16;
    const scale = Number.isFinite(next.fontScale) ? next.fontScale : 1;
    root.style.setProperty("--font-size", `${base * scale}px`);
    root.classList.toggle("high-contrast", Boolean(next.highContrast));
    root.classList.toggle("reduce-motion", Boolean(next.reduceMotion));
  }, []);

  useEffect(() => {
    applyUiSettings(settings);
  }, [applyUiSettings, settings]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = settings.language;
  }, [settings.language]);

  const updateSettings = useCallback(
    async (updates: Partial<SettingsState>) => {
      const next = { ...settingsRef.current, ...updates };
    setSettings(next);
    try {
      await saveSettings({
        language: next.language,
        fontScale: next.fontScale,
        highContrast: next.highContrast,
        reduceMotion: next.reduceMotion,
        activeChildId: next.activeChildId ?? null,
      });
    } catch {
      // ignore errors, keep local state
    }
    },
    []
  );

  const setLanguage = async (next: Lang) => {
    await updateSettings({ language: next });
  };

  const setUi = async (updates: Partial<UiSettings>) => {
    await updateSettings(updates);
  };

  const setActiveChildId = async (id: number | null) => {
    await updateSettings({ activeChildId: id });
  };

  const t = useMemo(() => createTranslator(settings.language), [settings.language]);

  return (
    <LanguageContext.Provider
      value={{
        lang: settings.language,
        setLanguage,
        ui: {
          fontScale: settings.fontScale,
          highContrast: settings.highContrast,
          reduceMotion: settings.reduceMotion,
        },
        setUi,
        activeChildId: settings.activeChildId ?? null,
        setActiveChildId,
        t,
        isLoading,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useI18n must be used within LanguageProvider");
  }
  return ctx;
}

export function formatMonths(lang: Lang, count: number) {
  if (lang === "ru") {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return `${count} месяц`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} месяца`;
    return `${count} месяцев`;
  }
  if (lang === "uz") {
    return `${count} oy`;
  }
  return `${count} month${count === 1 ? "" : "s"}`;
}

export function getNextMilestoneText(lang: Lang, months: number) {
  const map = {
    ru: {
      m3: "3 месяца: Держит голову",
      m6: "6 месяцев: Переворачивается",
      m9: "9 месяцев: Сидит самостоятельно",
      m12: "12 месяцев: Первые шаги",
      m18: "18 месяцев: Говорит простые слова",
    },
    en: {
      m3: "3 months: Holds head steady",
      m6: "6 months: Rolls over",
      m9: "9 months: Sits independently",
      m12: "12 months: First steps",
      m18: "18 months: Says simple words",
    },
    uz: {
      m3: "3 oy: Boshini ushlab turadi",
      m6: "6 oy: Ag'dariladi",
      m9: "9 oy: Mustaqil o'tiradi",
      m12: "12 oy: Birinchi qadamlar",
      m18: "18 oy: Oddiy so'zlarni aytadi",
    },
  };

  const dict = map[lang] || map.en;
  if (months < 3) return dict.m3;
  if (months < 6) return dict.m6;
  if (months < 9) return dict.m9;
  if (months < 12) return dict.m12;
  return dict.m18;
}

export function getTheoryContent(lang: Lang) {
  const data = {
    ru: [
      {
        id: 1,
        author: "Зигмунд Фрейд",
        theory: "Оральная стадия",
        description:
          "0-18 месяцев: удовлетворение через кормление, формирование базового доверия",
        age: "0-18 мес",
      },
      {
        id: 2,
        author: "Эрик Эриксон",
        theory: "Доверие vs. Недоверие",
        description:
          "Первый год жизни: формирование базового чувства безопасности через отклик на потребности",
        age: "0-12 мес",
      },
      {
        id: 3,
        author: "Жан Пиаже",
        theory: "Сенсомоторный период",
        description: "0-2 года: познание мира через органы чувств и движение",
        age: "0-24 мес",
      },
    ],
    en: [
      {
        id: 1,
        author: "Sigmund Freud",
        theory: "Oral stage",
        description:
          "0-18 months: satisfaction through feeding, building basic trust",
        age: "0-18 mo",
      },
      {
        id: 2,
        author: "Erik Erikson",
        theory: "Trust vs. Mistrust",
        description:
          "First year: a sense of safety forms through responsive care",
        age: "0-12 mo",
      },
      {
        id: 3,
        author: "Jean Piaget",
        theory: "Sensorimotor stage",
        description: "0-2 years: learning through senses and movement",
        age: "0-24 mo",
      },
    ],
    uz: [
      {
        id: 1,
        author: "Zigmund Freyd",
        theory: "Oral bosqich",
        description:
          "0-18 oy: ovqatlanish orqali qoniqish, asosiy ishonch shakllanishi",
        age: "0-18 oy",
      },
      {
        id: 2,
        author: "Erik Erikson",
        theory: "Ishonch va ishonchsizlik",
        description:
          "Birinchi yil: ehtiyojlarga javob orqali xavfsizlik hissi shakllanadi",
        age: "0-12 oy",
      },
      {
        id: 3,
        author: "Jan Piaje",
        theory: "Sensomotor davr",
        description: "0-2 yil: sezgi va harakat orqali dunyoni anglash",
        age: "0-24 oy",
      },
    ],
  };

  return data[lang] || data.en;
}

export type MilestoneItem = {
  id: number;
  category: "physical" | "cognitive" | "emotional";
  title: string;
  description: string;
  ageRange: string;
  minAge: number;
  maxAge: number;
};

export function getMilestones(lang: Lang): MilestoneItem[] {
  const data = {
    ru: [
      { id: 1, category: "physical", title: "Держит голову", description: "Малыш начинает удерживать голову в положении лежа на животе, развивая мышцы шеи", ageRange: "2-4 мес", minAge: 2, maxAge: 4 },
      { id: 2, category: "physical", title: "Переворачивается", description: "Самостоятельно переворачивается со спины на живот и обратно", ageRange: "4-6 мес", minAge: 4, maxAge: 6 },
      { id: 3, category: "physical", title: "Сидит с поддержкой", description: "Способен сидеть с небольшой поддержкой, развивая мышцы спины", ageRange: "5-7 мес", minAge: 5, maxAge: 7 },
      { id: 4, category: "physical", title: "Ползает", description: "Начинает передвигаться на четвереньках, исследуя пространство", ageRange: "7-10 мес", minAge: 7, maxAge: 10 },
      { id: 5, category: "physical", title: "Стоит с опорой", description: "Встает и стоит, держась за мебель или руки взрослого", ageRange: "9-12 мес", minAge: 9, maxAge: 12 },
      { id: 6, category: "physical", title: "Первые шаги", description: "Делает самостоятельные шаги без поддержки", ageRange: "10-15 мес", minAge: 10, maxAge: 15 },
      { id: 7, category: "cognitive", title: "Фокусирует взгляд", description: "Следит глазами за движущимися объектами и лицами", ageRange: "1-3 мес", minAge: 1, maxAge: 3 },
      { id: 8, category: "cognitive", title: "Узнает родителей", description: "Различает знакомые и незнакомые лица, реагирует на маму и папу", ageRange: "3-5 мес", minAge: 3, maxAge: 5 },
      { id: 9, category: "cognitive", title: "Исследует игрушки", description: "Тянется к предметам, хватает их и изучает руками и ртом", ageRange: "4-8 мес", minAge: 4, maxAge: 8 },
      { id: 10, category: "cognitive", title: "Постоянство объекта", description: "Понимает, что предметы существуют, даже когда их не видно", ageRange: "8-12 мес", minAge: 8, maxAge: 12 },
      { id: 11, category: "cognitive", title: "Решает простые задачи", description: "Достает игрушку из-под одеяла, понимает причинно-следственные связи", ageRange: "10-14 мес", minAge: 10, maxAge: 14 },
      { id: 12, category: "cognitive", title: "Первые слова", description: "Произносит осознанные слова и понимает простые команды", ageRange: "12-18 мес", minAge: 12, maxAge: 18 },
      { id: 13, category: "emotional", title: "Улыбается в ответ", description: "Социальная улыбка при виде знакомых лиц", ageRange: "2-3 мес", minAge: 2, maxAge: 3 },
      { id: 14, category: "emotional", title: "Смеется", description: "Звонкий смех в ответ на игры и взаимодействие", ageRange: "3-5 мес", minAge: 3, maxAge: 5 },
      { id: 15, category: "emotional", title: "Привязанность", description: "Проявляет явное предпочтение к близким людям", ageRange: "6-9 мес", minAge: 6, maxAge: 9 },
      { id: 16, category: "emotional", title: "Тревога разлуки", description: "Плачет, когда мама уходит — нормальный этап развития", ageRange: "8-12 мес", minAge: 8, maxAge: 12 },
      { id: 17, category: "emotional", title: "Проявляет эмоции", description: "Выражает радость, гнев и разочарование через мимику и звуки", ageRange: "10-14 мес", minAge: 10, maxAge: 14 },
      { id: 18, category: "emotional", title: "Стремится к независимости", description: "Хочет делать вещи самостоятельно", ageRange: "12-18 мес", minAge: 12, maxAge: 18 },
    ],
    en: [
      { id: 1, category: "physical", title: "Holds head steady", description: "Starts holding the head while on the tummy, strengthening neck muscles", ageRange: "2-4 mo", minAge: 2, maxAge: 4 },
      { id: 2, category: "physical", title: "Rolls over", description: "Rolls from back to tummy and back", ageRange: "4-6 mo", minAge: 4, maxAge: 6 },
      { id: 3, category: "physical", title: "Sits with support", description: "Can sit with light support, strengthening back muscles", ageRange: "5-7 mo", minAge: 5, maxAge: 7 },
      { id: 4, category: "physical", title: "Crawls", description: "Starts moving on all fours, exploring the space", ageRange: "7-10 mo", minAge: 7, maxAge: 10 },
      { id: 5, category: "physical", title: "Stands with support", description: "Stands while holding furniture or an adult’s hands", ageRange: "9-12 mo", minAge: 9, maxAge: 12 },
      { id: 6, category: "physical", title: "First steps", description: "Takes steps independently without support", ageRange: "10-15 mo", minAge: 10, maxAge: 15 },
      { id: 7, category: "cognitive", title: "Focuses gaze", description: "Tracks moving objects and faces with the eyes", ageRange: "1-3 mo", minAge: 1, maxAge: 3 },
      { id: 8, category: "cognitive", title: "Recognizes parents", description: "Distinguishes familiar and unfamiliar faces", ageRange: "3-5 mo", minAge: 3, maxAge: 5 },
      { id: 9, category: "cognitive", title: "Explores toys", description: "Reaches for objects and explores them with hands and mouth", ageRange: "4-8 mo", minAge: 4, maxAge: 8 },
      { id: 10, category: "cognitive", title: "Object permanence", description: "Understands objects exist even when out of sight", ageRange: "8-12 mo", minAge: 8, maxAge: 12 },
      { id: 11, category: "cognitive", title: "Solves simple tasks", description: "Finds a toy under a blanket and learns cause-and-effect", ageRange: "10-14 mo", minAge: 10, maxAge: 14 },
      { id: 12, category: "cognitive", title: "First words", description: "Says meaningful words and understands simple commands", ageRange: "12-18 mo", minAge: 12, maxAge: 18 },
      { id: 13, category: "emotional", title: "Smiles back", description: "Social smile when seeing familiar faces", ageRange: "2-3 mo", minAge: 2, maxAge: 3 },
      { id: 14, category: "emotional", title: "Laughs", description: "Laughs in response to play and interaction", ageRange: "3-5 mo", minAge: 3, maxAge: 5 },
      { id: 15, category: "emotional", title: "Attachment", description: "Shows clear preference for close people", ageRange: "6-9 mo", minAge: 6, maxAge: 9 },
      { id: 16, category: "emotional", title: "Separation anxiety", description: "Cries when mom leaves — a normal stage", ageRange: "8-12 mo", minAge: 8, maxAge: 12 },
      { id: 17, category: "emotional", title: "Shows emotions", description: "Expresses joy, anger, and frustration through sounds and facial cues", ageRange: "10-14 mo", minAge: 10, maxAge: 14 },
      { id: 18, category: "emotional", title: "Independence", description: "Wants to do things independently", ageRange: "12-18 mo", minAge: 12, maxAge: 18 },
    ],
    uz: [
      { id: 1, category: "physical", title: "Boshini ushlab turadi", description: "Qorinda yotganda boshini ushlab turishni boshlaydi", ageRange: "2-4 oy", minAge: 2, maxAge: 4 },
      { id: 2, category: "physical", title: "Ag'dariladi", description: "Orqasidan qoriniga va qayta ag'dariladi", ageRange: "4-6 oy", minAge: 4, maxAge: 6 },
      { id: 3, category: "physical", title: "Yordam bilan o'tiradi", description: "Yengil yordam bilan o'tira oladi", ageRange: "5-7 oy", minAge: 5, maxAge: 7 },
      { id: 4, category: "physical", title: "Emaklaydi", description: "To'rt oyoqda harakatlanishni boshlaydi", ageRange: "7-10 oy", minAge: 7, maxAge: 10 },
      { id: 5, category: "physical", title: "Tayanch bilan turadi", description: "Mebel yoki kattalar qo'llaridan ushlab turadi", ageRange: "9-12 oy", minAge: 9, maxAge: 12 },
      { id: 6, category: "physical", title: "Birinchi qadamlar", description: "Mustaqil qadamlar tashlaydi", ageRange: "10-15 oy", minAge: 10, maxAge: 15 },
      { id: 7, category: "cognitive", title: "Nigohni jamlaydi", description: "Harakatlanayotgan obyektlarga qaraydi", ageRange: "1-3 oy", minAge: 1, maxAge: 3 },
      { id: 8, category: "cognitive", title: "Ota-onani taniydi", description: "Tanish va notanish yuzlarni farqlaydi", ageRange: "3-5 oy", minAge: 3, maxAge: 5 },
      { id: 9, category: "cognitive", title: "O'yinchoqlarni o'rganadi", description: "Buyumlarga yetib boradi va qo'l-og'iz bilan o'rganadi", ageRange: "4-8 oy", minAge: 4, maxAge: 8 },
      { id: 10, category: "cognitive", title: "Obyekt doimiyligi", description: "Ko'rinmasa ham buyumlar mavjudligini tushunadi", ageRange: "8-12 oy", minAge: 8, maxAge: 12 },
      { id: 11, category: "cognitive", title: "Oddiy masalalar", description: "O'yinchoqni yopiq joydan topadi", ageRange: "10-14 oy", minAge: 10, maxAge: 14 },
      { id: 12, category: "cognitive", title: "Birinchi so'zlar", description: "Ma'noli so'zlarni aytadi va oddiy buyruqlarni tushunadi", ageRange: "12-18 oy", minAge: 12, maxAge: 18 },
      { id: 13, category: "emotional", title: "Javob tabassumi", description: "Tanish yuzlarni ko'rganda tabassum", ageRange: "2-3 oy", minAge: 2, maxAge: 3 },
      { id: 14, category: "emotional", title: "Kuladi", description: "O'yinlarga javoban kuladi", ageRange: "3-5 oy", minAge: 3, maxAge: 5 },
      { id: 15, category: "emotional", title: "Bog'lanish", description: "Yaqin odamlarga ko'proq moyillik", ageRange: "6-9 oy", minAge: 6, maxAge: 9 },
      { id: 16, category: "emotional", title: "Ajralish tashvishi", description: "Ona ketganda yig'laydi — bu normal bosqich", ageRange: "8-12 oy", minAge: 8, maxAge: 12 },
      { id: 17, category: "emotional", title: "Hissiyotlarni bildiradi", description: "Quvonch va xafalikni mimika va tovushlar orqali ko'rsatadi", ageRange: "10-14 oy", minAge: 10, maxAge: 14 },
      { id: 18, category: "emotional", title: "Mustaqillik", description: "Ishlarni o'zi bajarishni xohlaydi", ageRange: "12-18 oy", minAge: 12, maxAge: 18 },
    ],
  };

  return data[lang] || data.en;
}

const achievementTitles = {
  ru: {
    1: "Держит голову",
    2: "Хватает игрушки",
    3: "Переворачивается",
    4: "Сидит без поддержки",
    5: "Ползает",
    6: "Встает с опорой",
    7: "Делает первые шаги",
    8: "Следит за объектами",
    9: "Узнает родителей",
    10: "Реагирует на имя",
    11: "Играет в 'ку-ку'",
    12: "Понимает 'нет'",
    13: "Говорит первые слова",
    14: "Социальная улыбка",
    15: "Смеется",
    16: "Показывает привязанность",
    17: "Тревога при разлуке",
    18: "Выражает эмоции",
  },
  en: {
    1: "Holds head steady",
    2: "Grasps toys",
    3: "Rolls over",
    4: "Sits without support",
    5: "Crawls",
    6: "Stands with support",
    7: "First steps",
    8: "Tracks objects",
    9: "Recognizes parents",
    10: "Responds to name",
    11: "Plays peekaboo",
    12: "Understands 'no'",
    13: "First words",
    14: "Social smile",
    15: "Laughs",
    16: "Shows attachment",
    17: "Separation anxiety",
    18: "Shows emotions",
  },
  uz: {
    1: "Boshini ushlab turadi",
    2: "O'yinchoqni ushlaydi",
    3: "Ag'dariladi",
    4: "Yordamsiz o'tiradi",
    5: "Emaklaydi",
    6: "Tayanch bilan turadi",
    7: "Birinchi qadamlar",
    8: "Obyektlarni kuzatadi",
    9: "Ota-onani taniydi",
    10: "Ismiga javob beradi",
    11: "Ko'k-ko o'ynaydi",
    12: "'Yo'q'ni tushunadi",
    13: "Birinchi so'zlar",
    14: "Ijtimoiy tabassum",
    15: "Kuladi",
    16: "Bog'lanishni ko'rsatadi",
    17: "Ajralish tashvishi",
    18: "Hissiyotlarni bildiradi",
  },
} as const;

export function getAchievementTitle(lang: Lang, id: number, fallback: string) {
  const map = achievementTitles[lang] || achievementTitles.en;
  return map[id as keyof typeof map] || fallback;
}

export function getCategoryLabel(lang: Lang, category: "physical" | "cognitive" | "emotional") {
  const map = {
    ru: { physical: "Физическое", cognitive: "Когнитивное", emotional: "Эмоциональное" },
    en: { physical: "Physical", cognitive: "Cognitive", emotional: "Emotional" },
    uz: { physical: "Jismoniy", cognitive: "Kognitiv", emotional: "Hissiy" },
  };

  return map[lang]?.[category] || map.en[category];
}

export type OnboardingProfile = {
  goal: "sleep" | "feeding" | "development" | "safety";
  focus: "motor" | "speech" | "emotional" | "routine";
  experience: "first" | "experienced";
};

export function getPersonalRecommendations(lang: Lang, profile: OnboardingProfile) {
  const data = {
    ru: {
      title: messages.ru["plan.title"],
      subtitle: messages.ru["plan.subtitle"],
      goal: {
        sleep: messages.ru["plan.goal.sleep"],
        feeding: messages.ru["plan.goal.feeding"],
        development: messages.ru["plan.goal.development"],
        safety: messages.ru["plan.goal.safety"],
      },
      focus: {
        motor: messages.ru["plan.focus.motor"],
        speech: messages.ru["plan.focus.speech"],
        emotional: messages.ru["plan.focus.emotional"],
        routine: messages.ru["plan.focus.routine"],
      },
      experience: {
        first: messages.ru["plan.experience.first"],
        experienced: messages.ru["plan.experience.experienced"],
      },
    },
    en: {
      title: messages.en["plan.title"],
      subtitle: messages.en["plan.subtitle"],
      goal: {
        sleep: messages.en["plan.goal.sleep"],
        feeding: messages.en["plan.goal.feeding"],
        development: messages.en["plan.goal.development"],
        safety: messages.en["plan.goal.safety"],
      },
      focus: {
        motor: messages.en["plan.focus.motor"],
        speech: messages.en["plan.focus.speech"],
        emotional: messages.en["plan.focus.emotional"],
        routine: messages.en["plan.focus.routine"],
      },
      experience: {
        first: messages.en["plan.experience.first"],
        experienced: messages.en["plan.experience.experienced"],
      },
    },
    uz: {
      title: messages.uz["plan.title"],
      subtitle: messages.uz["plan.subtitle"],
      goal: {
        sleep: messages.uz["plan.goal.sleep"],
        feeding: messages.uz["plan.goal.feeding"],
        development: messages.uz["plan.goal.development"],
        safety: messages.uz["plan.goal.safety"],
      },
      focus: {
        motor: messages.uz["plan.focus.motor"],
        speech: messages.uz["plan.focus.speech"],
        emotional: messages.uz["plan.focus.emotional"],
        routine: messages.uz["plan.focus.routine"],
      },
      experience: {
        first: messages.uz["plan.experience.first"],
        experienced: messages.uz["plan.experience.experienced"],
      },
    },
  };

  const dict = data[lang] || data.en;
  const items = [
    dict.goal[profile.goal],
    dict.focus[profile.focus],
    dict.experience[profile.experience],
  ].filter(Boolean);

  return {
    title: dict.title,
    subtitle: dict.subtitle,
    items,
  };
}
