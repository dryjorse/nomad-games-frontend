import type { Rule } from "antd/es/form";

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
    pattern: /[a-z]/,
    message: "Пароль должен содержать строчную букву",
  },
  {
    pattern: /[A-Z]/,
    message: "Пароль должен содержать заглавную букву",
  },
  {
    pattern: /\d/,
    message: "Пароль должен содержать цифру",
  },
  {
    pattern: /[\W_]/,
    message: "Пароль должен содержать спецсимвол",
  },
  {
    pattern: /^[\x20-\x7E]+$/,
    message: "Пароль должен содержать только латинские символы",
  },
];

export const emailRules: Rule[] = [
  ...requiredRule("Email обязателен"),
  {
    type: "email",
    message: "Некорректный email адрес",
  },
  {
    max: 254,
    message: "Максимальная длина email 254 символа",
  },
];
