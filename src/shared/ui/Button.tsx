import { ConfigProvider, Button as AntdButton } from "antd";
import type { ButtonProps } from "antd";
import type { FC } from "react";

interface Props extends Omit<ButtonProps, "color"> {
  color?: string;
}

export const Button: FC<Props> = ({ color, ...props }) => {
  if (!color) return <AntdButton {...props} />;

  return (
    <ConfigProvider theme={{ token: { colorPrimary: color } }}>
      <AntdButton {...props} />
    </ConfigProvider>
  );
};
