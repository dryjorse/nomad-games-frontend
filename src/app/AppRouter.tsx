import type { FC } from "react";
import { Route, Routes } from "react-router-dom";
import { MainPage } from "../pages/MainPage/MainPage";
import { AuthLayout } from "./layouts/AuthLayout";
import { LoginPage } from "../pages/LoginPage/LoginPage";

interface AppRoute {
  path?: string;
  element: React.ReactNode;
  children?: AppRoute[];
}

const routes: AppRoute[] = [
  {
    path: "/",
    element: <MainPage />,
  },
  {
    element: <AuthLayout />,
    children: [{ path: "/auth/login", element: <LoginPage /> }],
  },
];

const routesMapping = (routes: AppRoute[]) =>
  routes.map(({ children, ...route }, i) => (
    <Route
      key={route.path || i}
      {...route}
      {...(children ? { children: routesMapping(children) } : {})}
    />
  ));

export const AppRouter: FC = () => {
  return <Routes>{routesMapping(routes)}</Routes>;
};
