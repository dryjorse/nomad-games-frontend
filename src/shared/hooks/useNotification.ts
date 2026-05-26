import { AlertContext } from "@/app/providers/model/context";
import { useContext } from "react";

export const useNotification = () => {
  const alertConfig = useContext(AlertContext);

  if (!alertConfig) {
    throw new Error("useNotification must be used within AlertProvider");
  }

  return {
    openNotification: alertConfig.openNotification,
  };
};
