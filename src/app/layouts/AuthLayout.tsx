import type { FC } from "react";
import { NavLink, Outlet } from "react-router-dom";

export const AuthLayout: FC = () => {
  return (
    <div className="container-custom flex min-h-screen flex-col items-center justify-center gap-5">
      <h1 className="title">Тогуз коргоол</h1>
      <div className="bg-primary flex w-full rounded-lg p-1">
        <NavLink
          to="/auth/login"
          className="animate-def flex-1/2 rounded-md p-1.5 text-center text-white [&.active]:bg-white [&.active]:text-black"
        >
          Вход
        </NavLink>
        <NavLink
          to="/auth/register"
          className="animate-def flex-1/2 rounded-md p-1.5 text-center text-white [&.active]:bg-white [&.active]:text-black"
        >
          Регистрация
        </NavLink>
      </div>
      <Outlet />
    </div>
  );
};
