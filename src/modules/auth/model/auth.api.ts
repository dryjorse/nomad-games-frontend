import type {
  IForgotPasswordDTO,
  ILoginResponseDTO,
  ILoginUserDTO,
  IRegisterDTO,
  IRegisterResponseDTO,
  IResetPasswordDTO,
} from "@/api/_ApiTypes/_types";
import {
  ACCESS_TOKEN,
  MESSAGES,
  REFRESH_TOKEN,
} from "@/shared/common/constants";
import { EnumProfileQueryKeys } from "@/modules/profile/model/profile.api";
import { configEndpoints } from "@/shared/common/helpers/helpers";
import { PATH } from "@/shared/common/path";
import { requester } from "@/shared/common/requester";
import { useNotification } from "@/shared/hooks/useNotification";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

export const AUTH_ENDPOINTS = configEndpoints("/auth", {
  LOGIN: "/login",
  REGISTER: "/register",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",
});

export const useLogin = () => {
  const queryClient = useQueryClient();
  const { openNotification } = useNotification();

  return useMutation({
    mutationFn: async (body: ILoginUserDTO) =>
      (await requester.post<ILoginResponseDTO>(AUTH_ENDPOINTS.LOGIN, body))
        .data,
    onSuccess: async ({ tokens: { accessToken, refreshToken } }) => {
      localStorage.setItem(ACCESS_TOKEN, accessToken);
      localStorage.setItem(REFRESH_TOKEN, refreshToken);
      await queryClient.invalidateQueries({
        queryKey: [EnumProfileQueryKeys.PROFILE],
      });
      openNotification("success", MESSAGES.LOGGED_IN);
    },
  });
};

export const useRegister = () => {
  const queryClient = useQueryClient();
  const { openNotification } = useNotification();

  return useMutation({
    mutationFn: async (body: IRegisterDTO) =>
      (
        await requester.post<IRegisterResponseDTO>(
          AUTH_ENDPOINTS.REGISTER,
          body,
        )
      ).data,
    onSuccess: async ({ tokens: { accessToken, refreshToken } }) => {
      localStorage.setItem(ACCESS_TOKEN, accessToken);
      localStorage.setItem(REFRESH_TOKEN, refreshToken);
      await queryClient.invalidateQueries({
        queryKey: [EnumProfileQueryKeys.PROFILE],
      });
      openNotification("success", MESSAGES.REGISTERED);
    },
  });
};

export const useLogout = () =>
  useCallback(() => {
    localStorage.removeItem(ACCESS_TOKEN);
    localStorage.removeItem(REFRESH_TOKEN);
    window.location.replace(PATH.MAIN);
  }, []);

export const useForgotPassword = () =>
  useMutation({
    mutationFn: async (body: IForgotPasswordDTO) =>
      (await requester.post(AUTH_ENDPOINTS.FORGOT_PASSWORD, body)).data,
  });

export const useResetPassword = () => {
  const { openNotification } = useNotification();

  return useMutation({
    mutationFn: async (body: IResetPasswordDTO) =>
      (await requester.post(AUTH_ENDPOINTS.RESET_PASSWORD, body)).data,
    onSuccess: () => openNotification("success", MESSAGES.PASSWORD_CHANGED),
  });
};
