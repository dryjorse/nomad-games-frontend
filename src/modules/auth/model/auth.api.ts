import type {
  ILoginResponseDTO,
  ILoginUserDTO,
  IRegisterDTO,
  IRegisterResponseDTO,
} from "@/api/_ApiTypes/_types";
import { MESSAGES } from "@/shared/common/constants";
import { configEndpoints } from "@/shared/common/helpers/helpers";
import { requester } from "@/shared/common/requester";
import { useNotification } from "@/shared/hooks/useNotification";
import { useMutation } from "@tanstack/react-query";

export const AUTH_ENDPOINTS = configEndpoints("/auth", {
  LOGIN: "/login",
  REGISTER: "/register",
});

export const useLogin = () => {
  const { openNotification } = useNotification();

  return useMutation({
    mutationFn: async (body: ILoginUserDTO) =>
      (await requester.post<ILoginResponseDTO>(AUTH_ENDPOINTS.LOGIN, body))
        .data,
    onSuccess: () => openNotification("success", MESSAGES.LOGGED_IN),
  });
};

export const useRegister = () => {
  const { openNotification } = useNotification();

  return useMutation({
    mutationFn: async (body: IRegisterDTO) =>
      (
        await requester.post<IRegisterResponseDTO>(
          AUTH_ENDPOINTS.REGISTER,
          body,
        )
      ).data,
    onSuccess: () => openNotification("success", MESSAGES.REGISTERED),
  });
};
