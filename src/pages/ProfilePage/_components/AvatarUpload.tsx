import { useChangeAvatar } from "@/modules/profile/model/profile.api";
import PlusIcon from "@/shared/assets/icons/plus.svg?react";
import { cn } from "@/shared/common/helpers/helpers";
import { useRef, useState, type ChangeEvent, type FC } from "react";
import { AvatarCropModal } from "./AvatarCropModal";

const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp";

interface Props {
  ava?: string | null;
  className?: string;
}

export const AvatarUpload: FC<Props> = ({ ava, className }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);

  const { mutateAsync: changeAvatar, isPending } = useChangeAvatar();

  const onSelectFile = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) setFile(selectedFile);
    event.target.value = "";
  };

  const onCrop = async (croppedFile: File) => {
    try {
      await changeAvatar(croppedFile);
      setFile(null);
    } catch {}
  };

  return (
    <>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={cn(
          "animate-def flex size-20.5 cursor-pointer items-center justify-center overflow-hidden rounded-[20px] border border-dashed border-gray-200 bg-white text-zinc-400 hover:border-zinc-400",
          ava && "border-solid",
          className,
        )}
      >
        {ava ? (
          <img src={ava} alt="Аватарка" className="size-full object-cover" />
        ) : (
          <PlusIcon className="h-5 w-5" />
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES}
        className="hidden!"
        onChange={onSelectFile}
      />
      <AvatarCropModal
        file={file}
        loading={isPending}
        onCancel={() => setFile(null)}
        onConfirm={onCrop}
      />
    </>
  );
};
