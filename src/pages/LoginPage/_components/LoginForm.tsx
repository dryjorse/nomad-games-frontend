import {
  passwordRules,
  requiredRule,
} from "@/shared/common/helpers/validation.helpers";
import { PATH } from "@/shared/common/path";
import { Button } from "@/shared/ui/Button";
import { FormItem } from "@/shared/ui/FormItem";
import { Input } from "@/shared/ui/Input";
import { Form } from "antd";
import { useForm } from "antd/es/form/Form";
import type { FC } from "react";
import { Link } from "react-router-dom";

interface LoginFormValues {
  login: string;
  password: string;
}

export const LoginForm: FC = () => {
  const [form] = useForm<LoginFormValues>();

  const onFinish = (values: LoginFormValues) => {
    console.log(values);
  };

  return (
    <Form layout="vertical" form={form} onFinish={onFinish} className="w-full">
      <FormItem
        name="login"
        label="Введите свой логин"
        rules={[...requiredRule(), { min: 3, message: "Минимум 3 символов" }]}
      >
        <Input />
      </FormItem>
      <FormItem name="password" label="Ваш пароль" rules={passwordRules}>
        <Input.Password />
      </FormItem>
      <Link
        to={PATH.FORGOT_PASSWORD}
        className="text-blue-dark! ml-auto block w-fit font-medium"
      >
        Забыли пароль?
      </Link>
      <Button
        color="#eda700"
        type="primary"
        htmlType="submit"
        className="mt-6 w-full text-black!"
      >
        Войти
      </Button>
    </Form>
  );
};
