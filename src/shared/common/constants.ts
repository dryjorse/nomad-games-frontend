export const BASE_URL = import.meta.env.VITE_API_URL;

export const LANG_COOKIE = "NEXT_LOCALE";
export const defaultLocale = "ky";

export const REFRESH_TOKEN = "toguz-korgool-refresh-token";
export const ACCESS_TOKEN = "toguz-korgool-access-token";

export const MESSAGES = {
  LOGGED_IN: "Пользователь успешно вошел в систему",
  REGISTERED: "Пользователь успешно зарегистрирован",
} as const;

export const ERROR_MESSAGES = {
  INVALID_CREDENTIALS: "Неверные учетные данные",
  USER_NOT_FOUND: "Пользователь не найден",
} as const;
