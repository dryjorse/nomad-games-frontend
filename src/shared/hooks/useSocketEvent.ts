import { useEffect, useRef } from "react";
import { getSocket, type EnumSocketEvent } from "../common/socket";

// Подписка на событие сокета внутри компонента. Гарантирует подключение,
// использует всегда актуальный handler (через ref) и снимает слушатель
// при размонтировании. Сам сокет — общий синглтон, его не рвём.
export const useSocketEvent = <T = unknown>(
  event: EnumSocketEvent,
  handler: (payload: T) => void,
) => {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const socket = getSocket();
    if (!socket.connected) socket.connect();

    const listener = (payload: T) => handlerRef.current(payload);
    socket.on(event, listener);

    return () => {
      socket.off(event, listener);
    };
  }, [event]);
};
