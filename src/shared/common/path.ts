export const PATH = {
  MAIN: "/",
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",
  FORGOT_PASSWORD: "/forgot-password",
  QUEUE: "/games/queue",
  LOCAL_GAME: "/games/local",
  GAMES: "/games",
  GAME_CREATE: "/games/create",
  GAME: "/games/:id",
  NOTIFICATIONS: "/notifications",
  RATING: "/rating",
  FRIENDS: "/friends",
  PROFILE: "/profile",
  RESET_PASSWORD: "/reset-password",
} as const;

export const REDIRECT_PARAM = "redirect";

export const buildLoginPath = (returnTo: string) =>
  `${PATH.LOGIN}?${REDIRECT_PARAM}=${encodeURIComponent(returnTo)}`;

export const getAuthRedirect = (searchParams: URLSearchParams) => {
  const redirect = searchParams.get(REDIRECT_PARAM);
  return redirect?.startsWith("/") ? redirect : PATH.MAIN;
};

export const formatPath = (path: string, params: Record<string, string>) =>
  Object.entries(params).reduce(
    (result, [key, value]) => result.replace(`:${key}`, value),
    path,
  );
