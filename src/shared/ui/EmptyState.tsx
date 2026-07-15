import type { FC, ReactNode } from "react";
import { cn } from "../common/helpers/helpers";

interface Props {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export const EmptyState: FC<Props> = ({
  icon,
  title,
  description,
  action,
  className,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 px-6 py-12 text-center",
        className,
      )}
    >
      {icon && (
        <div className="text-muted-foreground flex size-16 items-center justify-center rounded-circle bg-white [&_svg]:size-8">
          {icon}
        </div>
      )}
      <div className="flex flex-col gap-1">
        <p className="text-primary text-[16px] font-medium">{title}</p>
        {description && (
          <p className="text-muted-foreground text-[14px] leading-[140%]">
            {description}
          </p>
        )}
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
};
