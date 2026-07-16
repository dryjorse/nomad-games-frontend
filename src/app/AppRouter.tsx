import type { FC, PropsWithChildren, ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { MainPage } from "../pages/MainPage/MainPage";
import { AuthLayout } from "./layouts/AuthLayout";
import { LoginPage } from "../pages/LoginPage/LoginPage";
import { RegisterPage } from "@/pages/RegisterPage/RegisterPage";
import { useProfile } from "@/modules/profile/model/profile.api";
import { buildLoginPath, formatPath, PATH } from "@/shared/common/path";
import { QueuePage } from "@/pages/QueuePage/QueuePage";
import { ForgotPasswordPage } from "@/pages/ForgotPasswordPage/ForgotPasswordPage";
import { ResetPasswordPage } from "@/pages/ResetPasswordPage/ResetPasswordPage";
import { ProfilePage } from "@/pages/ProfilePage/ProfilePage";
import { GamesPage } from "@/pages/GamesPage/GamesPage";
import { GameCreatePage } from "@/pages/GameCreatePage/GameCreatePage";
import { GamePage } from "@/pages/GamePage/GamePage";
import { LocalGamePage } from "@/pages/LocalGamePage/LocalGamePage";

interface AppRoute {
  path?: string;
  element: ReactNode;
  children?: AppRoute[];
  isPrivate?: boolean;
}

const routes: AppRoute[] = [
  {
    path: PATH.MAIN,
    element: <MainPage />,
  },
  {
    element: <AuthLayout />,
    children: [
      { path: PATH.LOGIN, element: <LoginPage /> },
      { path: PATH.REGISTER, element: <RegisterPage /> },
    ],
  },
  { path: PATH.FORGOT_PASSWORD, element: <ForgotPasswordPage /> },
  { path: PATH.RESET_PASSWORD, element: <ResetPasswordPage /> },
  { path: PATH.QUEUE, element: <QueuePage />, isPrivate: true },
  // Локальная игра полностью офлайн — доступна и без авторизации
  { path: PATH.LOCAL_GAME, element: <LocalGamePage /> },
  { path: PATH.GAMES, element: <GamesPage />, isPrivate: true },
  { path: PATH.GAME_CREATE, element: <GameCreatePage />, isPrivate: true },
  { path: PATH.GAME, element: <GamePage />, isPrivate: true },
  { path: PATH.PROFILE, element: <ProfilePage />, isPrivate: true },
];

export const RequireAuth: FC<PropsWithChildren<{ isAuthorized: boolean }>> = ({
  isAuthorized,
  children,
}) => {
  const location = useLocation();

  if (isAuthorized) return children;

  return (
    <Navigate
      to={buildLoginPath(location.pathname + location.search)}
      replace
    />
  );
};

const routesMapping = (routes: AppRoute[], isAuthorized: boolean) =>
  routes.map(({ children, isPrivate, element, ...route }, i) => (
    <Route
      key={route.path || i}
      {...route}
      element={
        isPrivate ? (
          <RequireAuth isAuthorized={isAuthorized}>{element}</RequireAuth>
        ) : (
          element
        )
      }
      {...(children ? { children: routesMapping(children, isAuthorized) } : {})}
    />
  ));

export const AppRouter: FC = () => {
  const { data: profile, isLoading } = useProfile();
  const location = useLocation();

  // Пока у игрока есть незавершённая комната/игра — держим его на её странице:
  // выйти можно только через «Покинуть комнату». activeGame приходит вместе с
  // профилем, поэтому дополнительных запросов на эту проверку не уходит.
  const activeGame = profile?.activeGame;
  const activeGamePath = activeGame
    ? formatPath(PATH.GAME, { id: activeGame.id })
    : null;

  if (activeGamePath && location.pathname !== activeGamePath)
    return <Navigate to={activeGamePath} replace />;

  return (
    <Routes>
      {isLoading ? (
        <Route
          path="*"
          element={
            <div className="flex h-screen items-center justify-center">
              <img
                src="/icons/loading.svg"
                alt="Loading"
                className="h-29 w-29"
              />
            </div>
          }
        />
      ) : (
        routesMapping(routes, !!profile)
      )}
    </Routes>
  );
};
