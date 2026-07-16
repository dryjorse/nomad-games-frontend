// Движок «Тогуз коргоол» для локальной игры. Чистые функции без побочных
// эффектов; каждое действие возвращает новое состояние + список шагов
// (SowStep) для покадровой анимации раскладки.

export type LocalPlayer = 0 | 1;

export interface ILocalGameState {
  /** 18 лунок: индексы 0..8 — лунки №1-9 игрока 1, 9..17 — №1-9 игрока 2 */
  holes: number[];
  /** Казаны (счёт) игроков */
  kazans: [number, number];
  /** Глобальный индекс лунки-туза каждого игрока (туз всегда на стороне соперника) */
  tuzes: [number | null, number | null];
  current: LocalPlayer;
  finished: boolean;
  /** null при finished === true означает ничью */
  winner: LocalPlayer | null;
}

export type SowStep =
  /** Коргоолы взяты из лунки — она опустела */
  | { type: "take"; hole: number }
  /** Один коргоол положен в лунку */
  | { type: "sow"; hole: number }
  /** Коргоолы, попавшие в туз за время раскладки, уходят в казан владельца */
  | { type: "tuzCollect"; hole: number; amount: number; player: LocalPlayer }
  /** Взятие: чётное число коргоолов из лунки соперника уходит в казан */
  | { type: "capture"; hole: number; amount: number; player: LocalPlayer }
  /** Создание туза: 3 коргоола уходят в казан, лунка помечается */
  | { type: "tuz"; hole: number; player: LocalPlayer }
  /** Сопернику нечем ходить — остаток доски уходит в казан игрока */
  | { type: "sweep"; player: LocalPlayer; amount: number };

export const HOLES_PER_SIDE = 9;
export const TOTAL_HOLES = HOLES_PER_SIDE * 2;
export const WIN_SCORE = 82;

export const ownerOf = (hole: number): LocalPlayer =>
  hole < HOLES_PER_SIDE ? 0 : 1;

/** Локальный номер лунки (1-9) по глобальному индексу */
export const holeNumber = (hole: number) => (hole % HOLES_PER_SIDE) + 1;

export const createGame = (first: LocalPlayer = 0): ILocalGameState => ({
  holes: Array<number>(TOTAL_HOLES).fill(9),
  kazans: [0, 0],
  tuzes: [null, null],
  current: first,
  finished: false,
  winner: null,
});

export const canMove = (state: ILocalGameState, player: LocalPlayer) =>
  state.holes
    .slice(player * HOLES_PER_SIDE, (player + 1) * HOLES_PER_SIDE)
    .some((count) => count > 0);

const tuzOwnerOf = (
  state: ILocalGameState,
  hole: number,
): LocalPlayer | null => {
  if (state.tuzes[0] === hole) return 0;
  if (state.tuzes[1] === hole) return 1;
  return null;
};

// Итог после того, как все проверки конца партии сработали
const resolveResult = (state: ILocalGameState) => {
  const [first, second] = state.kazans;
  state.finished = true;
  state.winner = first === second ? null : first > second ? 0 : 1;
};

/**
 * Ход игрока state.current из своей лунки localHole (0..8).
 * Возвращает null, если ход невозможен (пустая лунка или партия окончена).
 */
export const makeMove = (
  prev: ILocalGameState,
  localHole: number,
): { state: ILocalGameState; steps: SowStep[] } | null => {
  if (prev.finished) return null;

  const player = prev.current;
  const opponent: LocalPlayer = player === 0 ? 1 : 0;
  const source = player * HOLES_PER_SIDE + localHole;
  const count = prev.holes[source];

  if (!count) return null;

  const state: ILocalGameState = {
    ...prev,
    holes: [...prev.holes],
    kazans: [...prev.kazans],
    tuzes: [...prev.tuzes],
  };
  const steps: SowStep[] = [{ type: "take", hole: source }];

  state.holes[source] = 0;

  // Раскладывание: при count > 1 первый коргоол возвращается в эту же лунку,
  // при count === 1 единственный коргоол идёт сразу в следующую.
  const start = count === 1 ? source + 1 : source;

  let last = source;
  for (let i = 0; i < count; i++) {
    const hole = (start + i) % TOTAL_HOLES;
    // В туз коргоол тоже кладём — заберём его в казан в конце раскладки,
    // чтобы попадание было видно на доске.
    state.holes[hole] += 1;
    steps.push({ type: "sow", hole });
    last = hole;
  }

  // Раскладка окончена — всё, что попало в тузы, уходит их владельцам
  ([0, 1] as LocalPlayer[]).forEach((owner) => {
    const tuz = state.tuzes[owner];
    if (tuz === null) return;

    const amount = state.holes[tuz];
    if (!amount) return;

    state.kazans[owner] += amount;
    state.holes[tuz] = 0;
    steps.push({ type: "tuzCollect", hole: tuz, amount, player: owner });
  });

  // Спецправила применяются только если последний коргоол лёг в обычную
  // лунку соперника (не в туз)
  if (tuzOwnerOf(state, last) === null && ownerOf(last) === opponent) {
    const landed = state.holes[last];

    const opponentTuz = state.tuzes[opponent];
    const canCreateTuz =
      landed === 3 &&
      holeNumber(last) !== 9 &&
      state.tuzes[player] === null &&
      (opponentTuz === null || holeNumber(opponentTuz) !== holeNumber(last));

    if (canCreateTuz) {
      state.kazans[player] += 3;
      state.holes[last] = 0;
      state.tuzes[player] = last;
      steps.push({ type: "tuz", hole: last, player });
    } else if (landed % 2 === 0) {
      state.kazans[player] += landed;
      state.holes[last] = 0;
      steps.push({ type: "capture", hole: last, amount: landed, player });
    }
  }

  // Конец партии: набран нужный счёт
  if (state.kazans[0] >= WIN_SCORE || state.kazans[1] >= WIN_SCORE) {
    state.finished = true;
    state.winner = state.kazans[0] >= WIN_SCORE ? 0 : 1;
    return { state, steps };
  }

  // Сопернику нечем ходить — остаток доски переходит игроку, у которого
  // коргоолы ещё есть, после чего подводится итог (81:81 — ничья)
  if (!canMove(state, opponent)) {
    const rest = state.holes.reduce((sum, n) => sum + n, 0);
    if (rest > 0) {
      state.kazans[player] += rest;
      state.holes = state.holes.map(() => 0);
      steps.push({ type: "sweep", player, amount: rest });
    }
    resolveResult(state);
    return { state, steps };
  }

  state.current = opponent;
  return { state, steps };
};

/** Сдача: победа сразу присуждается сопернику */
export const surrender = (
  prev: ILocalGameState,
  player: LocalPlayer,
): ILocalGameState => ({
  ...prev,
  finished: true,
  winner: player === 0 ? 1 : 0,
});
