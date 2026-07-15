import { useOpenGames } from "@/modules/game/model/game.api";
import SearchIcon from "@/shared/assets/icons/search.svg?react";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { useInfiniteScroll } from "@/shared/hooks/useInfiniteScroll";
import { EmptyState } from "@/shared/ui/EmptyState";
import { Input } from "@/shared/ui/Input";
import { Spin } from "antd";
import { useState, type FC } from "react";

export const GamesList: FC = () => {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search.trim());

  const {
    data,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useOpenGames(debouncedSearch);

  const games = data?.pages.flatMap((page) => page.results) ?? [];

  const sentinelRef = useInfiniteScroll({
    hasNextPage: !!hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  });

  return (
    <div className="flex flex-1 flex-col">
      <h1 className="title">Комнаты</h1>
      <Input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Найти комнату по имени"
        icon={<SearchIcon />}
        className="my-4!"
      />

      {isLoading ? (
        <div className="flex flex-1 items-center justify-center py-12">
          <Spin />
        </div>
      ) : games.length ? (
        <>
          <ul className="flex flex-col gap-2">
            {games.map((game) => (
              <li
                key={game.id}
                className="flex items-center justify-between rounded-xl bg-white px-4 py-3"
              >
                <span className="truncate font-medium">
                  {game.firstPlayer.username}
                </span>
              </li>
            ))}
          </ul>
          <div ref={sentinelRef} />
          {isFetchingNextPage && (
            <div className="flex justify-center py-2">
              <Spin size="small" />
            </div>
          )}
        </>
      ) : (
        <EmptyState
          className="flex-1"
          icon={<SearchIcon />}
          title={debouncedSearch ? "Ничего не найдено" : "Открытых комнат пока нет"}
          description={
            debouncedSearch
              ? `По запросу «${debouncedSearch}» комнат не найдено`
              : "Создайте свою комнату и дождитесь соперника"
          }
        />
      )}
    </div>
  );
};
