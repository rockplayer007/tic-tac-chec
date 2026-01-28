import { describe, expect, it } from "vitest";

import {
  applyAction,
  chooseAiAction,
  computeWinner,
  initialState,
  listLegalActions,
  type Action,
  type PieceType,
  type Player,
  type Square,
  type GameState,
} from "./index";

type Placement = { player: Player; piece: PieceType; square: Square };

function stateWithPlacements(
  placements: Placement[],
  turn: Player,
  pawnDir: { W: "up" | "down"; B: "up" | "down" } = { W: "up", B: "down" }
): GameState {
  const base = initialState();
  const board = { ...base.board };
  const pieces = { W: { ...base.pieces.W }, B: { ...base.pieces.B } };
  const placed = { W: { ...base.placed.W }, B: { ...base.placed.B } };

  for (const placement of placements) {
    board[placement.square] = {
      player: placement.player,
      piece: placement.piece,
    };
    pieces[placement.player][placement.piece] = placement.square;
    placed[placement.player][placement.piece] = true;
  }

  return {
    ...base,
    turn,
    board,
    pieces,
    placed,
    pawnDir: { ...pawnDir },
  };
}

function hasMove(
  actions: Action[],
  move: { piece: PieceType; from: Square; to: Square; capture?: boolean }
): boolean {
  return actions.some(
    (action) =>
      action.type === "move" &&
      action.piece === move.piece &&
      action.from === move.from &&
      action.to === move.to &&
      action.capture === move.capture
  );
}

describe("placement phase", () => {
  it("prevents movement before a player has placed 3 pieces", () => {
    let state = initialState();
    state = applyAction(state, {
      type: "place",
      player: "W",
      piece: "rook",
      to: "a1",
    });
    state = applyAction(state, {
      type: "place",
      player: "B",
      piece: "rook",
      to: "d4",
    });
    state = applyAction(state, {
      type: "place",
      player: "W",
      piece: "knight",
      to: "b1",
    });
    state = applyAction(state, {
      type: "place",
      player: "B",
      piece: "knight",
      to: "c4",
    });

    const actions = listLegalActions(state);
    expect(actions.every((action) => action.type === "place")).toBe(true);
  });

  it("allows movement after a player has placed 3 pieces", () => {
    let state = initialState();
    state = applyAction(state, {
      type: "place",
      player: "W",
      piece: "rook",
      to: "a1",
    });
    state = applyAction(state, {
      type: "place",
      player: "B",
      piece: "rook",
      to: "d4",
    });
    state = applyAction(state, {
      type: "place",
      player: "W",
      piece: "knight",
      to: "b1",
    });
    state = applyAction(state, {
      type: "place",
      player: "B",
      piece: "knight",
      to: "c4",
    });
    state = applyAction(state, {
      type: "place",
      player: "W",
      piece: "bishop",
      to: "c1",
    });
    state = applyAction(state, {
      type: "place",
      player: "B",
      piece: "bishop",
      to: "d3",
    });

    const actions = listLegalActions(state);
    expect(actions.some((action) => action.type === "move")).toBe(true);
  });
});

describe("movement and capture", () => {
  it("handles rook movement and capture", () => {
    const state = stateWithPlacements(
      [
        { player: "W", piece: "rook", square: "b2" },
        { player: "W", piece: "knight", square: "a1" },
        { player: "W", piece: "bishop", square: "d1" },
        { player: "B", piece: "pawn", square: "b4" },
        { player: "B", piece: "rook", square: "d2" },
      ],
      "W"
    );

    const actions = listLegalActions(state);
    expect(hasMove(actions, { piece: "rook", from: "b2", to: "b3" })).toBe(true);
    expect(
      hasMove(actions, { piece: "rook", from: "b2", to: "b4", capture: true })
    ).toBe(true);
    expect(
      hasMove(actions, { piece: "rook", from: "b2", to: "d2", capture: true })
    ).toBe(true);
  });

  it("handles bishop movement and capture", () => {
    const state = stateWithPlacements(
      [
        { player: "W", piece: "bishop", square: "b2" },
        { player: "W", piece: "rook", square: "a1" },
        { player: "W", piece: "knight", square: "c1" },
        { player: "B", piece: "pawn", square: "d4" },
      ],
      "W"
    );

    const actions = listLegalActions(state);
    expect(
      hasMove(actions, { piece: "bishop", from: "b2", to: "c3" })
    ).toBe(true);
    expect(
      hasMove(actions, { piece: "bishop", from: "b2", to: "d4", capture: true })
    ).toBe(true);
  });

  it("handles knight movement and capture", () => {
    const state = stateWithPlacements(
      [
        { player: "W", piece: "knight", square: "b2" },
        { player: "W", piece: "rook", square: "a1" },
        { player: "W", piece: "bishop", square: "c1" },
        { player: "B", piece: "rook", square: "c4" },
      ],
      "W"
    );

    const actions = listLegalActions(state);
    expect(hasMove(actions, { piece: "knight", from: "b2", to: "a4" })).toBe(
      true
    );
    expect(
      hasMove(actions, {
        piece: "knight",
        from: "b2",
        to: "c4",
        capture: true,
      })
    ).toBe(true);
  });

  it("handles pawn movement and capture direction", () => {
    const state = stateWithPlacements(
      [
        { player: "W", piece: "pawn", square: "b2" },
        { player: "W", piece: "rook", square: "a1" },
        { player: "W", piece: "knight", square: "c1" },
        { player: "B", piece: "rook", square: "a3" },
        { player: "B", piece: "bishop", square: "c3" },
      ],
      "W",
      { W: "up", B: "down" }
    );

    const actions = listLegalActions(state);
    expect(hasMove(actions, { piece: "pawn", from: "b2", to: "b3" })).toBe(
      true
    );
    expect(
      hasMove(actions, { piece: "pawn", from: "b2", to: "a3", capture: true })
    ).toBe(true);
    expect(
      hasMove(actions, { piece: "pawn", from: "b2", to: "c3", capture: true })
    ).toBe(true);
    expect(hasMove(actions, { piece: "pawn", from: "b2", to: "a1" })).toBe(
      false
    );
  });
});

