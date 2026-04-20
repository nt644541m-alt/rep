import { z } from "zod";

const strictObject = (shape) => z.object(shape).strict();

const imageDataSchema = z
  .string()
  .trim()
  .max(200000, "Изображение слишком большое")
  .refine((value) => value.startsWith("data:image/"), "Разрешены только изображения");

const optionalImageDataSchema = () => imageDataSchema.nullable().optional();

export const babySchema = strictObject({
  name: z.string().trim().min(1, "Введите имя").max(100, "Слишком длинное имя"),
  birthDate: z.string().trim(),
});

export const achievementUpdateSchema = strictObject({
  completed: z.boolean(),
});

export const settingsSchema = strictObject({
  language: z.enum(["ru", "en", "uz"]),
  fontScale: z.number().min(1).max(1.25),
  highContrast: z.boolean(),
  reduceMotion: z.boolean(),
  activeChildId: z.number().int().positive().nullable(),
});

export const adminLoginSchema = strictObject({
  username: z.string().trim().min(1).max(100),
  password: z.string().trim().min(1).max(100),
});

export const authRegisterSchema = strictObject({
  name: z.string().trim().min(2, "Укажите ваше имя").max(100, "Имя слишком длинное"),
  login: z
    .string()
    .trim()
    .min(3, "Логин должен быть не короче 3 символов")
    .max(40, "Логин слишком длинный")
    .regex(
      /^[a-zA-Z0-9_.-]+$/,
      "В логине можно использовать только буквы, цифры, точку, дефис и нижнее подчеркивание"
    ),
  password: z
    .string()
    .min(6, "Пароль должен быть не короче 6 символов")
    .max(100, "Пароль слишком длинный"),
});

export const authLoginSchema = strictObject({
  login: z.string().trim().min(1, "Введите логин").max(40),
  password: z.string().trim().min(1, "Введите пароль").max(100),
});

export const onboardingSchema = strictObject({
  goal: z.enum(["sleep", "feeding", "development", "safety"]),
  focus: z.enum(["motor", "speech", "emotional", "routine"]),
  experience: z.enum(["first", "experienced"]),
});

export const childSchema = strictObject({
  name: z.string().trim().min(1, "Введите имя").max(100, "Слишком длинное имя"),
  birthDate: z.string().trim(),
});

export const diaryEntrySchema = strictObject({
  childId: z.number().int().positive(),
  date: z.string().trim(),
  note: z.string().trim().min(1).max(1000),
  photoData: optionalImageDataSchema(),
});

export const diaryUpdateSchema = strictObject({
  note: z.string().trim().min(1).max(1000),
  photoData: optionalImageDataSchema(),
});

export const growthRecordSchema = strictObject({
  childId: z.number().int().positive(),
  date: z.string().trim(),
  weightKg: z.number().min(0.5).max(30).optional().nullable(),
  heightCm: z.number().min(30).max(120).optional().nullable(),
  temperatureC: z.number().min(34).max(43).optional().nullable(),
  feedingsCount: z.number().int().min(0).max(30).optional().nullable(),
  stoolNote: z.string().trim().max(300, "Слишком длинное описание стула").optional().nullable(),
  symptomsNote: z.string().trim().max(500, "Слишком длинное описание симптомов").optional().nullable(),
});

export const growthUpdateSchema = strictObject({
  date: z.string().trim().optional(),
  weightKg: z.number().min(0.5).max(30).optional().nullable(),
  heightCm: z.number().min(30).max(120).optional().nullable(),
  temperatureC: z.number().min(34).max(43).optional().nullable(),
  feedingsCount: z.number().int().min(0).max(30).optional().nullable(),
  stoolNote: z.string().trim().max(300, "Слишком длинное описание стула").optional().nullable(),
  symptomsNote: z.string().trim().max(500, "Слишком длинное описание симптомов").optional().nullable(),
});

export const adviceEntrySchema = strictObject({
  language: z.enum(["ru", "en", "uz"]),
  group: z.enum(["infant", "toddler", "general"]),
  text: z.string().trim().min(1).max(280),
});

export const adviceUpdateSchema = strictObject({
  text: z.string().trim().min(1).max(280),
});

export const profileUpdateSchema = strictObject({
  name: z.string().trim().min(2, "Укажите ваше имя").max(100, "Имя слишком длинное"),
  photoData: optionalImageDataSchema(),
});

export const photoUpdateSchema = strictObject({
  photoData: optionalImageDataSchema(),
});
