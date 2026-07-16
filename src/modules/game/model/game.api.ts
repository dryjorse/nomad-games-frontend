import type {
  IGameDTO,
  IGameRoomDTO,
  IGamesResponseDTO,
  IOpenGameDTO,
} from "@/api/_ApiTypes/_types";
import { setProfileActiveGame } from "@/modules/profile/model/profile.api";
import { MESSAGES } from "@/shared/common/constants";
import { configEndpoints } from "@/shared/common/helpers/helpers";
import { requester } from "@/shared/common/requester";
import { useNotification } from "@/shared/hooks/useNotification";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

export const GAME_ENDPOINTS = configEndpoints("/game", {
  OPEN: "/open",
  START: "/start",
  LEAVE: "/leave",
  KICK: "/kick",
  JOIN: (id: string) => `/join/${id}`,
  INVITE: (friendId: string) => `/invite/${friendId}`,
  BY_ID: (id: string) => `/${id}`,
});

export const EnumGameQueryKeys = {
  GAMES: "games",
  GAME: "game",
} as const;
export type EnumGameQueryKeys =
  (typeof EnumGameQueryKeys)[keyof typeof EnumGameQueryKeys];

const GAMES_LIMIT = 10;

export const useOpenGames = (search: string) =>
  useInfiniteQuery({
    queryKey: [EnumGameQueryKeys.GAMES, search],
    queryFn: async ({ pageParam }) =>
      (
        await requester.get<IGamesResponseDTO>(GAME_ENDPOINTS.ROOT, {
          params: {
            page: pageParam,
            limit: GAMES_LIMIT,
            ...(search && { q: search }),
          },
        })
      ).data,
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce(
        (sum, page) => sum + page.results.length,
        0,
      );
      return loaded < lastPage.count ? allPages.length + 1 : undefined;
    },
  });

export const useOpenGame = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: IOpenGameDTO) =>
      (await requester.post<IGameDTO>(GAME_ENDPOINTS.OPEN, body)).data,
    onSuccess: ({ id }) =>
      setProfileActiveGame(queryClient, { id, status: "WAITING" }),
  });
};

export const useGame = (id: string) =>
  useQuery({
    queryKey: [EnumGameQueryKeys.GAME, id],
    queryFn: async () =>
      (await requester.get<IGameRoomDTO>(GAME_ENDPOINTS.BY_ID(id))).data,
    enabled: !!id,
  });

export const useEditGame = (id: string) => {
  const queryClient = useQueryClient();
  const queryKey = [EnumGameQueryKeys.GAME, id];

  return useMutation({
    mutationFn: async (body: IOpenGameDTO) =>
      (await requester.patch<IGameDTO>(GAME_ENDPOINTS.ROOT, body)).data,
    onMutate: (body) => {
      const previous = queryClient.getQueryData<IGameRoomDTO>(queryKey);

      // Оптимистично и синхронно — switch переключается мгновенно, без ожидания
      // отмены запросов и ответа сервера.
      queryClient.setQueryData<IGameRoomDTO>(queryKey, (room) =>
        room
          ? {
              ...room,
              ...(body.visibility !== undefined && {
                visibility: body.visibility,
              }),
              ...(body.role !== undefined && { firstPlayerRole: body.role }),
            }
          : room,
      );

      // Отменяем возможный фоновый refetch, чтобы он не перезаписал оптимистику.
      queryClient.cancelQueries({ queryKey });

      return { previous };
    },
    onError: (_error, _body, context) => {
      if (context?.previous)
        queryClient.setQueryData(queryKey, context.previous);
    },
    onSuccess: (game) => {
      queryClient.setQueryData<IGameRoomDTO>(queryKey, (room) =>
        room
          ? {
              ...room,
              visibility: game.visibility,
              firstPlayerRole: game.firstPlayerRole,
            }
          : room,
      );
    },
  });
};

export const useStartGame = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () =>
      (await requester.patch<IGameDTO>(GAME_ENDPOINTS.START)).data,
    onSuccess: ({ id }) =>
      setProfileActiveGame(queryClient, { id, status: "ACTIVE" }),
  });
};

export const useJoinGame = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) =>
      (await requester.post<IGameRoomDTO>(GAME_ENDPOINTS.JOIN(id))).data,
    onSuccess: (room) => {
      // Бэкенд отдаёт комнату целиком — кладём её в кэш, повторный GET не нужен.
      queryClient.setQueryData<IGameRoomDTO>(
        [EnumGameQueryKeys.GAME, room.id],
        room,
      );
      setProfileActiveGame(queryClient, { id: room.id, status: "WAITING" });
    },
  });
};

export const useInviteToGame = () => {
  const { openNotification } = useNotification();

  return useMutation({
    mutationFn: async (friendId: string) =>
      (await requester.post(GAME_ENDPOINTS.INVITE(friendId))).data,
    onSuccess: () => openNotification("success", MESSAGES.INVITE_SENT),
  });
};

export const useLeaveGame = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => (await requester.delete(GAME_ENDPOINTS.LEAVE)).data,
    onSuccess: () => setProfileActiveGame(queryClient, null),
  });
};

export const useKickPlayer = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () =>
      (await requester.delete<IGameDTO>(GAME_ENDPOINTS.KICK)).data,
    onSuccess: () => {
      queryClient.setQueryData<IGameRoomDTO>(
        [EnumGameQueryKeys.GAME, id],
        (room) =>
          room ? { ...room, secondPlayer: null, secondPlayerId: null } : room,
      );
    },
  });
};
