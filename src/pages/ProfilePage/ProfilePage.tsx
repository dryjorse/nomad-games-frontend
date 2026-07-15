import type { FC } from "react";
import { ProfileForm } from "./_components/ProfileForm";
import { ProfileActions } from "./_components/ProfileActions";

export const ProfilePage: FC = () => {
  return (
    <div className="container-custom flex min-h-screen flex-col justify-between gap-12 pt-6">
      <ProfileForm />
      <ProfileActions />
    </div>
  );
};
