import { ConfigProvider, Button as AntdButton } from "antd";
import type { ButtonProps } from "antd";
import type { FC, MouseEvent } from "react";
import { useHref, useLinkClickHandler } from "react-router-dom";

interface Props extends Omit<ButtonProps, "color"> {
  color?: string;
  to?: string;
}

export const Button: FC<Props> = ({ color, to, onClick, ...props }) => {
  const href = useHref(to ?? "");
  const handleLinkClick = useLinkClickHandler<HTMLElement>(to ?? "");

  const linkProps: Partial<ButtonProps> = to
    ? {
        href,
        onClick: (e: MouseEvent<HTMLElement>) => {
          onClick?.(e);
          if (!e.defaultPrevented) handleLinkClick(e);
        },
      }
    : { onClick };

  const button = <AntdButton {...props} {...linkProps} />;

  if (!color) return button;

  return (
    <ConfigProvider theme={{ token: { colorPrimary: color } }}>
      {button}
    </ConfigProvider>
  );
};
