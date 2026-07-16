import { cn } from "@/shared/common/helpers/helpers";
import { useEffect, useRef, useState, type FC } from "react";
import { LocalGameResult } from "./_components/LocalGameResult";
import {
  createGame,
  holeNumber,
  makeMove,
  surrender,
  HOLES_PER_SIDE,
  type ILocalGameState,
  type LocalPlayer,
  type SowStep,
} from "./_model/engine";

// Задержки шагов анимации раскладки, мс
const STEP_DELAY: Record<SowStep["type"], number> = {
  take: 220,
  sow: 170,
  // Коргоол должен успеть «полежать» в тузе, прежде чем уйдёт в казан
  tuzCollect: 450,
  capture: 550,
  tuz: 550,
  sweep: 600,
};

// Шаги, которые подсвечивают лунку вспышкой
const FLASH_STEPS: SowStep["type"][] = ["capture", "tuz", "tuzCollect"];

interface IBoardView {
  holes: number[];
  kazans: [number, number];
  tuzes: [number | null, number | null];
}

interface IEffect {
  key: number;
  kind: SowStep["type"];
  hole?: number;
  kazan?: LocalPlayer;
}

const snapshotOf = (state: ILocalGameState): IBoardView => ({
  holes: [...state.holes],
  kazans: [...state.kazans],
  tuzes: [...state.tuzes],
});

// Применяет шаг анимации к рабочему снимку доски (мутирует его)
const applyStep = (view: IBoardView, step: SowStep) => {
  switch (step.type) {
    case "take":
      view.holes[step.hole] = 0;
      break;
    case "sow":
      view.holes[step.hole] += 1;
      break;
    case "tuzCollect":
      view.kazans[step.player] += step.amount;
      view.holes[step.hole] = 0;
      break;
    case "capture":
      view.kazans[step.player] += step.amount;
      view.holes[step.hole] = 0;
      break;
    case "tuz":
      view.kazans[step.player] += 3;
      view.holes[step.hole] = 0;
      view.tuzes[step.player] = step.hole;
      break;
    case "sweep":
      view.kazans[step.player] += step.amount;
      view.holes = view.holes.map(() => 0);
      break;
  }
};

const KORGOOL_CAP = 24;

const Korgools: FC<{ count: number; small?: boolean; cap?: number }> = ({
  count,
  small,
  cap = KORGOOL_CAP,
}) => (
  <span
    className={cn(
      "flex flex-wrap content-center items-center justify-center",
      small ? "gap-0.5" : "gap-0.75",
    )}
  >
    {Array.from({ length: Math.min(count, cap) }, (_, i) => (
      <span
        // key по позиции + новый последний коргоол получает анимацию появления
        key={i}
        className={cn(
          "rounded-circle bg-[#9f1239]",
          small ? "size-[7px]" : "size-2",
          i === count - 1 && "animate-sow",
        )}
      />
    ))}
  </span>
);

const Hole: FC<{
  count: number;
  side: LocalPlayer;
  active: boolean;
  isTuz: boolean;
  effect: IEffect | null;
  clickable: boolean;
  onClick: () => void;
}> = ({ count, side, active, isTuz, effect, clickable, onClick }) => {
  // Вспышка только на событиях (взятие/туз), не на укладке коргоола — сама
  // лунка при этом не масштабируется и не перемонтируется.
  const flash = effect && FLASH_STEPS.includes(effect.kind) ? effect : null;

  return (
    <button
      type="button"
      disabled={!clickable}
      onClick={onClick}
      className={cn(
        // Ширина тянется флексом: на 390px выходит 102px как в макете,
        // на узких экранах лунка ужимается, а не обрезается.
        "animate-def relative flex h-full min-w-0 flex-1 items-center justify-center overflow-clip rounded-xl border-2 px-1.5",
        side === 0 ? "bg-white" : "bg-[#e1a925]",
        active ? "border-[#34c759]" : "border-transparent",
        clickable && "cursor-pointer hover:brightness-95",
      )}
    >
      {isTuz && (
        <span className="rounded-circle absolute top-1/2 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 bg-[#32ade6]" />
      )}
      <span className="relative z-10 flex size-full items-center justify-center">
        <Korgools count={count} />
      </span>
      {flash && (
        <span
          // key перезапускает вспышку на каждом новом событии
          key={flash.key}
          className="animate-flash bg-secondary/50 pointer-events-none absolute inset-0 rounded-[10px]"
        />
      )}
    </button>
  );
};

