import { getCroppedImageFile } from "@/shared/common/helpers/image.helpers";
import { Modal, Slider } from "antd";
import { useEffect, useMemo, useState, type FC } from "react";
import Cropper, { type Area } from "react-easy-crop";

interface Props {
  file: File | null;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: (file: File) => void;
}

export const AvatarCropModal: FC<Props> = ({
  file,
  loading,
  onCancel,
  onConfirm,
}) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [cropArea, setCropArea] = useState<Area | null>(null);

  const imageSrc = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file],
  );

  useEffect(() => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCropArea(null);

    return () => {
      if (imageSrc) URL.revokeObjectURL(imageSrc);
    };
  }, [imageSrc]);

  const onOk = async () => {
    if (!imageSrc || !cropArea || !file) return;

    onConfirm(await getCroppedImageFile(imageSrc, cropArea, file.type));
  };

  return (
    <Modal
      open={!!file}
      title="Обрезка изображения"
      okText="Сохранить"
      cancelText="Отмена"
      confirmLoading={loading}
      cancelButtonProps={{ disabled: loading }}
      mask={{ closable: false }}
      centered
      onOk={onOk}
      onCancel={onCancel}
    >
      <div className="relative h-80 overflow-hidden rounded-xl bg-black">
        {imageSrc && (
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={1}
            showGrid={false}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_, areaPixels) => setCropArea(areaPixels)}
          />
        )}
      </div>
      <Slider
        min={1}
        max={3}
        step={0.05}
        value={zoom}
        onChange={setZoom}
        tooltip={{ open: false }}
        className="mt-4"
      />
    </Modal>
  );
};
