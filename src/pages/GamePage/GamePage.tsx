import type {
  IGameDTO,
  IGameRoomDTO,
  IRoomPlayerDTO,
} from "@/api/_ApiTypes/_types";
import {
  EnumGameQueryKeys,
  useEditGame,
  useGame,
  useKickPlayer,
  useLeaveGame,
  useStartGame,
} from "@/modules/game/model/game.api";
import { useProfile } from "@/modules/profile/model/profile.api";
import { PATH } from "@/shared/common/path";
import { EnumSocketEvent } from "@/shared/common/socket";
import { useSocketEvent } from "@/shared/hooks/useSocketEvent";
import { Button } from "@/shared/ui/Button";
import { EmptyState } from "@/shared/ui/EmptyState";
import { CloseOutlined, LeftOutlined } from "@ant-design/icons";
import { useQueryClient } from "@tanstack/react-query";
import { Spin, Switch } from "antd";
import type { FC } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { InviteFriends } from "./_components/InviteFriends";

const PlayerCard: FC<{ player: IRoomPlayerDTO; onKick?: () => void }> = ({
  player,
  onKick,
}) => (
  <div className="flex items-center gap-3 rounded-xl bg-white px-4 py-3">
    <span className="rounded-circle bg-gray size-10 shrink-0 overflow-hidden">
      {player.ava && (
        <img
          src={player.ava}
          alt={player.username}
          className="size-full object-cover"
        />
      )}
    </span>
    <div className="min-w-0 flex-1">
      <span className="text-muted-foreground block text-[12px]">Соперник</span>
      <span className="block truncate font-medium">{player.username}</span>
    </div>
    {onKick && (
      <button
        type="button"
        onClick={onKick}
        className="text-desctructive text-[13px]"
      >
        Выгнать
      </button>
    )}
  </div>
);

export const GamePage: FC = () => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: profile } = useProfile();
  const { data: game, isLoading, isError } = useGame(id);

  const { mutate: editGame } = useEditGame(id);
  const { mutateAsync: startGame, isPending: isStarting } = useStartGame();
  const { mutateAsync: leaveGame } = useLeaveGame();
  const { mutate: kickPlayer } = useKickPlayer(id);

  const patchRoom = (updater: (room: IGameRoomDTO) => IGameRoomDTO) =>
    queryClient.setQueryData<IGameRoomDTO>(
      [EnumGameQueryKeys.GAME, id],
      (room) => (room ? updater(room) : room),
    );

  // Владелец видит вход/выход соперника в реальном времени
  useSocketEvent<IRoomPlayerDTO>(EnumSocketEvent.PLAYER_JOINED, (player) =>
    patchRoom((room) => ({
      ...room,
      secondPlayerId: player.id,
      secondPlayer: {
        id: player.id,
        username: player.username,
        ava: player.ava ?? null,
      },
    })),
  );
  useSocketEvent(EnumSocketEvent.PLAYER_LEAVED, () =>
    patchRoom((room) => ({ ...room, secondPlayerId: null, secondPlayer: null })),
  );
  useSocketEvent<IGameDTO>(EnumSocketEvent.GAME_EDITED, (g) =>
    patchRoom((room) => ({
      ...room,
      visibility: g.visibility,
      firstPlayerRole: g.firstPlayerRole,
    })),
  );
  const goGames = () => navigate(PATH.GAMES, { replace: true });
  useSocketEvent(EnumSocketEvent.PLAYER_KICKED, goGames);
  useSocketEvent(EnumSocketEvent.GAME_CLOSED, goGames);

  if (isLoading)
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spin />
      </div>
    );

  if (isError || !game)
    return (
      <div className="container-custom">
        <EmptyState
          title="Комната не найдена"
          description="Возможно, игра уже закрыта"
          action={
            <Button color="#eda700" type="primary" to={PATH.GAMES}>
              К списку комнат
            </Button>
          }
        />
      </div>
    );

  const isOwner = profile?.id === game.firstPlayerId;
  const isBlack = game.firstPlayerRole === "BLACK";
  // соперник = другой игрок относительно смотрящего
  const otherPlayer = isOwner ? game.secondPlayer : game.firstPlayer;

  const onClose = async () => {
    await leaveGame().catch(() => {});
    navigate(PATH.GAMES, { replace: true });
  };

  const onStart = async () => {
    await startGame();
    queryClient.invalidateQueries({ queryKey: [EnumGameQueryKeys.GAME, id] });
  };

  return (
    <div className="from-primary/5 flex min-h-screen flex-col bg-gradient-to-b to-white">
      <div className="flex h-15 items-center justify-between px-5">
        <button
          type="button"
          aria-label="Назад"
          onClick={() => navigate(PATH.GAMES)}
        >
          <LeftOutlined style={{ fontSize: 20 }} />
        </button>
        <button type="button" aria-label="Закрыть" onClick={onClose}>
          <CloseOutlined style={{ fontSize: 20 }} />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-6 px-5 pt-3 pb-6">
        <h1 className="title">Комната</h1>

        <div className="flex flex-col gap-[17px]">
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <span className="text-[14px] font-medium">Частная</span>
              <span className="text-muted-foreground text-[14px] leading-5">
                В частную комнату можно попасть только по приглашению
              </span>
            </div>
            <Switch
              disabled={!isOwner}
              checked={game.visibility === "PRIVATE"}
              onChange={(checked) =>
                editGame({ visibility: checked ? "PRIVATE" : "PUBLIC" })
              }
            />
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-[14px] font-medium">
              Цвет игрока {isBlack ? "Чёрный" : "Белый"}
            </span>
            <Switch
              disabled={!isOwner}
              checked={isBlack}
              onChange={(checked) =>
                editGame({ role: checked ? "BLACK" : "WHITE" })
              }
            />
          </div>
        </div>

        {otherPlayer ? (
          <PlayerCard
            player={otherPlayer}
            onKick={isOwner ? () => kickPlayer() : undefined}
          />
        ) : (
          isOwner && <InviteFriends />
        )}

        {isOwner && (
          <div className="mt-auto">
            <Button
              color="#eda700"
              type="primary"
              block
              disabled={!game.secondPlayer}
              loading={isStarting}
              onClick={onStart}
              className="text-black!"
            >
              Начать
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
