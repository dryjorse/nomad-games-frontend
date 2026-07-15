import { io, type Socket } from "socket.io-client";
import { ACCESS_TOKEN, BASE_URL } from "./constants";

// Сокет-сервер живёт на origin бэкенда (BASE_URL заканчивается на /api)
const SOCKET_URL = new URL(BASE_URL).origin;

// Зеркало EnumSocketEvent с бэкенда (src/common/types.ts)
export const EnumSocketEvent = {
  GAME_FOUND: "gameFound",
  PLAYER_JOINED: "playerJoined",
  GAME_EDITED: "gameEdited",
  PLAYER_KICKED: "playerKicked",
  GAME_CLOSED: "gameClosed",
  PLAYER_LEAVED: "playerLeaved",
  NOTIFICATION_ARRIVED: "notificationArrived",
  GAME_STARTED: "gameStarted",
  RIVAL_MOVED: "rivalMoved",
  GAME_FINISHED: "gameFinished",
  RIVAL_GIVED_UP: "rivalGivedUp",
  DRAW_REQUESTED: "drawRequested",
  DRAW_DECLINED: "drawDeclined",
} as const;
export type EnumSocketEvent =
  (typeof EnumSocketEvent)[keyof typeof EnumSocketEvent];

let socket: Socket | null = null;

export const getSocket = (): Socket => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: false,
      // функция вызывается при каждом (пере)подключении — всегда актуальный токен
      auth: (cb) => cb({ token: localStorage.getItem(ACCESS_TOKEN) ?? "" }),
    });
  }
  return socket;
};

export const disconnectSocket = () => {
  socket?.disconnect();
};
