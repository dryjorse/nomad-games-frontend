import { CloseOutlined, LoadingOutlined } from "@ant-design/icons";
import { Modal } from "antd";
import type { FC, ReactNode } from "react";
import { cn } from "../common/helpers/helpers";

interface Props {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmText: string;
  cancelText?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: FC<Props> = ({
  open,
  title,
  description,
  confirmText,
  cancelText = "Отмена",
  danger,
  loading,
  onConfirm,
  onCancel,
}) => {
  return (
    <Modal
      open={open}
      footer={null}
      closable={false}
      centered
      width={340}
      onCancel={loading ? undefined : onCancel}
      styles={{ container: { padding: 0, overflow: "hidden" }, body: { padding: 0 } }}
    >
      <div className="flex flex-col gap-4 p-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-[18px] leading-[30px] font-semibold text-[#09090b]">
              {title}
            </h2>
            <button
              type="button"
              aria-label="Закрыть"
              onClick={onCancel}
              disabled={loading}
              className="mt-1 text-[#09090b] disabled:opacity-50"
            >
              <CloseOutlined style={{ fontSize: 16 }} />
            </button>
          </div>
          <p className="text-[14px] leading-[20px] text-[#71717a]">
            {description}
          </p>
        </div>
        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex h-9 flex-1 items-center justify-center rounded-md bg-[#f4f4f5] px-4 text-[14px] font-medium text-[#09090b] disabled:opacity-50"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={cn(
              "bg-primary flex h-9 flex-1 items-center justify-center rounded-md px-4 text-[14px] font-medium text-white disabled:opacity-70",
              danger && "bg-desctructive",
            )}
          >
            {loading ? <LoadingOutlined /> : confirmText}
          </button>
        </div>
      </div>
    </Modal>
  );
};
