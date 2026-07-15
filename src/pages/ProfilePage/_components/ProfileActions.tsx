import { useLogout } from "@/modules/auth/model/auth.api";
import { useDeleteAccount } from "@/modules/profile/model/profile.api";
import { ConfirmModal } from "@/shared/ui/ConfirmModal";
import { useState, type FC } from "react";
import { Link } from "react-router-dom";

type Action = "logout" | "delete";

export const ProfileActions: FC = () => {
  const [action, setAction] = useState<Action | null>(null);

  const logout = useLogout();
  const { mutateAsync: deleteAccount, isPending } = useDeleteAccount();

  const onConfirm = async () => {
    if (action === "delete") {
      await deleteAccount();
    }
    logout();
  };

  const config = {
    logout: {
      title: "Выход из аккаунта",
      description: "Вы уверены, что хотите выйти из аккаунта?",
      confirmText: "Выйти",
      danger: false,
    },
    delete: {
      title: "Удаление аккаунта",
      description:
        "Вы уверены, что хотите удалить аккаунт? Это действие необратимо — все ваши данные будут удалены безвозвратно.",
      confirmText: "Удалить",
      danger: true,
    },
  } satisfies Record<
    Action,
    Omit<Parameters<typeof ConfirmModal>[0], "open" | "onConfirm" | "onCancel">
  >;

  const current = action ? config[action] : null;

  return (
    <div className="*:not-last:mb-2">
      <Link
        to="/reset-password"
        className="block rounded-xl bg-white px-4 py-3"
      >
        Сменить пароль
      </Link>
      <button
        onClick={() => setAction("logout")}
        className="flex w-full items-center justify-between rounded-xl bg-white px-4 py-3"
      >
        <span>Выход</span>
        <img src="/icons/logout.svg" alt="Logout" />
      </button>
      <button
        onClick={() => setAction("delete")}
        className="text-desctructive flex w-full items-center justify-between rounded-xl bg-white px-4 py-3"
      >
        <span>Удалить аккаунт</span>
        <img src="/icons/bucket.svg" alt="Bucket" />
      </button>

      <ConfirmModal
        open={!!action}
        title={current?.title ?? ""}
        description={current?.description ?? ""}
        confirmText={current?.confirmText ?? ""}
        danger={current?.danger}
        loading={isPending}
        onConfirm={onConfirm}
        onCancel={() => setAction(null)}
      />
    </div>
  );
};
