import type { Area } from "react-easy-crop";

// бэкенд в любом случае ужимает аватарку до 800px
const MAX_AVATAR_SIZE = 800;

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

export const getCroppedImageFile = async (
  imageSrc: string,
  cropArea: Area,
  sourceType: string,
) => {
  const image = await loadImage(imageSrc);

  const scale = Math.min(
    1,
    MAX_AVATAR_SIZE / Math.max(cropArea.width, cropArea.height),
  );

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(cropArea.width * scale);
  canvas.height = Math.round(cropArea.height * scale);

  canvas
    .getContext("2d")!
    .drawImage(
      image,
      cropArea.x,
      cropArea.y,
      cropArea.width,
      cropArea.height,
      0,
      0,
      canvas.width,
      canvas.height,
    );

  // png сохраняет прозрачность, остальные форматы ужимаем в jpeg
  const outputType = sourceType === "image/png" ? "image/png" : "image/jpeg";

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) =>
        result ? resolve(result) : reject(new Error("Failed to crop image")),
      outputType,
      0.92,
    );
  });

  return new File(
    [blob],
    outputType === "image/png" ? "avatar.png" : "avatar.jpg",
    { type: outputType },
  );
};
