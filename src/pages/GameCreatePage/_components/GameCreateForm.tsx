import { useOpenGame } from "@/modules/game/model/game.api";
import { formatPath, PATH } from "@/shared/common/path";
import { Button } from "@/shared/ui/Button";
import { Switch } from "antd";
import Form, { useForm } from "antd/es/form/Form";
import FormItem from "antd/es/form/FormItem";
import type { FC } from "react";
import { useNavigate } from "react-router-dom";

interface IForm {
  isPrivate: boolean;
  willFirstMove: boolean;
}

export const GameCreateForm: FC = () => {
  const [form] = useForm<IForm>();
  const { mutateAsync: openGame, isPending } = useOpenGame();
  const navigate = useNavigate();

  const onSubmit = async (values: IForm) => {
    const { id } = await openGame({
      visibility: values.isPrivate ? "PRIVATE" : "PUBLIC",
      role: values.willFirstMove ? "WHITE" : "BLACK",
    });

    navigate(formatPath(PATH.GAME, { id }), { replace: true });
  };

  return (
    <div className="container-custom flex">
      <Form
        form={form}
        layout="vertical"
        onFinish={onSubmit}
        validateTrigger="onSubmit"
        initialValues={{ isPrivate: false, willFirstMove: true }}
        className="flex min-h-[83vh] w-full flex-col justify-between gap-6"
      >
        <div>
          <h1 className="title">Создание комнаты</h1>
          <div className="mt-6 mb-4 flex items-center justify-between gap-4">
            <div>
              <h2 className="mb-0.5 text-[14px] font-medium">Частная</h2>
              <span className="text-muted-foreground text-[14px] leading-5">
                В частную комнату можно попасть только по приглашению
              </span>
            </div>
            <FormItem name="isPrivate" valuePropName="checked" noStyle>
              <Switch />
            </FormItem>
          </div>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-[14px] font-medium">Ходить первым</h2>
            <FormItem name="willFirstMove" valuePropName="checked" noStyle>
              <Switch />
            </FormItem>
          </div>
        </div>
        <Button
          color="#eda700"
          type="primary"
          htmlType="submit"
          loading={isPending}
        >
          Создать комнату
        </Button>
      </Form>
    </div>
  );
};
