import { useFriends } from "@/modules/friendship/model/friendship.api";
import { useInviteToGame } from "@/modules/game/model/game.api";
import { MESSAGES } from "@/shared/common/constants";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { useNotification } from "@/shared/hooks/useNotification";
import { Avatar } from "@/shared/ui/Avatar";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { CopyOutlined, SearchOutlined } from "@ant-design/icons";
import { Dropdown, Spin } from "antd";
import { memo, useState, type FC } from "react";

// memo: без пропсов — не участвует в ре-рендерах страницы (например, при
// переключении switch), внутри тяжёлый antd Dropdown.
export const InviteFriends: FC = memo(() => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search.trim());

  // Список друзей нужен только в открытом дропдауне — до этого не запрашиваем.
  const { data, isLoading } = useFriends(debouncedSearch, open);
  const { mutate: invite, isPending } = useInviteToGame();
  const { openNotification } = useNotification();

  const friends = data?.results ?? [];

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    openNotification("success", MESSAGES.LINK_COPIED);
  };

  return (
    <Dropdown
      trigger={["click"]}
      open={open}
      onOpenChange={setOpen}
      placement="bottomLeft"
      popupRender={() => (
        <div className="flex min-w-70 flex-col rounded-md border border-[#e2e8f0] bg-white p-1.25 shadow-[0px_4px_6px_0px_rgba(0,0,0,0.1),0px_2px_4px_0px_rgba(0,0,0,0.1)]">
          <Input
            autoFocus
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск друзей"
            icon={<SearchOutlined />}
            iconPosition="prefix"
            className="mb-1!"
            onClick={(e) => e.stopPropagation()}
          />

          <div className="flex max-h-60 flex-col overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-4">
                <Spin size="small" />
              </div>
            ) : friends.length ? (
              friends.map((friend) => (
                <button
                  key={friend.id}
                  type="button"
                  disabled={isPending}
                  onClick={() => invite(friend.id)}
                  className="animate-def flex items-center gap-2 rounded px-2 py-1.5 text-left hover:bg-[#f1f5f9] disabled:opacity-50"
                >
                  <Avatar
                    src={friend.ava}
                    alt={friend.username}
                    className="size-8"
                  />
                  <span className="truncate text-[14px]">{friend.username}</span>
                </button>
              ))
            ) : (
              <span className="text-muted-foreground px-2 py-3 text-center text-[13px]">
                {debouncedSearch ? "Друзья не найдены" : "У вас пока нет друзей"}
              </span>
            )}
          </div>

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
    >
      <div>
        <Button color="#201d60" type="primary" block>
          Пригласить друга
        </Button>
      </div>
    </Dropdown>
  );
});
