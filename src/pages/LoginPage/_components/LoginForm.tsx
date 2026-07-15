import type { ILoginUserDTO } from "@/api/_ApiTypes/_types";
import { useLogin } from "@/modules/auth/model/auth.api";
import {
  passwordRules,
  usernameRules,
} from "@/shared/common/helpers/validation.helpers";
import { getAuthRedirect, PATH } from "@/shared/common/path";
import { Button } from "@/shared/ui/Button";
import { FormItem } from "@/shared/ui/FormItem";
import { Input } from "@/shared/ui/Input";
import { Form } from "antd";
import { useForm } from "antd/es/form/Form";
import type { FC } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

export const LoginForm: FC = () => {
  const [form] = useForm<ILoginUserDTO>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const { mutateAsync: login, isPending } = useLogin();

  const onSubmit = async (values: ILoginUserDTO) => {
    await login(values);
    navigate(getAuthRedirect(searchParams), { replace: true });
  };
  return (
    <Form
      layout="vertical"
      form={form}
      onFinish={onSubmit}
      className="w-full"
      validateTrigger="onSubmit"
    >
      <FormItem
        name="username"
        rules={usernameRules}
        label="Введите свой логин"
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
        loading={isPending}
        className="mt-6 w-full text-black!"
      >
        Войти
      </Button>
    </Form>
  );
};
