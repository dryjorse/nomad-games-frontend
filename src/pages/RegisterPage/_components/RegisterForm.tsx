import type { IRegisterDTO } from "@/api/_ApiTypes/_types";
import { useRegister } from "@/modules/auth/model/auth.api";
import {
  emailRules,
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

export interface IForm extends IRegisterDTO {
  confirmPassword: string;
}

export const RegisterForm: FC = () => {
  const [form] = useForm<IForm>();

  const { mutateAsync: register, isPending } = useRegister();

  const onFinish = async ({ confirmPassword, ...values }: IForm) => {
    await register(values);
  };

  return (
    <Form
      layout="vertical"
      form={form}
      className="w-full"
      onFinish={onFinish}
      validateTrigger="onSubmit"
    >
      <FormItem name="email" label="Электронная почта" rules={emailRules}>
        <Input />
      </FormItem>
      <FormItem
        name="username"
        label="Придумайте логин"
        rules={[...requiredRule(), { min: 3, message: "Минимум 3 символов" }]}
      >
        <Input />
      </FormItem>
      <FormItem name="password" label="Придумайте пароль" rules={passwordRules}>
        <Input.Password />
      </FormItem>
      <FormItem
        name="confirmPassword"
        label="Подтвердите пароль"
        rules={[
          ...requiredRule(),
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue("password") === value) {
                return Promise.resolve();
              }
              return Promise.reject(new Error("Пароли не совпадают"));
            },
          }),
        ]}
      >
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
        loading={isPending}
        className="mt-6 w-full text-black!"
      >
        Зарегистрироваться
      </Button>
    </Form>
  );
};
