import { cn } from "@/shared/common/helpers/helpers";
import { PATH } from "@/shared/common/path";
import type { FC } from "react";
import { useNavigate } from "react-router-dom";
import type { ILocalGameState } from "../_model/engine";

const ScoreCard: FC<{ name: string; score: number; isWinner: boolean }> = ({
  name,
  score,
  isWinner,
}) => (
  <div
    className={cn(
      "flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border p-4 text-center",
      isWinner
        ? "border-[#e1a925] bg-[#e1a925]/20 text-[#e1a925]"
        : "border-white/10 bg-[#adadad]/20 text-[#9b9b9b]",
    )}
  >
    <span className="text-[18px] leading-[1.3] font-medium">{name}</span>
    <span className="text-[24px] leading-[1.2] font-bold tracking-[-1px]">
      {score}
    </span>
    <span className="text-[14px] leading-[1.4]">шара</span>
  </div>
);

// Экран результата локальной партии: победа одного из игроков или ничья
export const LocalGameResult: FC<{
  state: ILocalGameState;
  onRestart: () => void;
}> = ({ state, onRestart }) => {
  const navigate = useNavigate();
  const { winner, kazans } = state;
  const isDraw = winner === null;

  return (
    <div className="flex min-h-dvh flex-col bg-[#082015]">
      <div className="flex flex-1 items-center justify-center overflow-hidden px-4">
        <div
          className={cn(
            "flex flex-col items-center",
            // Результат повёрнут к победителю (стороны сидят по бокам телефона).
            // У повёрнутого блока ширина ложится по высоте экрана, а его
            // собственная высота — поперёк, поэтому размеры ограничиваем оба.
            isDraw
              ? "w-full max-w-87.5 gap-11"
              : "w-[min(350px,calc(100dvh-10rem))] gap-8",
            winner === 0 && "-rotate-90",
            winner === 1 && "rotate-90",
          )}
        >
          <img
            src={isDraw ? "/images/handshake.svg" : "/images/trophy.svg"}
            alt=""
            className={
              isDraw
                ? "h-auto w-[min(149px,45vw)]"
                : "aspect-105/123 h-[min(7.6875rem,30vw)]"
            }
          />
          <div className="flex w-full flex-col items-center gap-6">
            <h1 className="text-center text-[24px] leading-[1.2] font-bold tracking-[-1px] text-[#e1a925]">
              {isDraw ? "Ничья!" : `Игрок ${winner + 1} победил!`}
            </h1>
            <div className="flex w-full items-stretch gap-4">
              <ScoreCard
                name="Игрок 1"
                score={kazans[0]}
                isWinner={isDraw || winner === 0}
              />
              <ScoreCard
                name="Игрок 2"
                score={kazans[1]}
                isWinner={isDraw || winner === 1}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 px-5 pb-6">
        <button
          type="button"
          onClick={() => navigate(PATH.MAIN)}
          className="animate-def flex h-12 items-center justify-center gap-2.5 rounded-xl border border-[#eda700] font-medium text-[#eda700] hover:bg-[#eda700]/10"
        >
          Выйти
          <img src="/icons/logout-gold.svg" alt="" className="size-6" />
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="animate-def flex h-12 items-center justify-center gap-2.5 rounded-xl bg-[#eda700] font-medium text-[#18181b] hover:bg-[#d69600]"
        >
          {isDraw ? "Реванш" : "Играть заново"}
          <img src="/icons/refresh.svg" alt="" className="size-6" />
        </button>
      </div>
    </div>
  );
};
