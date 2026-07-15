import type { IGetFriendsResponseDTO } from "@/api/_ApiTypes/_types";
import { configEndpoints } from "@/shared/common/helpers/helpers";
import { requester } from "@/shared/common/requester";
import { useQuery } from "@tanstack/react-query";

export const FRIENDSHIP_ENDPOINTS = configEndpoints("/friendship", {});

export const EnumFriendshipQueryKeys = {
  FRIENDS: "friends",
} as const;
export type EnumFriendshipQueryKeys =
  (typeof EnumFriendshipQueryKeys)[keyof typeof EnumFriendshipQueryKeys];

export const useFriends = (search = "") =>
  useQuery({
    queryKey: [EnumFriendshipQueryKeys.FRIENDS, search],
    queryFn: async () =>
      (
        await requester.get<IGetFriendsResponseDTO>(FRIENDSHIP_ENDPOINTS.ROOT, {
          params: { limit: 50, ...(search && { q: search }) },
        })
      ).data,
  });
