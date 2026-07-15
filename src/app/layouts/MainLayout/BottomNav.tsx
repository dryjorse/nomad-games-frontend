import { PATH } from "@/shared/common/path";
import { cn } from "@/shared/common/helpers/helpers";
import type { FC } from "react";
import { NavLink } from "react-router-dom";
import HomeIcon from "@/shared/assets/icons/home.svg?react";
import NotificationsIcon from "@/shared/assets/icons/notifications.svg?react";
import StatsIcon from "@/shared/assets/icons/stats.svg?react";
import FriendsIcon from "@/shared/assets/icons/friends.svg?react";
import ProfileIcon from "@/shared/assets/icons/profile.svg?react";

const LINKS = [
  { path: PATH.MAIN, Icon: HomeIcon },
  { path: PATH.NOTIFICATIONS, Icon: NotificationsIcon },
  { path: PATH.RATING, Icon: StatsIcon },
  { path: PATH.FRIENDS, Icon: FriendsIcon },
  { path: PATH.PROFILE, Icon: ProfileIcon },
];

export const BottomNav: FC = () => {
  return (
    <div className="fixed right-0 bottom-0 left-0 flex items-center justify-between bg-white px-8 py-4.5">
      {LINKS.map(({ path, Icon }) => (
        <NavLink
          key={path}
          to={path}
          className={({ isActive }) =>
            cn(
              "animate-def flex flex-col items-center text-zinc-500",
              isActive && "text-blue",
            )
          }
        >
          <Icon className="h-5 w-5" />
        </NavLink>
      ))}
    </div>
  );
};
