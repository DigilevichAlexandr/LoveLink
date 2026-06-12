import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("Некорректный email"),
  password: z
    .string()
    .min(6, "Пароль должен быть не менее 6 символов")
    .max(100, "Пароль слишком длинный"),
});

export const loginSchema = z.object({
  email: z.string().email("Некорректный email"),
  password: z.string().min(1, "Введите пароль"),
});

export const profileSchema = z.object({
  name: z.string().min(2, "Имя должно быть не менее 2 символов").max(50),
  age: z.coerce.number().min(18, "Минимальный возраст 18").max(100),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  city: z.string().min(2, "Укажите город").max(100),
  bio: z.string().max(500, "Описание не более 500 символов").optional(),
  interests: z.array(z.string().min(1).max(30)).max(10).optional(),
  avatar: z.string().optional(),
});

export const likeSchema = z.object({
  toUserId: z.string().min(1),
  action: z.enum(["like", "skip"]),
});

export const messageSchema = z.object({
  text: z
    .string()
    .min(1, "Сообщение не может быть пустым")
    .max(1000, "Сообщение слишком длинное"),
});

export const searchSchema = z.object({
  ageFrom: z.coerce.number().min(18).max(100).optional(),
  ageTo: z.coerce.number().min(18).max(100).optional(),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]).optional(),
  city: z.string().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Введите текущий пароль"),
  newPassword: z
    .string()
    .min(6, "Новый пароль должен быть не менее 6 символов")
    .max(100),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type LikeInput = z.infer<typeof likeSchema>;
export type MessageInput = z.infer<typeof messageSchema>;
export type SearchInput = z.infer<typeof searchSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
