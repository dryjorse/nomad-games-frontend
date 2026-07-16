import { PATH } from "@/shared/common/path";
import type { FC, PropsWithChildren } from "react";
import { matchPath, useLocation } from "react-router-dom";
import { BottomNav } from "./BottomNav";

const AUTH_PATHS = [
  PATH.LOGIN,
  PATH.REGISTER,
  PATH.FORGOT_PASSWORD,
  PATH.RESET_PASSWORD,
];

export const MainLayout: FC<PropsWithChildren> = ({ children }) => {
  const { pathname } = useLocation();

  const isAuthPage = AUTH_PATHS.some((path) => matchPath(path, pathname));
  const isGameRoom =
    !!matchPath(PATH.GAME, pathname) && !matchPath(PATH.GAME_CREATE, pathname);
  const isLocalGame = !!matchPath(PATH.LOCAL_GAME, pathname);

  const hideBottomNav = isAuthPage || isGameRoom || isLocalGame;

  return (
    <>
      <div className={hideBottomNav ? undefined : "pb-14"}>{children}</div>
      {!hideBottomNav && <BottomNav />}
    </>
  );
};