// Цвет казана совпадает с цветом лунок игрока: игрок 1 — белый, игрок 2 — золотой
const Kazan: FC<{
  score: number;
  side: LocalPlayer;
  effect: IEffect | null;
}> = ({ score, side, effect }) => (
  <div
    className={cn(
      // Казан ужимается вместе с экраном: 74×130 в макете, минимум 48×88
      "relative flex h-[clamp(5.5rem,17dvh,8.125rem)] w-[clamp(3rem,14vw,4.625rem)] shrink-0 items-center justify-center overflow-clip rounded-2xl p-1.5",
      side === 0 ? "bg-white" : "bg-[#e1a925]",
    )}
  >
    <Korgools count={score} small cap={60} />
    {effect && (
      <span
        key={effect.key}
        className="animate-flash bg-secondary/40 pointer-events-none absolute inset-0"
      />
    )}
  </div>
);

// Игроки сидят по бокам телефона: игрок 1 слева, игрок 2 справа. Текст
// разворачиваем «верхом» от читателя — иначе он читается вверх ногами.
const TurnLabel: FC<{ active: boolean; side: LocalPlayer }> = ({
  active,
  side,
}) => (
  <span
    className={cn(
      "animate-def text-[16px] font-medium whitespace-nowrap",
      side === 0 ? "rotate-90" : "-rotate-90",
      active ? "text-[#00ff40]" : "text-white/20",
    )}
  >
    {active ? "Ваш ход!" : "Ход соперника"}
  </span>
);

// Кнопка-меню игрока (⋯) с пунктом «Сдаться»
const SideMenu: FC<{
  side: LocalPlayer;
  open: boolean;
  onToggle: () => void;
  onSurrender: () => void;
}> = ({ side, open, onToggle, onSurrender }) => (
  <div
    className={cn(
      // py-16 доски = 64px, кнопка занимает 16..64px — не перекрывает лунки
      "absolute z-20",
      side === 0 ? "bottom-4 left-2" : "top-4 right-2",
    )}
  >
    <button
      type="button"
      aria-label="Меню игрока"
      onClick={onToggle}
      className="animate-def flex size-12 items-center justify-center rounded-xl border border-[#e4e4e7] bg-white text-[20px] leading-none font-bold tracking-widest hover:bg-[#f1f5f9]"
    >
      ···
    </button>
    {open && (
      <div
        className={cn(
          "absolute w-[min(213px,calc(100vw-1rem))] rounded-lg bg-white p-[5px] shadow-[0px_4px_12px_0px_rgba(0,0,0,0.25)]",
          // панель раскрывается внутрь доски и повёрнута к своему игроку
          side === 0 ? "bottom-14 left-0" : "top-14 right-0 rotate-180",
        )}
      >
        <button
          type="button"
          onClick={onSurrender}
          className="animate-def flex h-12 w-full items-center gap-2 rounded-[5px] bg-[#f1f5f9] px-4 text-left hover:bg-[#e2e8f0]"
        >
          🏳️ Сдаться
        </button>
      </div>
    )}
  </div>
);

