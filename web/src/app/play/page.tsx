"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  applyAction,
  chooseAiAction,
  computeWinner,
  initialState,
  listLegalActions,
  type Action,
  type AiDifficulty,
  type GameState,
  type PieceType,
  type Player,
  type Square,
} from "@ttc/engine";

import { Button } from "@/components/ui/button";

type Selection =
  | { mode: "place"; piece: PieceType }
  | { mode: "move"; from: Square; piece: PieceType };

const FILES: Array<Square[0]> = ["a", "b", "c", "d"];
const RANKS: Array<Square[1]> = ["4", "3", "2", "1"];
const PIECE_LABEL: Record<Player, Record<PieceType, string>> = {
  W: {
    rook: "♖",
    knight: "♘",
    bishop: "♗",
    pawn: "♙",
  },
  B: {
    rook: "♜",
    knight: "♞",
    bishop: "♝",
    pawn: "♟",
  },
};

function formatPlayer(player: Player): string {
  return player === "W" ? "White" : "Black";
}

function placedCount(state: GameState, player: Player): number {
  return (Object.values(state.placed[player]) as boolean[]).filter(Boolean)
    .length;
}

function getSquareList(): Square[] {
  const squares: Square[] = [];
  for (const rank of RANKS) {
    for (const file of FILES) {
      squares.push(`${file}${rank}` as Square);
    }
  }
  return squares;
}

function squareLabel(square: Square): string {
  return `${square[0]}${square[1]}`;
}

