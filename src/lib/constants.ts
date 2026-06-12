export const MAX_PHOTOS = 5;
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export const GENDER_LABELS: Record<string, string> = {
  MALE: "Мужской",
  FEMALE: "Женский",
  OTHER: "Другой",
};

export const NAV_ITEMS = [
  { href: "/feed", label: "Лента", icon: "heart" },
  { href: "/search", label: "Поиск", icon: "search" },
  { href: "/matches", label: "Совпадения", icon: "users" },
  { href: "/profile", label: "Профиль", icon: "user" },
  { href: "/settings", label: "Настройки", icon: "settings" },
] as const;
