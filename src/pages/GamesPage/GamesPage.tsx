import type { FC } from "react";
import { GamesList } from "./_components/GamesList";
import { Button } from "@/shared/ui/Button";
import { PATH } from "@/shared/common/path";

export const GamesPage: FC = () => {
  return (
    <div className="container-custom flex min-h-[90vh] flex-col pb-24">
      <GamesList />
      <div className="bg-gray fixed inset-x-0 bottom-14 z-10 px-5 pt-2 pb-3">
        <Button
          color="#eda700"
          type="primary"
          className="w-full"
          to={PATH.GAME_CREATE}
        >
          Создать комнату
        </Button>
      </div>
    </div>
  );
};
