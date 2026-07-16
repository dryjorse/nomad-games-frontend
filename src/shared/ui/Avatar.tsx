import type { FC } from "react";
import { cn } from "../common/helpers/helpers";

// Аватарка игрока: при отсутствии своей — дефолтный силуэт.
export const Avatar: FC<{
  src?: string | null;
  alt?: string;
  className?: string;
}> = ({ src, alt = "", className }) => (
  <span
    className={cn(
      "rounded-circle bg-gray shrink-0 overflow-hidden",
      className,
    )}
  >
    <img
      src={src || "/icons/default-ava.svg"}
      alt={alt}
      className="size-full object-cover"
    />
  </span>
);
