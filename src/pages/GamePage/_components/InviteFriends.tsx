import { useFriends } from "@/modules/friendship/model/friendship.api";
import { useInviteToGame } from "@/modules/game/model/game.api";
import { MESSAGES } from "@/shared/common/constants";
import { useNotification } from "@/shared/hooks/useNotification";
import { Button } from "@/shared/ui/Button";
import { CopyOutlined } from "@ant-design/icons";
import { useState, type FC } from "react";

export const InviteFriends: FC = () => {
  const [open, setOpen] = useState(false);
  const { data } = useFriends();
  const { mutate: invite, isPending } = useInviteToGame();
  const { openNotification } = useNotification();

  const friends = data?.results ?? [];

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    openNotification("success", MESSAGES.LINK_COPIED);
  };

  return (
    <div className="flex flex-col gap-[5px]">
      <Button
        color="#201d60"
        type="primary"
        block
        onClick={() => setOpen((prev) => !prev)}
      >
        Пригласить друга
      </Button>

      {open && (
        <div className="flex flex-col rounded-md border border-[#e2e8f0] bg-white p-[5px] shadow-[0px_4px_6px_0px_rgba(0,0,0,0.1),0px_2px_4px_0px_rgba(0,0,0,0.1)]">
          <span className="text-muted-foreground px-2 py-1.5 text-[16px]">
            Друзья
          </span>

          {friends.map((friend) => (
            <button
              key={friend.id}
              type="button"
              disabled={isPending}
              onClick={() => invite(friend.id)}
              className="animate-def flex items-center gap-2 rounded px-2 py-1.5 text-left hover:bg-[#f1f5f9] disabled:opacity-50"
            >
              <span className="rounded-circle bg-gray size-8 shrink-0" />
              <span className="truncate text-[14px]">{friend.username}</span>
            </button>
          ))}

          <button
            type="button"
            onClick={copyLink}
            className="animate-def flex items-center justify-between gap-2 rounded px-2 py-1.5 hover:bg-[#f1f5f9]"
          >
            <span className="font-medium">Скопировать ссылку</span>
            <CopyOutlined />
          </button>
        </div>
      )}
    </div>
  );
};
