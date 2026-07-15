import type { IForgotPasswordDTO } from "@/api/_ApiTypes/_types";
import { useForgotPassword } from "@/modules/auth/model/auth.api";
import { formatSeconds } from "@/shared/common/helpers/helpers";
import { emailRules } from "@/shared/common/helpers/validation.helpers";
import { useCountdown } from "@/shared/hooks/useCountdown";
import { Button } from "@/shared/ui/Button";
import { FormItem } from "@/shared/ui/FormItem";
import { Input } from "@/shared/ui/Input";
import { Form } from "antd";
import { useForm } from "antd/es/form/Form";
import { useState, type FC } from "react";

const RESEND_TIMEOUT_SECONDS = 60;

export const ForgotPasswordForm: FC = () => {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { secondsLeft, isRunning, start } = useCountdown();
  const [form] = useForm<IForgotPasswordDTO>();
  const { mutateAsync: forgotPassword, isPending } = useForgotPassword();

  const onSubmit = async (values: IForgotPasswordDTO) => {
    await forgotPassword(values);
    setSentTo(values.email);
    start(RESEND_TIMEOUT_SECONDS);
  };

  const resend = async () => {
    if (!sentTo) return;

    await forgotPassword({ email: sentTo });
    start(RESEND_TIMEOUT_SECONDS);
  };

  return (
    <div className="container-custom pt-22.5">
      <h1 className="title text-center text-[18px]">
        {sentTo ? "Подтверждение почты" : "Забыли пароль?"}
      </h1>
      {sentTo ? (
        <>
          <p className="text-muted-foreground my-5 text-center leading-[140%]">
            Мы отправили письмо на вашу электронную почту. Перейдите в свой
            почтовый ящик и нажмите на ссылку в письме, чтобы подтвердить
          </p>
          <button
            type="button"
            disabled={isRunning || isPending}
            onClick={resend}
            className="text-blue-dark disabled:text-muted-foreground animate-def mx-auto block text-center font-medium"
          >
            {isRunning
              ? `Запросить письмо повторно через ${formatSeconds(secondsLeft)}`
              : "Запросить письмо повторно"}
          </button>
        </>
      ) : (
        <Form
          form={form}
          layout="vertical"
          onFinish={onSubmit}
          validateTrigger="onSubmit"
        >
          <FormItem
            name="email"
            rules={emailRules}
            label="Электронная почта"
            className="my-5!"
          >
            <Input />
          </FormItem>
          <Button
            color="#eda700"
            type="primary"
            htmlType="submit"
            className="w-full"
            loading={isPending}
          >
            Отправить ссылку
          </Button>
        </Form>
      )}
    </div>
  );
};
