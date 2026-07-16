import type {
  IGameDTO,
  IGameRoomDTO,
  IRoomPlayerDTO,
} from "@/api/_ApiTypes/_types";
import { useSendFriendRequest } from "@/modules/friendship/model/friendship.api";
import {
  EnumGameQueryKeys,
  useEditGame,
  useGame,
  useJoinGame,
  useKickPlayer,
  useLeaveGame,
  useStartGame,
} from "@/modules/game/model/game.api";
import {
  setProfileActiveGame,
  useProfile,
} from "@/modules/profile/model/profile.api";
import { MESSAGES } from "@/shared/common/constants";
import { cn } from "@/shared/common/helpers/helpers";
import { PATH } from "@/shared/common/path";
import { EnumSocketEvent } from "@/shared/common/socket";
import { useNotification } from "@/shared/hooks/useNotification";
import { useSocketEvent } from "@/shared/hooks/useSocketEvent";
import { Avatar } from "@/shared/ui/Avatar";
import { Button } from "@/shared/ui/Button";
import { EmptyState } from "@/shared/ui/EmptyState";
import { useQueryClient } from "@tanstack/react-query";
import { Spin, Switch } from "antd";
import { useEffect, useRef, useState, type FC } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { InviteFriends } from "./_components/InviteFriends";

// Switch с мгновенным откликом. Значение из react-query приходит с задержкой
// (notifyManager рассылает обновления через setTimeout), из-за чего управляемый
// Switch переключался на кадр позже клика и анимация дёргалась. Держим checked
// локально — флипается в том же кадре, а при смене серверного значения
// (сокет GAME_EDITED, откат при ошибке) синхронизируемся прямо в рендере.
const InstantSwitch: FC<{
  checked: boolean;
  onChange: (checked: boolean) => void;
}> = ({ checked, onChange }) => {
  const [local, setLocal] = useState(checked);
  const [prevChecked, setPrevChecked] = useState(checked);

  if (checked !== prevChecked) {
    setPrevChecked(checked);
    setLocal(checked);
  }

  return (
    <Switch
      checked={local}
      onChange={(next) => {
        setLocal(next);
        onChange(next);
      }}
    />
  );
};

// Вторичная кнопка выхода: «Закрыть комнату» у владельца и «Покинуть комнату»
// у второго игрока.
const SECONDARY_BTN =
  "animate-def flex h-12 items-center justify-center gap-2.5 rounded-xl border border-[#e4e4e7] bg-[#f4f4f5] font-medium text-[#18181b] hover:bg-[#ececef]";

const PlayerCard: FC<{
  player: IRoomPlayerDTO;
  movesFirst: boolean;
  onAddFriend: () => void;
  addingFriend?: boolean;
  onKick?: () => void;
}> = ({ player, movesFirst, onAddFriend, addingFriend, onKick }) => {
  const avatar = (
    <Avatar src={player.ava} alt={player.username} className="size-12" />
  );

  const name = (
    <span className="truncate text-[14px] leading-5">{player.username}</span>
  );

  const subtitle = (
    <span className="text-muted-foreground text-[12px] leading-normal">
      {movesFirst ? "Ходит первым" : "Ходит вторым"}
    </span>
  );

  const wins = (
    <span className="text-primary flex shrink-0 items-center gap-1 text-[12px]">
      {player.wins}
      <img src="/icons/crown.svg" alt="" className="size-4" />
    </span>
  );

  const requestSent = player.isFriendRequestSent;
  const addFriendBtn = !player.isFriend && (
    <button
      type="button"
      aria-label={requestSent ? "Запрос уже отправлен" : "Добавить в друзья"}
      title={requestSent ? "Запрос уже отправлен" : "Добавить в друзья"}
      onClick={onAddFriend}
      disabled={addingFriend || requestSent}
      className="animate-def flex shrink-0 items-center rounded-xl border border-[#e4e4e7] p-3 hover:bg-[#f1f5f9] disabled:pointer-events-none disabled:opacity-50"
    >
      <img
        src={requestSent ? "/icons/user-check.svg" : "/icons/user-plus.svg"}
        alt=""
        className="size-5"
      />
    </button>
  );

  if (onKick)
    return (
      <div className="flex flex-col gap-2 rounded-xl bg-white px-3 py-2">
        <div className="flex w-full items-center gap-2">
          {avatar}
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-center justify-between gap-2">
              {name}
              {wins}
            </div>
            {subtitle}
          </div>
        </div>
        <div className="flex w-full items-start gap-4">
          <button
            type="button"
            onClick={onKick}
            className="animate-def flex h-12 flex-1 items-center justify-center gap-2.5 rounded-xl border border-[#e4e4e7] font-medium hover:bg-[#f1f5f9]"
          >
            Кикнуть
            <img src="/icons/logout.svg" alt="" className="size-4.5" />
          </button>
          {addFriendBtn}
        </div>
      </div>
    );

  return (
    <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-2">
      {avatar}
      <div className="flex min-w-0 flex-1 flex-col">
        {name}
        {subtitle}
      </div>
      {wins}
      {addFriendBtn}
    </div>
  );
};

