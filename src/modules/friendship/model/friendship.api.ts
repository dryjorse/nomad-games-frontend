import type { IGetFriendsResponseDTO } from "@/api/_ApiTypes/_types";
import { MESSAGES } from "@/shared/common/constants";
import { configEndpoints } from "@/shared/common/helpers/helpers";
import { requester } from "@/shared/common/requester";
import { useNotification } from "@/shared/hooks/useNotification";
import { useMutation, useQuery } from "@tanstack/react-query";

export const FRIENDSHIP_ENDPOINTS = configEndpoints("/friendship", {
  INVITE: (friendId: string) => `/invite/${friendId}`,
});

export const EnumFriendshipQueryKeys = {
  FRIENDS: "friends",
} as const;
export type EnumFriendshipQueryKeys =
  (typeof EnumFriendshipQueryKeys)[keyof typeof EnumFriendshipQueryKeys];

export const useFriends = (search = "", enabled = true) =>
  useQuery({
    queryKey: [EnumFriendshipQueryKeys.FRIENDS, search],
    queryFn: async () =>
      (
        await requester.get<IGetFriendsResponseDTO>(FRIENDSHIP_ENDPOINTS.ROOT, {
          params: { limit: 50, ...(search && { q: search }) },
        })
      ).data,
    enabled,
  });

export const useSendFriendRequest = () => {
  const { openNotification } = useNotification();

  return useMutation({
    mutationFn: async (friendId: string) =>
      (await requester.post(FRIENDSHIP_ENDPOINTS.INVITE(friendId))).data,
    onSuccess: () => openNotification("success", MESSAGES.FRIEND_REQUEST_SENT),
  });
};
