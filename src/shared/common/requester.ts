import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import type { ILoginResponseDTO } from "@/api/_ApiTypes/_types";
import { ACCESS_TOKEN, BASE_URL, REFRESH_TOKEN } from "../common/constants";

type RetriableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

export const requester = axios.create({
  baseURL: BASE_URL,
});

requester.interceptors.request.use((config) => {
  const token = localStorage.getItem(ACCESS_TOKEN);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string> | null = null;

const refreshTokens = async () => {
  const refreshToken = localStorage.getItem(REFRESH_TOKEN);

  const { data } = await axios.post<ILoginResponseDTO>(
    `${BASE_URL}/auth/refresh`,
    { refreshToken },
  );

  localStorage.setItem(ACCESS_TOKEN, data.tokens.accessToken);
  localStorage.setItem(REFRESH_TOKEN, data.tokens.refreshToken);

  return data.tokens.accessToken;
};

requester.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableRequestConfig | undefined;

    const shouldRefresh =
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.startsWith("/auth/") &&
      !!localStorage.getItem(REFRESH_TOKEN);

    if (!shouldRefresh) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      refreshPromise ??= refreshTokens().finally(() => {
        refreshPromise = null;
      });
      const accessToken = await refreshPromise;

      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return requester(originalRequest);
    } catch {
      localStorage.removeItem(ACCESS_TOKEN);
      localStorage.removeItem(REFRESH_TOKEN);
      return Promise.reject(error);
    }
  },
);
