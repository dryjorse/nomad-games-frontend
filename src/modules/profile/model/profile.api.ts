import type {
  IChangeAvatarResponseDTO,
  IDeleteProfileResponseDTO,
  IUpdateProfileDTO,
  IUserDTO,
} from "@/api/_ApiTypes/_types";
import { ACCESS_TOKEN, MESSAGES } from "@/shared/common/constants";
import { configEndpoints } from "@/shared/common/helpers/helpers";
import { requester } from "@/shared/common/requester";
import { useNotification } from "@/shared/hooks/useNotification";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

export const EnumProfileQueryKeys = {
  PROFILE: "profile",
} as const;
export type EnumProfileQueryKeys =
  (typeof EnumProfileQueryKeys)[keyof typeof EnumProfileQueryKeys];

export const PROFILE_ENDPOINTS = configEndpoints("/profile", {
  CHANGE_AVA: "/change-ava",
});

export const useProfile = () =>
  useQuery({
    queryKey: [EnumProfileQueryKeys.PROFILE],
    queryFn: async (): Promise<IUserDTO | null> => {
      if (!localStorage.getItem(ACCESS_TOKEN)) return null;

      try {
        return (await requester<IUserDTO>(PROFILE_ENDPOINTS.ROOT)).data;
      } catch (error) {
        if (isAxiosError(error) && error.response?.status === 401) return null;
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000,
    retryOnMount: false,
  });

export const useEditProfile = () => {
  const queryClient = useQueryClient();
  const { openNotification } = useNotification();

  return useMutation({
    mutationFn: async (body: IUpdateProfileDTO) =>
      (await requester.patch<IUserDTO>(PROFILE_ENDPOINTS.ROOT, body)).data,
    onSuccess: (user) => {
      queryClient.setQueryData<IUserDTO | null>(
        [EnumProfileQueryKeys.PROFILE],
        (profile) => (profile ? { ...profile, ...user } : profile),
      );
      openNotification("success", MESSAGES.PROFILE_UPDATED);
    },
  });
};

export const useChangeAvatar = () => {
  const queryClient = useQueryClient();
  const { openNotification } = useNotification();

  return useMutation({
    mutationFn: async (avatar: File) => {
      const body = new FormData();
      body.append("avatar", avatar);

      return (
        await requester.patch<IChangeAvatarResponseDTO>(
          PROFILE_ENDPOINTS.CHANGE_AVA,
          body,
        )
      ).data;
    },
    onSuccess: ({ ava }) => {
      queryClient.setQueryData<IUserDTO | null>(
        [EnumProfileQueryKeys.PROFILE],
        (profile) => (profile ? { ...profile, ava } : profile),
      );
      openNotification("success", MESSAGES.AVATAR_UPDATED);
    },
  });
};

export const useDeleteAccount = () =>
  useMutation({
    mutationFn: async () =>
      (await requester.delete<IDeleteProfileResponseDTO>(PROFILE_ENDPOINTS.ROOT))
        .data,
  });
