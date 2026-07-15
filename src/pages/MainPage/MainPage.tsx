import { useProfile } from "@/modules/profile/model/profile.api";
import { PATH } from "@/shared/common/path";
import type { FC } from "react";
import { Link } from "react-router-dom";

const LINKS = [
  { path: PATH.QUEUE, label: "Играть" },
  { path: PATH.LOCAL_GAME, label: "Играть локально с другом" },
  { path: PATH.GAMES, label: "Комнаты" },
  { path: PATH.LOGIN, label: "Войти", isPrivate: false },
  { path: PATH.REGISTER, label: "Регистрация", isPrivate: false },
];

export const MainPage: FC = () => {
  const { data: profile } = useProfile();

  return (
    <div className="container-custom flex min-h-screen flex-col items-center justify-center gap-5">
      <img
        src="/icons/logo.svg"
        alt="logo"
        className="mx-auto h-24.25 w-24.25"
      />
      <h1 className="title">Тогуз коргоол</h1>
      <nav className="w-full">
        {LINKS.map(
          ({ path, label, isPrivate }) =>
            (isPrivate === false && profile ? false : true) && (
              <Link
                key={path}
                to={path}
                className="block rounded-xl bg-white px-4 py-3.25 not-first:mt-2"
              >
                {label}
              </Link>
            ),
        )}
      </nav>
    </div>
  );
};
