import type { InputProps } from "antd";
import type { PasswordProps } from "antd/es/input/Password";
import type { FC, ReactNode } from "react";
import { Input as AntdInput } from "antd";
import { cn } from "../common/helpers/helpers";
import { EyeInvisibleOutlined, EyeOutlined } from "@ant-design/icons";

const baseClass =
  "placeholder:text-muted-foreground rounded-xl! p-3! text-[13px]!";

interface Props extends InputProps {
  icon?: ReactNode;
  iconPosition?: "prefix" | "suffix";
}

interface InputComponent extends FC<Props> {
  Password: FC<PasswordProps>;
}

const Input: InputComponent = ({
  className = "",
  icon,
  iconPosition = "suffix",
  ...props
}) => {
  return (
    <AntdInput
      {...props}
      {...(icon
        ? {
            [iconPosition]: (
              <span className="text-muted-foreground flex shrink-0 [&_svg]:size-6">
                {icon}
              </span>
            ),
          }
        : {})}
      className={cn(baseClass, className)}
    />
  );
};

Input.Password = ({ className = "", ...props }) => {
  return (
    <AntdInput.Password
      {...props}
      className={cn(baseClass, className)}
      iconRender={(visible) =>
        visible ? (
          <EyeOutlined style={{ fontSize: 18 }} />
        ) : (
          <EyeInvisibleOutlined style={{ fontSize: 18 }} />
        )
      }
    />
  );
};

export { Input };