export default function PlayPage() {
  const [state, setState] = useState<GameState>(() => initialState());
  const [selection, setSelection] = useState<Selection | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [mode, setMode] = useState<"hvh" | "hvc">("hvh");
  const [difficulty, setDifficulty] = useState<AiDifficulty>("medium");
  const [aiPlayer, setAiPlayer] = useState<Player>("B");
  const [isThinking, setIsThinking] = useState(false);
  const [coachMode, setCoachMode] = useState(false);
  const winner = computeWinner(state);
  const legalActions = useMemo(() => listLegalActions(state), [state]);
  const squares = useMemo(() => getSquareList(), []);

  const selectablePieces = useMemo(() => {
    const pieces = new Set<PieceType>();
    for (const action of legalActions) {
      if (action.type === "place") pieces.add(action.piece);
    }
    return Array.from(pieces);
  }, [legalActions]);

  const moveFromSquares = useMemo(() => {
    const squaresWithMoves = new Set<Square>();
    for (const action of legalActions) {
      if (action.type === "move") squaresWithMoves.add(action.from);
    }
    return squaresWithMoves;
  }, [legalActions]);

  const legalTargets = useMemo(() => {
    const targets = new Map<Square, Action>();
    if (!selection) return targets;
    for (const action of legalActions) {
      if (selection.mode === "place" && action.type === "place") {
        if (action.piece === selection.piece) {
          targets.set(action.to, action);
        }
      }
      if (selection.mode === "move" && action.type === "move") {
        if (action.from === selection.from) {
          targets.set(action.to, action);
        }
      }
    }
    return targets;
  }, [legalActions, selection]);

  const coachHints = useMemo(() => {
    if (!coachMode || winner) {
      return { bestAction: null as Action | null };
    }
    if (mode === "hvc" && state.turn === aiPlayer) {
      return { bestAction: null as Action | null };
    }
    const bestAction = chooseAiAction(state, { difficulty });
    return { bestAction };
  }, [aiPlayer, coachMode, difficulty, mode, state, winner]);

  useEffect(() => {
    const root = document.documentElement;
    const update = () => setIsDark(root.classList.contains("dark"));
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const base = initialState();
    setState(base);
    setSelection(null);
  }, [mode, aiPlayer]);

  useEffect(() => {
    if (winner) return;
    if (mode !== "hvc") return;
    if (state.turn !== aiPlayer) return;
    const legal = listLegalActions(state);
    if (legal.length === 0) return;

    setIsThinking(true);
    const timeout = window.setTimeout(() => {
      const action = chooseAiAction(state, { difficulty });
      if (!action) {
        setIsThinking(false);
        return;
      }
      const isLegal = legal.some(
        (candidate) => JSON.stringify(candidate) === JSON.stringify(action)
      );
      if (isLegal) {
        setState((prev) => applyAction(prev, action));
        setSelection(null);
      }
      setIsThinking(false);
    }, 200);

    return () => window.clearTimeout(timeout);
  }, [aiPlayer, difficulty, mode, state, winner]);


  function resetGame() {
    const base = initialState();
    setState(base);
    setSelection(null);
  }

  function applyLegalAction(action: Action) {
    setState((prev) => applyAction(prev, action));
    setSelection(null);
  }

  function handleSquareClick(square: Square) {
    if (winner) return;
    if (mode === "hvc" && state.turn === aiPlayer) return;
    const occupant = state.board[square];

    if (selection) {
      const action = legalTargets.get(square);
      if (action) {
        applyLegalAction(action);
      }
      if (
        occupant &&
        occupant.player === state.turn &&
        moveFromSquares.has(square)
      ) {
        if (selection.mode === "move" && selection.from === square) {
          setSelection(null);
        } else {
          setSelection({ mode: "move", from: square, piece: occupant.piece });
        }
      }
      return;
    }

    if (occupant && occupant.player === state.turn) {
      if (moveFromSquares.has(square)) {
        setSelection({ mode: "move", from: square, piece: occupant.piece });
      }
      return;
    }
  }

  function handlePieceSelect(piece: PieceType) {
    if (winner) return;
    if (mode === "hvc" && state.turn === aiPlayer) return;
    if (selection?.mode === "place" && selection.piece === piece) {
      setSelection(null);
      return;
    }
    setSelection({ mode: "place", piece });
  }

  function pieceSymbol(player: Player, piece: PieceType) {
    if (!isDark) return PIECE_LABEL[player][piece];
    const swapped = player === "W" ? "B" : "W";
    return PIECE_LABEL[swapped][piece];
  }

  function boardSymbol(piece: PieceType) {
    return PIECE_LABEL.W[piece];
  }

  const turnLabel = formatPlayer(state.turn);
  const phaseLabel =
    placedCount(state, state.turn) >= 3
      ? "Placement + movement"
      : "Placement only";

  return (
    <div className="min-h-screen bg-[#f6f1e7] px-6 py-16 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
        <header className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <div className="text-xs uppercase tracking-[0.3em] text-slate-600 dark:text-slate-300">
              Local match
            </div>
            <h1 className="font-display text-3xl md:text-4xl">Play local</h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Turn: <span className="font-semibold">{turnLabel}</span> ·{" "}
              {phaseLabel}
              {isThinking && (
                <span className="ml-2 inline-flex items-center gap-2 text-amber-700 dark:text-amber-300">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
                  AI thinking
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={resetGame}>
              Reset
            </Button>
            <Button asChild variant="secondary">
              <Link href="/">Back home</Link>
            </Button>
          </div>
        </header>

        {winner && (
          <section className="rounded-3xl border border-emerald-200/70 bg-emerald-50/80 px-6 py-4 text-emerald-900 shadow-sm dark:border-emerald-400/40 dark:bg-emerald-900/40 dark:text-emerald-50">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs uppercase tracking-[0.3em] text-emerald-700 dark:text-emerald-100">
                  Winner
                </div>
                <div className="font-display text-2xl">
                  {formatPlayer(winner)} takes the line
                </div>
              </div>
              <Button onClick={resetGame}>Play again</Button>
            </div>
          </section>
        )}

        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="self-start rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-[0_20px_60px_-40px_rgba(15,23,42,0.35)] dark:border-slate-700/60 dark:bg-slate-900/70">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400">
              <div>
                Mode: {mode === "hvh" ? "Human vs Human" : "Human vs Computer"}
              </div>
              {mode === "hvc" && <div>Difficulty: {difficulty}</div>}
            </div>
            <div className="grid grid-cols-4 gap-0 overflow-hidden rounded-2xl border border-slate-200/80 shadow-inner dark:border-slate-700/60">
              {squares.map((square, index) => {
                const occupant = state.board[square];
                const targetAction = legalTargets.get(square);
                const isTarget = Boolean(targetAction);
                const isCapture =
                  targetAction?.type === "move" && targetAction.capture;
                const isSelected =
                  selection?.mode === "move" && selection.from === square;
                const isSelectable =
                  occupant?.player === state.turn &&
                  moveFromSquares.has(square);
                const isDarkSquare =
                  (index % 4) % 2 === (Math.floor(index / 4) % 2);
                const isBestMove = coachHints.bestAction?.to === square;
                const occupantLabel = occupant
                  ? `${formatPlayer(occupant.player)} ${occupant.piece}`
                  : "empty";

                return (
                  <button
                    key={square}
                    type="button"
                    onClick={() => handleSquareClick(square)}
                    aria-label={`Square ${squareLabel(square)} ${occupantLabel}`}
                    className={[
                      "relative flex aspect-square items-center justify-center text-2xl font-semibold transition",
                      isDarkSquare
                        ? "bg-[#b58863] text-[#20160f]"
                        : "bg-[#f0d9b5] text-[#20160f]",
                      isTarget
                        ? isCapture
                          ? "shadow-[inset_0_0_0_3px_rgba(244,63,94,0.65)]"
                          : "shadow-[inset_0_0_0_3px_rgba(16,185,129,0.6)]"
                        : "",
                      !isTarget && isBestMove
                        ? "shadow-[inset_0_0_0_3px_rgba(134,239,172,0.75)]"
                        : "",
                      isSelected
                        ? "shadow-[inset_0_0_0_3px_rgba(59,130,246,0.65)]"
                        : "",
                      !winner && (isTarget || isSelectable)
                        ? "hover:-translate-y-0.5 hover:brightness-110"
                        : "cursor-default",
                    ].join(" ")}
                  >
                    <span
                      className={[
                        "absolute left-2 top-2 text-[0.6rem] uppercase",
                        isDarkSquare ? "text-white/70" : "text-[#8b5a2b]/80",
                      ].join(" ")}
                    >
                      {squareLabel(square)}
                    </span>
                    {occupant && (
                      <span
                        className={[
                          "relative flex h-12 w-12 items-center justify-center rounded-full text-2xl",
                          occupant.player === "W"
                            ? "bg-white/90 text-slate-900 shadow dark:bg-white/90 dark:text-slate-900"
                            : "bg-slate-900/90 text-slate-100 shadow dark:bg-slate-900/90 dark:text-slate-100",
                        ].join(" ")}
                      >
                        {boardSymbol(occupant.piece)}
                        {occupant.piece === "pawn" && (
                          <span
                            className={[
                              "absolute bottom-1 text-[0.65rem]",
                              occupant.player === "W"
                                ? "text-slate-700/80"
                                : "text-slate-200/80",
                            ].join(" ")}
                          >
                            {state.pawnDir[occupant.player] === "up" ? "▲" : "▼"}
                          </span>
                        )}
                      </span>
                    )}
                    {isBestMove && (
                      <span className="absolute bottom-2 right-2 h-3 w-3 rounded-full bg-emerald-200/80 ring-2 ring-emerald-300" />
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="flex flex-col gap-6">
            <div className="rounded-3xl border border-slate-200/80 bg-white/70 p-6 shadow-sm dark:border-slate-700/60 dark:bg-slate-900/70">
              <div className="text-xs uppercase tracking-[0.3em] text-slate-600 dark:text-slate-300">
                Match mode
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Pick whether you want to play another human or the computer.
                The AI only acts when it is the active player and always plays a
                legal move validated by the engine.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button
                  type="button"
                  variant={mode === "hvh" ? "default" : "secondary"}
                  onClick={() => setMode("hvh")}
                >
                  Human vs Human
                </Button>
                <Button
                  type="button"
                  variant={mode === "hvc" ? "default" : "secondary"}
                  onClick={() => setMode("hvc")}
                >
                  Human vs Computer
                </Button>
              </div>
              {mode === "hvc" && (
                <div className="mt-5">
                  <div className="text-xs uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">
                    Difficulty
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(["easy", "medium", "hard"] as AiDifficulty[]).map(
                      (level) => (
                        <Button
                          key={level}
                          type="button"
                          variant={difficulty === level ? "default" : "secondary"}
                          onClick={() => setDifficulty(level)}
                        >
                          {level}
                        </Button>
                      )
                    )}
                  </div>
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    Easy looks 2 plies ahead, Medium 3, Hard 4. Higher levels
                    are harder to trick.
                  </p>
                </div>
              )}
              <div className="mt-5">
                <div className="text-xs uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">
                  Coach mode
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Highlights immediate wins for you and urgent blocks.
                </p>
                <div className="mt-3">
                  <Button
                    type="button"
                    variant={coachMode ? "default" : "secondary"}
                    onClick={() => setCoachMode((prev) => !prev)}
                  >
                    {coachMode ? "Coach: on" : "Coach: off"}
                  </Button>
                </div>
                {coachMode && (
                  <div className="mt-4 flex flex-wrap gap-3 text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full border border-emerald-300 bg-emerald-200/80" />
                      Best move
                    </span>
                  </div>
                )}
                {coachMode && coachHints.bestAction && (
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                    Suggested move:{" "}
                    <span className="font-semibold">
                      {coachHints.bestAction.type === "place"
                        ? `place ${coachHints.bestAction.piece} on ${coachHints.bestAction.to}`
                        : `move ${coachHints.bestAction.piece} from ${coachHints.bestAction.from} to ${coachHints.bestAction.to}`}
                    </span>
                  </p>
                )}
              </div>
              {mode === "hvc" && (
                <div className="mt-5 space-y-3">
                  <div className="text-xs uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">
                    Computer plays
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(["W", "B"] as Player[]).map((player) => (
                      <Button
                        key={player}
                        type="button"
                        variant={aiPlayer === player ? "default" : "secondary"}
                        onClick={() => setAiPlayer(player)}
                      >
                        {formatPlayer(player)}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="rounded-3xl border border-slate-200/80 bg-white/70 p-6 shadow-sm dark:border-slate-700/60 dark:bg-slate-900/70">
              <div className="text-xs uppercase tracking-[0.3em] text-slate-600 dark:text-slate-300">
                Piece pools
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Select a piece from your pool to place it. Captured pieces return
                here.
              </p>
              <div className="mt-5 flex flex-col gap-4">
                {(["W", "B"] as Player[]).map((player) => {
                  const isTurn = player === state.turn;
                  return (
                    <div key={player} className="flex flex-col gap-2">
                      <div className="text-xs uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400">
                        {formatPlayer(player)} pieces
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(Object.keys(PIECE_LABEL[player]) as PieceType[]).map(
                          (piece) => {
                            const isOnBoard =
                              state.pieces[player][piece] !== null;
                            const canPlace =
                              isTurn &&
                              selectablePieces.includes(piece) &&
                              !winner;
                            const isActive =
                              canPlace &&
                              selection?.mode === "place" &&
                              selection.piece === piece;
                            return (
                              <button
                                key={`${player}-${piece}`}
                                type="button"
                                onClick={
                                  canPlace ? () => handlePieceSelect(piece) : undefined
                                }
                                className={[
                                  "flex items-center gap-2 rounded-2xl border px-3 py-2 text-sm transition",
                                  isOnBoard
                                    ? "border-slate-200/70 bg-slate-100 text-slate-500 dark:border-slate-700/60 dark:bg-slate-800/60 dark:text-slate-400"
                                    : "border-slate-200/70 bg-white text-slate-900 dark:border-slate-700/60 dark:bg-slate-900/70 dark:text-slate-100",
                                  canPlace
                                    ? "hover:-translate-y-0.5 hover:shadow-sm"
                                    : "cursor-default opacity-70",
                                  isActive
                                    ? "border-emerald-300 shadow-[0_0_0_2px_rgba(16,185,129,0.3)]"
                                    : "",
                                ].join(" ")}
                              >
                                <span
                                  className={[
                                    "text-lg",
                                    player === "W"
                                      ? "text-slate-900 dark:text-slate-100"
                                      : "text-slate-800 dark:text-slate-200",
                                  ].join(" ")}
                                >
                                  {pieceSymbol(player, piece)}
                                </span>
                                <span className="capitalize">{piece}</span>
                                {isOnBoard && (
                                  <span className="text-[0.65rem] uppercase text-slate-400">
                                    on board
                                  </span>
                                )}
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-white/70 p-6 text-sm text-slate-600 shadow-sm dark:border-slate-700/60 dark:bg-slate-900/70 dark:text-slate-300">
              <div className="font-display text-lg text-slate-800 dark:text-slate-100">
                How to play
              </div>
              <ul className="mt-3 space-y-2">
                <li>Place pieces freely while you have fewer than 3 on board.</li>
                <li>After your third piece, you can move and capture.</li>
                <li>Align all four of your pieces to win.</li>
              </ul>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
