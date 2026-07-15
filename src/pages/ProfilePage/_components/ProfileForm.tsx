import type { IUpdateProfileDTO } from "@/api/_ApiTypes/_types";
import {
  useEditProfile,
  useProfile,
} from "@/modules/profile/model/profile.api";
import { ERROR_MESSAGES } from "@/shared/common/constants";
import {
  emailRules,
  usernameRules,
} from "@/shared/common/helpers/validation.helpers";
import type { IRequestError } from "@/shared/common/types";
import { Button } from "@/shared/ui/Button";
import { FormItem } from "@/shared/ui/FormItem";
import { Input } from "@/shared/ui/Input";
import { Form } from "antd";
import { useForm } from "antd/es/form/Form";
import { useEffect, type FC } from "react";
import { AvatarUpload } from "./AvatarUpload";

interface IForm {
  email: string;
  username: string;
}

const ERRORS_FOR_INPUTS = {
  EMAIL_EXISTS: "email",
  USERNAME_EXISTS: "username",
} satisfies Partial<Record<keyof typeof ERROR_MESSAGES, keyof IForm>>;

export const ProfileForm: FC = () => {
  const [form] = useForm<IForm>();
  const { data: profile } = useProfile();

  const { mutateAsync: editProfile, isPending } = useEditProfile();

  useEffect(() => {
    if (profile)
      form.setFieldsValue({
        email: profile.email,
        username: profile.username,
      });
  }, [profile, form]);

  const onSubmit = async (values: IForm) => {
    const body: IUpdateProfileDTO = {};
    if (values.email !== profile?.email) body.email = values.email;
    if (values.username !== profile?.username) body.username = values.username;

    try {
      await editProfile(body);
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
      form={form}
      layout="vertical"
      validateTrigger="onSubmit"
      onFinish={onSubmit}
    >
      <h1 className="title">Профиль</h1>
      <FormItem className="my-6!">
        <AvatarUpload ava={profile?.ava} />
      </FormItem>
      <FormItem
        name="email"
        label="Электронная почта"
        rules={emailRules}
        className="mb-2!"
      >
        <Input />
      </FormItem>
      <FormItem
        name="username"
        label="Логин"
        rules={usernameRules}
        className="mb-4!"
      >
        <Input />
      </FormItem>
      <FormItem shouldUpdate noStyle>
        {() => {
          const values = form.getFieldsValue();
          const isUnchanged =
            values.email === profile?.email &&
            values.username === profile?.username;

          return (
            <Button
              color="#eda700"
              type="primary"
              htmlType="submit"
              loading={isPending}
              disabled={isUnchanged}
              className="w-full text-black!"
            >
              Сохранить
            </Button>
          );
        }}
      </FormItem>
    </Form>
  );
};
