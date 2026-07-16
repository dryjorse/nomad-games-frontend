export const BASE_URL = import.meta.env.VITE_API_URL;

export const LANG_COOKIE = "NEXT_LOCALE";
export const defaultLocale = "ky";

export const REFRESH_TOKEN = "toguz-korgool-refresh-token";
export const ACCESS_TOKEN = "toguz-korgool-access-token";

export const MESSAGES = {
  LOGGED_IN: "Вы успешно вошли в систему",
  REGISTERED: "Вы успешно зарегистрировались",
  PROFILE_UPDATED: "Профиль успешно обновлен",
  AVATAR_UPDATED: "Аватарка успешно обновлена",
  INVITE_SENT: "Приглашение отправлено",
  FRIEND_REQUEST_SENT: "Запрос на дружбу отправлен",
  KICKED_FROM_ROOM: "Вас выгнали из комнаты",
  LINK_COPIED: "Ссылка скопирована",
  PASSWORD_CHANGED: "Пароль успешно изменен",
} as const;

export const ERROR_MESSAGES = {
  BAD_REQUEST: "Некорректный запрос",
  UNAUTHORIZED: "Требуется авторизация",
  FORBIDDEN: "Доступ запрещён",
  NOT_FOUND: "Ресурс не найден",
  CONFLICT: "Конфликт запроса",
  VALIDATION_ERROR: "Ошибка валидации данных",
  INTERNAL_ERROR: "Внутренняя ошибка сервера",

  INVALID_CREDENTIALS: "Неверные учетные данные",
  EMAIL_EXISTS: "Пользователь с таким email уже существует",
  USERNAME_EXISTS: "Пользователь с таким именем уже существует",
  INVALID_TOKEN: "Неверный токен",
  INVALID_RESET_TOKEN: "Недействительный или просроченный токен восстановления",
  SAME_PASSWORD: "Новый пароль не должен совпадать с предыдущим",
  USER_NOT_FOUND: "Пользователь не найден",

  CURRENT_PASSWORD_REQUIRED: "Укажите текущий пароль",
  INVALID_CURRENT_PASSWORD: "Неверный текущий пароль",
  FILE_REQUIRED: "Файл не загружен",
  INVALID_FILE_TYPE: "Допустимы только изображения",

  ALREADY_IN_QUEUE: "Вы уже находитесь в очереди",
  NOT_IN_QUEUE: "Вы не находитесь в очереди",
  NO_PLAYERS_IN_QUEUE: "Не найдено игроков в очереди",

  ALREADY_IN_GAME: "Вы уже участвуете в игре",
  GAME_NOT_FOUND: "Игра не найдена",
  ROOM_NOT_FOUND: "Комната не найдена",
  OPEN_GAME_NOT_FOUND: "Открытая игра не найдена",
  NO_OPEN_GAME: "У вас нет открытой игры",
  ACTIVE_GAME_NOT_FOUND: "Активная игра не найдена",
  GAME_ALREADY_STARTED: "Игра уже началась",
  GAME_ALREADY_FINISHED: "Игра уже завершилась",
  GAME_FULL: "Игра заполнена",
  GAME_NOT_EDITABLE: "Игру нельзя редактировать после начала",
  NOT_GAME_OWNER: "Вы не являетесь создателем игры",
  SECOND_PLAYER_MISSING: "Второй игрок отсутствует",
  OPPONENT_MISSING: "Соперник отсутствует",
  FRIEND_NOT_FOUND: "Друг не найден",
  NOT_IN_FRIENDS: "Игрок не найден в вашем списке друзей",
  FRIEND_ALREADY_IN_GAME: "Друг уже находится в игре",
  NOT_YOUR_TURN: "Не ваш ход",
  CANNOT_SELECT_ACE_CELL: "Нельзя выбрать ячейку с тузом",
  CANNOT_SELECT_EMPTY_CELL: "Нельзя выбрать пустую ячейку",
  DRAW_ALREADY_REQUESTED: "Вы уже отправили запрос на ничью",
  DRAW_NOT_REQUESTED: "Соперник не запрашивал ничью",

  CANNOT_FRIEND_SELF: "Нельзя отправлять запрос на дружбу самому себе",
  ALREADY_FRIENDS: "Вы уже друзья",
  FRIEND_REQUEST_ALREADY_SENT: "Запрос на дружбу уже отправлен",
  FRIEND_REQUEST_NOT_FOUND: "Запрос на дружбу не был отправлен",
} as const;
