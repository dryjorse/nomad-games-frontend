import type { IRegisterDTO } from "@/api/_ApiTypes/_types";
import { useRegister } from "@/modules/auth/model/auth.api";
import { ERROR_MESSAGES } from "@/shared/common/constants";
import {
  confirmPasswordRules,
  emailRules,
  passwordRules,
  usernameRules,
} from "@/shared/common/helpers/validation.helpers";
import { getAuthRedirect, PATH } from "@/shared/common/path";
import type { IRequestError } from "@/shared/common/types";
import { Button } from "@/shared/ui/Button";
import { FormItem } from "@/shared/ui/FormItem";
import { Input } from "@/shared/ui/Input";
import { Form } from "antd";
import { useForm } from "antd/es/form/Form";
import type { FC } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

interface IForm extends IRegisterDTO {
  confirmPassword: string;
}

const ERRORS_FOR_INPUTS = {
  EMAIL_EXISTS: "email",
  USERNAME_EXISTS: "username",
} satisfies Partial<Record<keyof typeof ERROR_MESSAGES, keyof IRegisterDTO>>;

export const RegisterForm: FC = () => {
  const [form] = useForm<IForm>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const { mutateAsync: register, isPending } = useRegister();

  const onSubmit = async ({ confirmPassword, ...values }: IForm) => {
    try {
      await register(values);
      navigate(getAuthRedirect(searchParams), { replace: true });
    } catch (e) {
      const code = (e as IRequestError).response.data.code;

      if (code in ERRORS_FOR_INPUTS)
        form.setFields([
          {
            name: ERRORS_FOR_INPUTS[code as keyof typeof ERRORS_FOR_INPUTS],
            errors: [ERROR_MESSAGES[code]],
          },
        ]);
    }
  };

  return (
    <Form
      layout="vertical"
      form={form}
      className="w-full"
      onFinish={onSubmit}
      validateTrigger="onSubmit"
    >
      <FormItem name="email" label="Электронная почта" rules={emailRules}>
        <Input />
      </FormItem>
      <FormItem name="username" label="Придумайте логин" rules={usernameRules}>
        <Input />
      </FormItem>
      <FormItem name="password" label="Придумайте пароль" rules={passwordRules}>
        <Input.Password />
      </FormItem>
      <FormItem
        name="confirmPassword"
        label="Подтвердите пароль"
        rules={confirmPasswordRules()}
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
