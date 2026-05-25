export const requiredRule = (message: string = "Поле обязательно") => [
  {
    required: true,
    message,
  },
];

export const passwordRules = [
  ...requiredRule(),
  { min: 8, message: "Минимум 8 символов" },
  { max: 128, message: "Максимум 128 символов" },
  {
    pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/,
    message:
      "Пароль должен содержать заглавную букву, строчную, цифру и спецсимвол",
  },
];