export const LocalGamePage: FC = () => {
  const [game, setGame] = useState<ILocalGameState>(createGame);
  // Снимок доски, отображаемый во время анимации (иначе показываем game)
  const [view, setView] = useState<IBoardView | null>(null);
  const [effect, setEffect] = useState<IEffect | null>(null);
  const [menuFor, setMenuFor] = useState<LocalPlayer | null>(null);

  const timersRef = useRef<number[]>([]);
  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };
  useEffect(() => clearTimers, []);

  const shown = view ?? snapshotOf(game);
  const isAnimating = view !== null;

  const playMove = (localHole: number) => {
    const result = makeMove(game, localHole);
    if (!result) return;

    const work = snapshotOf(game);
    setView(snapshotOf(game));

    let at = 0;
    result.steps.forEach((step, i) => {
      at += STEP_DELAY[step.type];
      timersRef.current.push(
        window.setTimeout(() => {
          applyStep(work, step);
          setView({
            holes: [...work.holes],
            kazans: [...work.kazans],
            tuzes: [...work.tuzes],
          });
          setEffect({
            key: i,
            kind: step.type,
            hole: "hole" in step ? step.hole : undefined,
            kazan: "player" in step ? step.player : undefined,
          });
        }, at),
      );
    });

    timersRef.current.push(
      window.setTimeout(() => {
        setView(null);
        setEffect(null);
        setGame(result.state);
      }, at + 350),
    );
  };

  const onHoleClick = (side: LocalPlayer, localHole: number) => {
    if (isAnimating || game.finished || game.current !== side) return;
    playMove(localHole);
  };

  const onSurrender = (player: LocalPlayer) => {
    setMenuFor(null);
    clearTimers();
    setView(null);
    setEffect(null);
    setGame((prev) => surrender(prev, player));
  };

  if (game.finished && !isAnimating)
    return (
      <LocalGameResult state={game} onRestart={() => setGame(createGame())} />
    );

  const holeRow = (side: LocalPlayer, localHole: number) => {
    const globalIndex = side * HOLES_PER_SIDE + localHole;
    const count = shown.holes[globalIndex];
    const isTuz =
      shown.tuzes[0] === globalIndex || shown.tuzes[1] === globalIndex;
    const active = !game.finished && game.current === side;
    const holeEffect = effect?.hole === globalIndex ? effect : null;

    const number = (
      <span className="w-3 shrink-0 text-center text-[15px] font-medium text-white">
        {holeNumber(globalIndex)}
      </span>
    );
    const countLabel = (
      <span className="w-5 shrink-0 text-center text-[12px] text-white">
        {count}
      </span>
    );

    return (
      <div key={globalIndex} className="flex min-w-0 flex-1 items-center gap-0.5">
        {side === 0 ? number : countLabel}
        <Hole
          count={count}
          side={side}
          active={active}
          isTuz={isTuz}
          effect={holeEffect}
          clickable={active && !isAnimating && count > 0}
          onClick={() => onHoleClick(side, localHole)}
        />
        {side === 0 ? countLabel : number}
      </div>
    );
  };

  return (
    <div className="relative flex h-dvh items-stretch justify-between gap-1 overflow-hidden bg-[#082015] px-2 py-16">
      {menuFor !== null && (
        <button
          type="button"
          aria-label="Закрыть меню"
          onClick={() => setMenuFor(null)}
          className="fixed inset-0 z-10 cursor-default"
        />
      )}

      {/* Лунки игрока 1: №1-9 сверху вниз */}
      <div className="flex max-w-34.5 min-w-0 flex-1 flex-col gap-1">
        {Array.from({ length: HOLES_PER_SIDE }, (_, i) => holeRow(0, i))}
      </div>

      {/* Центр: сверху всё про игрока 1 (белый), снизу — про игрока 2 (золотой) */}
      <div className="flex flex-col items-center justify-between py-2">
        <TurnLabel active={!game.finished && game.current === 0} side={0} />

        <div className="flex flex-col items-center gap-3">
          <div className="flex flex-col items-center gap-1">
            <span className="rotate-90 text-[16px] font-medium text-white">
              {shown.kazans[0]}
            </span>
            <span className="rounded-circle size-3 bg-[#32ade6]" />
            <Kazan
              score={shown.kazans[0]}
              side={0}
              effect={effect?.kazan === 0 ? effect : null}
            />
          </div>
          <div className="flex flex-col items-center gap-1">
            <Kazan
              score={shown.kazans[1]}
              side={1}
              effect={effect?.kazan === 1 ? effect : null}
            />
            <span className="rounded-circle size-3 bg-[#32ade6]" />
            <span className="-rotate-90 text-[16px] font-medium text-white">
              {shown.kazans[1]}
            </span>
          </div>
        </div>

        <TurnLabel active={!game.finished && game.current === 1} side={1} />
      </div>

      {/* Лунки игрока 2: №1 снизу, №9 сверху — движение против часовой стрелки */}
      <div className="flex max-w-34.5 min-w-0 flex-1 flex-col-reverse gap-1">
        {Array.from({ length: HOLES_PER_SIDE }, (_, i) => holeRow(1, i))}
      </div>

      <SideMenu
        side={0}
        open={menuFor === 0}
        onToggle={() => setMenuFor((prev) => (prev === 0 ? null : 0))}
        onSurrender={() => onSurrender(0)}
      />
      <SideMenu
        side={1}
        open={menuFor === 1}
        onToggle={() => setMenuFor((prev) => (prev === 1 ? null : 1))}
        onSurrender={() => onSurrender(1)}
      />
    </div>
  );
};
