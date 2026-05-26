import { createContext } from "react";
import type { NotificationType } from "../AlertProvider";

export interface IAlertContext {
  openNotification: (type: NotificationType, message: string) => void;
}

export const AlertContext = createContext<IAlertContext>({} as IAlertContext);
