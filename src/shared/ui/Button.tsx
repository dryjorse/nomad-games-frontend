import { ConfigProvider, Button as AntdButton } from "antd";
import type { ButtonProps } from "antd";
import { useMemo, type FC, type MouseEvent } from "react";
import { useHref, useLinkClickHandler } from "react-router-dom";

interface Props extends Omit<ButtonProps, "color"> {
  color?: string;
  to?: string;
}

export const Button: FC<Props> = ({ color, to, onClick, ...props }) => {
  const href = useHref(to ?? "");
  const handleLinkClick = useLinkClickHandler<HTMLElement>(to ?? "");

  // Стабильная ссылка на тему: без неё ConfigProvider пересчитывает cssinjs-стили
  // на каждый ре-рендер родителя (например, при переключении switch на странице).
  const theme = useMemo(
    () => (color ? { token: { colorPrimary: color } } : undefined),
    [color],
  );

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

  if (!theme) return button;

  return <ConfigProvider theme={theme}>{button}</ConfigProvider>;
};
