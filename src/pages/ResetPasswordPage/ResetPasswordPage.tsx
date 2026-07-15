import { RequireAuth } from "@/app/AppRouter";
import {
  useEditProfile,
  useProfile,
} from "@/modules/profile/model/profile.api";
import {
  confirmPasswordRules,
  notSameAsPasswordRule,
  passwordRules,
} from "@/shared/common/helpers/validation.helpers";
import { ERROR_MESSAGES } from "@/shared/common/constants";
import type { IRequestError } from "@/shared/common/types";
import { FormItem } from "@/shared/ui/FormItem";
import { Form } from "antd";
import { useForm } from "antd/es/form/Form";
import type { FC } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Input } from "@/shared/ui/Input";
import { Button } from "@/shared/ui/Button";
import { useResetPassword } from "@/modules/auth/model/auth.api";
import { PATH } from "@/shared/common/path";
import type { IUpdateProfileDTO } from "@/api/_ApiTypes/_types";

export const ResetPasswordPage: FC = () => {
  const { data: profile } = useProfile();
  const [searchParams] = useSearchParams();
  const [form] = useForm();
  const navigate = useNavigate();

  const { mutateAsync: resetPassword, isPending: isResettingPassword } =
    useResetPassword();

  const { mutateAsync: editProfile, isPending: isEditingProfile } =
    useEditProfile();

  const token = searchParams.get("token");

  const onSubmit = async (values: IUpdateProfileDTO) => {
    try {
      if (token) {
        await resetPassword({
          token: token,
          password: values.newPassword!,
        });

        navigate(PATH.LOGIN, { replace: true });
      } else {
        await editProfile({
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        });

        navigate(PATH.PROFILE, { replace: true });
      }
    } catch (e) {
      const code = (e as IRequestError).response.data.code;

      if (code === "SAME_PASSWORD")
        form.setFields([
          { name: "newPassword", errors: [ERROR_MESSAGES.SAME_PASSWORD] },
        ]);
    }
  };

  return (
    <RequireAuth isAuthorized={!!profile || !!token}>
      <div className="container-custom pt-12">
        <h1 className="title text-center text-[18px]">
          {token ? "Восстановление пароля" : "Смена пароля"}
        </h1>

        <Form
          form={form}
          layout="vertical"
          onFinish={onSubmit}
          validateTrigger="onSubmit"
          className="mt-5!"
        >
          {!token && (
            <FormItem
              name="currentPassword"
              label="Старый пароль"
              rules={passwordRules}
            >
              <Input.Password />
            </FormItem>
          )}
          <div>
            <FormItem
              name="newPassword"
              label="Придумайте пароль"
              rules={[...passwordRules, notSameAsPasswordRule()]}
              className="mb-1!"
            >
              <Input.Password />
            </FormItem>
            <div className="text-muted-foreground flex items-center gap-1 text-[11px] leading-[120%]">
              <img src="/icons/mark.svg" alt="Mark" className="h-4 w-4" />
              <span>
                Минимум 8 символов: заглавная буква, цифра и спецсимвол.
              </span>
            </div>
          </div>
          <FormItem
            name="confirmPassword"
            label="Повторите пароль"
            rules={confirmPasswordRules("newPassword")}
            className="my-5!"
          >
            <Input.Password />
          </FormItem>
          <Button
            color="#eda700"
            type="primary"
            htmlType="submit"
            className="w-full"
            loading={isResettingPassword || isEditingProfile}
          >
            Сохранить
          </Button>
        </Form>
      </div>
    </RequireAuth>
  );
};
