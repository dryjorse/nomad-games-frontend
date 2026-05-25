import { ConfigProvider } from "antd";
import type { FC, PropsWithChildren } from "react";

export const AntdProvider: FC<PropsWithChildren> = ({ children }) => {
  return (
    <ConfigProvider
      theme={{
        token: { colorPrimary: "#272e66" },
        components: {
          Form: { itemMarginBottom: 20 },
          Button: {
            controlHeight: 48,
            fontWeight: 500,
            fontSize: 16,
            borderRadius: 12,
          },
        },
      }}
    >
      {children}
    </ConfigProvider>
  );
};
