import {
  applyAction,
  computeWinner,
  listLegalActions,
  type Action,
  type GameState,
  type Player,
} from "./index";

export type AiDifficulty = "easy" | "medium" | "hard";

export type AiOptions = {
  difficulty?: AiDifficulty;
  maxDepth?: number;
};

function depthForDifficulty(difficulty: AiDifficulty): number {
  switch (difficulty) {
    case "easy":
      return 2;
    case "hard":
      return 4;
    case "medium":
    default:
      return 3;
  }
}

function scoreTerminal(
  winner: Player | null,
  maximizing: Player,
  depthLeft: number
): number {
  if (!winner) return 0;
  if (winner === maximizing) return 100 + depthLeft;
  return -100 - depthLeft;
}

function minimax(
  state: GameState,
  depthLeft: number,
  maximizing: Player
): number {
  const winner = computeWinner(state);
  if (winner || depthLeft <= 0) {
    return scoreTerminal(winner, maximizing, depthLeft);
  }

  const legal = listLegalActions(state);
  if (legal.length === 0) return 0;

  const isMax = state.turn === maximizing;
  let best = isMax ? -Infinity : Infinity;

  for (const action of legal) {
    const next = applyAction(state, action);
    const score = minimax(next, depthLeft - 1, maximizing);
    if (isMax) {
      if (score > best) best = score;
    } else {
      if (score < best) best = score;
    }
  }

  return best;
}

export function chooseAiAction(
  state: GameState,
  options: AiOptions = {}
): Action | null {
  const legal = listLegalActions(state);
  if (legal.length === 0) return null;

  const depth =
    options.maxDepth ?? depthForDifficulty(options.difficulty ?? "medium");
  const maximizing = state.turn;

  let bestAction: Action = legal[0];
  let bestScore = -Infinity;

  for (const action of legal) {
    const next = applyAction(state, action);
    const score = minimax(next, depth - 1, maximizing);
    if (score > bestScore) {
      bestScore = score;
      bestAction = action;
    }
  }

  return bestAction;
}