describe("pawn reversal", () => {
  it("flips direction after reaching the far side", () => {
    const state = stateWithPlacements(
      [
        { player: "W", piece: "pawn", square: "b3" },
        { player: "W", piece: "rook", square: "a1" },
        { player: "W", piece: "knight", square: "c1" },
      ],
      "W",
      { W: "up", B: "down" }
    );

    const next = applyAction(state, {
      type: "move",
      player: "W",
      piece: "pawn",
      from: "b3",
      to: "b4",
    });

    expect(next.pawnDir.W).toBe("down");
  });
});

describe("win detection", () => {
  const cases: Array<{ name: string; squares: Square[] }> = [
    { name: "row", squares: ["a1", "b1", "c1", "d1"] },
    { name: "column", squares: ["a1", "a2", "a3", "a4"] },
    { name: "diag down", squares: ["a1", "b2", "c3", "d4"] },
    { name: "diag up", squares: ["a4", "b3", "c2", "d1"] },
  ];

  it.each(cases)("detects a $name win", ({ squares }) => {
    const placements: Placement[] = [
      { player: "W", piece: "rook", square: squares[0] },
      { player: "W", piece: "knight", square: squares[1] },
      { player: "W", piece: "bishop", square: squares[2] },
      { player: "W", piece: "pawn", square: squares[3] },
    ];

    const state = stateWithPlacements(placements, "B");
    expect(computeWinner(state)).toBe("W");
  });

  it("returns null when no line is complete", () => {
    const state = stateWithPlacements(
      [
        { player: "W", piece: "rook", square: "a1" },
        { player: "W", piece: "knight", square: "b2" },
        { player: "W", piece: "bishop", square: "c4" },
        { player: "W", piece: "pawn", square: "d2" },
      ],
      "B"
    );

    expect(computeWinner(state)).toBeNull();
  });
});

describe("deterministic ordering", () => {
  it("orders initial placements by piece then square", () => {
    const actions = listLegalActions(initialState());
    expect(actions[0]).toEqual({
      type: "place",
      player: "W",
      piece: "rook",
      to: "a1",
    });
    expect(actions[1]).toEqual({
      type: "place",
      player: "W",
      piece: "rook",
      to: "b1",
    });
    expect(actions[2]).toEqual({
      type: "place",
      player: "W",
      piece: "rook",
      to: "c1",
    });
    expect(actions[3]).toEqual({
      type: "place",
      player: "W",
      piece: "rook",
      to: "d1",
    });
    expect(actions[actions.length - 1]).toEqual({
      type: "place",
      player: "W",
      piece: "pawn",
      to: "d4",
    });
  });

  it("returns stable ordering with movement enabled", () => {
    const state = stateWithPlacements(
      [
        { player: "W", piece: "rook", square: "a1" },
        { player: "W", piece: "knight", square: "b1" },
        { player: "W", piece: "bishop", square: "c1" },
        { player: "B", piece: "rook", square: "d4" },
      ],
      "W"
    );

    const actions = listLegalActions(state);
    const serialized = actions.map((action) => JSON.stringify(action));
    expect(serialized).toEqual(
      listLegalActions(state).map((action) => JSON.stringify(action))
    );

    const firstMoveIndex = actions.findIndex(
      (action) => action.type === "move"
    );
    const lastPlaceIndex = actions
      .map((action, index) => ({ action, index }))
      .filter(({ action }) => action.type === "place")
      .pop()?.index;

    expect(firstMoveIndex).toBeGreaterThan(0);
    expect(lastPlaceIndex).toBeDefined();
    expect(firstMoveIndex).toBeGreaterThan(lastPlaceIndex ?? -1);
  });
});

describe("ai minimax", () => {
  it("always returns a legal action when available", () => {
    const state = initialState();
    const action = chooseAiAction(state, { difficulty: "easy" });
    expect(action).not.toBeNull();
    if (!action) return;
    const legal = listLegalActions(state);
    expect(legal.some((candidate) => JSON.stringify(candidate) === JSON.stringify(action))).toBe(
      true
    );
  });

  it("picks an immediate winning move", () => {
    const state = stateWithPlacements(
      [
        { player: "W", piece: "rook", square: "a1" },
        { player: "W", piece: "knight", square: "b1" },
        { player: "W", piece: "bishop", square: "c1" },
        { player: "B", piece: "rook", square: "d4" },
      ],
      "W"
    );

    const action = chooseAiAction(state, { difficulty: "easy" });
    expect(action).not.toBeNull();
    if (!action) return;
    const next = applyAction(state, action);
    expect(computeWinner(next)).toBe("W");
  });

  it("blocks an immediate opponent win when possible", () => {
    const state = stateWithPlacements(
      [
        { player: "B", piece: "rook", square: "a1" },
        { player: "B", piece: "knight", square: "b1" },
        { player: "B", piece: "bishop", square: "c1" },
        { player: "W", piece: "rook", square: "b4" },
        { player: "W", piece: "knight", square: "c4" },
        { player: "W", piece: "bishop", square: "d4" },
        { player: "W", piece: "pawn", square: "a2" },
      ],
      "W"
    );

    const action = chooseAiAction(state, { difficulty: "medium" });
    expect(action).not.toBeNull();
    if (!action) return;
    const next = applyAction(state, action);
    expect(computeWinner(next)).toBeNull();
  });
});
