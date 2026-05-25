import { Form, type FormItemProps } from "antd";
import type { FC } from "react";
import { cn } from "../common/helpers/helpers";

export const FormItem: FC<FormItemProps> = ({ className = "", ...props }) => {
  return (
    <Form.Item
      className={cn("[&_.ant-form-item-label]:pb-0.5!", className)}
      {...props}
    />
  );
};
