"use client";

import { notification } from "antd";
import { type FC, type PropsWithChildren } from "react";
import { AlertContext } from "./model/context";

export type NotificationType = "success" | "info" | "warning" | "error";

export const AlertProvider: FC<PropsWithChildren> = ({ children }) => {
  const [api, contextHolder] = notification.useNotification();

  const openNotification = (type: NotificationType, message: string): void => {
    api[type]({
      title: message,
      duration: 3,
    });
  };

  return (
    <>
      <AlertContext.Provider value={{ openNotification }}>
        {contextHolder}
        {children}
      </AlertContext.Provider>
    </>
  );
};
