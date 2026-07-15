import { PATH } from "@/shared/common/path";
import type { FC } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";

export const AuthLayout: FC = () => {
  // сохраняем ?redirect при переключении между входом и регистрацией
  const { search } = useLocation();

  return (
    <div className="container-custom flex min-h-screen flex-col items-center justify-center gap-5">
      <h1 className="title">Тогуз коргоол</h1>
      <div className="bg-primary flex w-full rounded-lg p-1">
        <NavLink
          to={PATH.LOGIN + search}
          className="animate-def flex-1/2 rounded-md p-1.5 text-center text-white [&.active]:bg-white [&.active]:text-black"
        >
          Вход
        </NavLink>
        <NavLink
          to={PATH.REGISTER + search}
          className="animate-def flex-1/2 rounded-md p-1.5 text-center text-white [&.active]:bg-white [&.active]:text-black"
        >
          Регистрация
        </NavLink>
      </div>
      <Outlet />
    </div>
  );
};