export const GamePage: FC = () => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { openNotification } = useNotification();

  const { data: profile } = useProfile();
  const { data: game, isLoading, isError } = useGame(id);

  const { mutate: editGame } = useEditGame(id);
  const { mutateAsync: startGame, isPending: isStarting } = useStartGame();
  const { mutate: kickPlayer } = useKickPlayer(id);
  const { mutate: joinGame } = useJoinGame();
  const { mutate: leaveGame } = useLeaveGame();
  const { mutate: sendFriendRequest, isPending: isAddingFriend } =
    useSendFriendRequest();

  const joinAttempted = useRef(false);
  useEffect(() => {
    if (!profile || !game || joinAttempted.current) return;

    const isParticipant =
      profile.id === game.firstPlayerId || profile.id === game.secondPlayerId;
    if (isParticipant) return;

    joinAttempted.current = true;
    // Комната из ответа joinGame попадает в кэш сама — до-запрос не нужен.
    joinGame(id, {
      onError: () => navigate(PATH.GAMES, { replace: true }),
    });
  }, [profile, game, id, joinGame, navigate]);

  const patchRoom = (updater: (room: IGameRoomDTO) => IGameRoomDTO) =>
    queryClient.setQueryData<IGameRoomDTO>(
      [EnumGameQueryKeys.GAME, id],
      (room) => (room ? updater(room) : room),
    );

  useSocketEvent(EnumSocketEvent.PLAYER_JOINED, () =>
    queryClient.invalidateQueries({ queryKey: [EnumGameQueryKeys.GAME, id] }),
  );
  useSocketEvent(EnumSocketEvent.PLAYER_LEAVED, () =>
    patchRoom((room) => ({
      ...room,
      secondPlayerId: null,
      secondPlayer: null,
    })),
  );
  useSocketEvent<IGameDTO>(EnumSocketEvent.GAME_EDITED, (g) =>
    patchRoom((room) => ({
      ...room,
      visibility: g.visibility,
      firstPlayerRole: g.firstPlayerRole,
    })),
  );
  // Комнаты больше нет — сбрасываем её в профиле, иначе редирект вернёт нас обратно.
  const goGames = () => {
    setProfileActiveGame(queryClient, null);
    navigate(PATH.GAMES, { replace: true });
  };
  useSocketEvent(EnumSocketEvent.PLAYER_KICKED, () => {
    openNotification("warning", MESSAGES.KICKED_FROM_ROOM);
    goGames();
  });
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
  const otherPlayer = isOwner ? game.secondPlayer : game.firstPlayer;

  const otherMovesFirst = isOwner
    ? game.firstPlayerRole === "BLACK"
    : game.firstPlayerRole === "WHITE";

  const onStart = async () => {
    await startGame();
    queryClient.invalidateQueries({ queryKey: [EnumGameQueryKeys.GAME, id] });
  };

  const onLeave = () =>
    leaveGame(undefined, {
      onSettled: () => navigate(PATH.GAMES, { replace: true }),
    });

  // После отправки запроса помечаем соперника в кэше — кнопка сразу становится
  // «запрос отправлен», без перезапроса комнаты.
  const onAddFriend = (friendId: string) =>
    sendFriendRequest(friendId, {
      onSuccess: () =>
        patchRoom((room) => ({
          ...room,
          firstPlayer:
            room.firstPlayer.id === friendId
              ? { ...room.firstPlayer, isFriendRequestSent: true }
              : room.firstPlayer,
          secondPlayer:
            room.secondPlayer?.id === friendId
              ? { ...room.secondPlayer, isFriendRequestSent: true }
              : room.secondPlayer,
        })),
    });

  return (
    <div className="from-primary/5 flex min-h-screen flex-col bg-linear-to-b to-white">
      <div className="flex flex-1 flex-col gap-6 px-5 pt-3 pb-6">
        <h1 className="title">Комната</h1>

        {isOwner && (
          <div className="flex flex-col gap-4.25">
            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-col gap-0.5">
                <span className="text-[14px] font-medium">Частная</span>
                <span className="text-muted-foreground text-[14px] leading-5">
                  В частную комнату можно попасть только по приглашению
                </span>
              </div>
              <InstantSwitch
                checked={game.visibility === "PRIVATE"}
                onChange={(checked) =>
                  editGame({ visibility: checked ? "PRIVATE" : "PUBLIC" })
                }
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[14px] font-medium">Ходить первым</span>
              <InstantSwitch
                checked={!isBlack}
                onChange={(checked) =>
                  editGame({ role: checked ? "WHITE" : "BLACK" })
                }
              />
            </div>
          </div>
        )}

        {otherPlayer ? (
          <PlayerCard
            player={otherPlayer}
            movesFirst={otherMovesFirst}
            onAddFriend={() => onAddFriend(otherPlayer.id)}
            addingFriend={isAddingFriend}
            onKick={isOwner ? () => kickPlayer() : undefined}
          />
        ) : (
          isOwner && <InviteFriends />
        )}

        {isOwner ? (
          <div className="mt-auto flex items-start gap-4">
            <button
              type="button"
              onClick={onLeave}
              className={cn(SECONDARY_BTN, "flex-1/2")}
            >
              Закрыть комнату
            </button>
            <Button
              color="#eda700"
              type="primary"
              disabled={!game.secondPlayer}
              loading={isStarting}
              onClick={onStart}
              className="h-12! flex-1/2 text-black!"
            >
              Начать
            </Button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onLeave}
            className={cn(SECONDARY_BTN, "mt-auto")}
          >
            Покинуть комнату
            <img src="/icons/logout.svg" alt="" className="size-6" />
          </button>
        )}
      </div>
    </div>
  );
};
