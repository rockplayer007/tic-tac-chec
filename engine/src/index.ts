export const ENGINE_VERSION = "0.1.0";

export type Player = "W" | "B";
export type PieceType = "rook" | "knight" | "bishop" | "pawn";
export type PawnDir = "up" | "down";
export type File = "a" | "b" | "c" | "d";
export type Rank = 1 | 2 | 3 | 4;
export type Square = `${File}${Rank}`;

export type PlaceAction = {
  type: "place";
  player: Player;
  piece: PieceType;
  to: Square;
};

export type MoveAction = {
  type: "move";
  player: Player;
  piece: PieceType;
  from: Square;
  to: Square;
  capture?: boolean;
};

export type Action = PlaceAction | MoveAction;

export type Winner = Player;

export type Occupant = {
  player: Player;
  piece: PieceType;
};

export type GameState = {
  turn: Player;
  board: Record<Square, Occupant | null>;
  pieces: Record<Player, Record<PieceType, Square | null>>;
  placed: Record<Player, Record<PieceType, boolean>>;
  pawnDir: Record<Player, PawnDir>;
  history: Action[];
};

const FILES: File[] = ["a", "b", "c", "d"];
const RANKS: Rank[] = [1, 2, 3, 4];
const PIECE_ORDER: PieceType[] = ["rook", "knight", "bishop", "pawn"];
const TYPE_ORDER: Record<Action["type"], number> = { place: 0, move: 1 };

const SQUARES: Square[] = [];
const SQUARE_INDEX = new Map<Square, number>();
for (let r = 0; r < RANKS.length; r += 1) {
  for (let f = 0; f < FILES.length; f += 1) {
    const square = `${FILES[f]}${RANKS[r]}` as Square;
    SQUARE_INDEX.set(square, SQUARES.length);
    SQUARES.push(square);
  }
}

const PIECE_INDEX = new Map<PieceType, number>(
  PIECE_ORDER.map((piece, index) => [piece, index])
);

const DIRS_ROOK = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
const DIRS_BISHOP = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];
const DIRS_KNIGHT = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
];

function otherPlayer(player: Player): Player {
  return player === "W" ? "B" : "W";
}

function coords(square: Square): { file: number; rank: number } {
  const file = FILES.indexOf(square[0] as File);
  const rank = Number(square[1]) - 1;
  return { file, rank };
}

function toSquare(file: number, rank: number): Square | null {
  if (file < 0 || file > 3 || rank < 0 || rank > 3) return null;
  return `${FILES[file]}${RANKS[rank]}` as Square;
}

function clonePieces(
  pieces: Record<Player, Record<PieceType, Square | null>>
): Record<Player, Record<PieceType, Square | null>> {
  return {
    W: { ...pieces.W },
    B: { ...pieces.B },
  };
}

function clonePlaced(
  placed: Record<Player, Record<PieceType, boolean>>
): Record<Player, Record<PieceType, boolean>> {
  return {
    W: { ...placed.W },
    B: { ...placed.B },
  };
}

function emptyBoard(): Record<Square, Occupant | null> {
  const board: Record<Square, Occupant | null> = {} as Record<
    Square,
    Occupant | null
  >;
  for (const square of SQUARES) {
    board[square] = null;
  }
  return board;
}

function actionKey(action: Action): [number, number, number, number] {
  const type = TYPE_ORDER[action.type];
  const piece = PIECE_INDEX.get(action.piece) ?? 0;
  const from =
    action.type === "move" ? SQUARE_INDEX.get(action.from) ?? -1 : -1;
  const to = SQUARE_INDEX.get(action.to) ?? -1;
  return [type, piece, from, to];
}

function compareAction(a: Action, b: Action): number {
  const ak = actionKey(a);
  const bk = actionKey(b);
  for (let i = 0; i < ak.length; i += 1) {
    if (ak[i] !== bk[i]) return ak[i] - bk[i];
  }
  return 0;
}

function sameAction(a: Action, b: Action): boolean {
  if (a.type !== b.type) return false;
  if (a.player !== b.player || a.piece !== b.piece || a.to !== b.to) {
    return false;
  }
  if (a.type === "move" && b.type === "move") {
    return a.from === b.from;
  }
  return true;
}

function maybeFlipPawnDir(
  pawnDir: PawnDir,
  destination: Square
): PawnDir {
  const rank = Number(destination[1]);
  if (pawnDir === "up" && rank === 4) return "down";
  if (pawnDir === "down" && rank === 1) return "up";
  return pawnDir;
}

function listMovesForSlidingPiece(
  state: GameState,
  player: Player,
  from: Square,
  directions: number[][]
): MoveAction[] {
  const moves: MoveAction[] = [];
  const start = coords(from);
  for (const [dx, dy] of directions) {
    let file = start.file + dx;
    let rank = start.rank + dy;
    while (true) {
      const square = toSquare(file, rank);
      if (!square) break;
      const occupant = state.board[square];
      if (!occupant) {
        moves.push({ type: "move", player, piece: state.board[from]!.piece, from, to: square });
      } else {
        if (occupant.player !== player) {
          moves.push({
            type: "move",
            player,
            piece: state.board[from]!.piece,
            from,
            to: square,
            capture: true,
          });
        }
        break;
      }
      file += dx;
      rank += dy;
    }
  }
  return moves;
}

function listMovesForKnight(
  state: GameState,
  player: Player,
  from: Square
): MoveAction[] {
  const moves: MoveAction[] = [];
  const start = coords(from);
  for (const [dx, dy] of DIRS_KNIGHT) {
    const square = toSquare(start.file + dx, start.rank + dy);
    if (!square) continue;
    const occupant = state.board[square];
    if (!occupant) {
      moves.push({ type: "move", player, piece: "knight", from, to: square });
      continue;
    }
    if (occupant.player !== player) {
      moves.push({
        type: "move",
        player,
        piece: "knight",
        from,
        to: square,
        capture: true,
      });
    }
  }
  return moves;
}

function listMovesForPawn(
  state: GameState,
  player: Player,
  from: Square
): MoveAction[] {
  const moves: MoveAction[] = [];
  const start = coords(from);
  const dir = state.pawnDir[player] === "up" ? 1 : -1;
  const forward = toSquare(start.file, start.rank + dir);
  if (forward && !state.board[forward]) {
    moves.push({ type: "move", player, piece: "pawn", from, to: forward });
  }
  for (const df of [-1, 1]) {
    const captureSquare = toSquare(start.file + df, start.rank + dir);
    if (!captureSquare) continue;
    const occupant = state.board[captureSquare];
    if (occupant && occupant.player !== player) {
      moves.push({
        type: "move",
        player,
        piece: "pawn",
        from,
        to: captureSquare,
        capture: true,
      });
    }
  }
  return moves;
}

export function initialState(): GameState {
  const pieces: Record<Player, Record<PieceType, Square | null>> = {
    W: { rook: null, knight: null, bishop: null, pawn: null },
    B: { rook: null, knight: null, bishop: null, pawn: null },
  };
  return {
    turn: "W",
    board: emptyBoard(),
    pieces,
    placed: {
      W: { rook: false, knight: false, bishop: false, pawn: false },
      B: { rook: false, knight: false, bishop: false, pawn: false },
    },
    pawnDir: { W: "up", B: "down" },
    history: [],
  };
}

export function listLegalActions(state: GameState): Action[] {
  if (computeWinner(state)) return [];
  const player = state.turn;
  const actions: Action[] = [];

  for (const piece of PIECE_ORDER) {
    if (!state.pieces[player][piece]) {
      for (const square of SQUARES) {
        if (!state.board[square]) {
          actions.push({ type: "place", player, piece, to: square });
        }
      }
    }
  }

  const placedCount = PIECE_ORDER.filter(
    (piece) => state.placed[player][piece]
  ).length;
  if (placedCount >= 3) {
    for (const piece of PIECE_ORDER) {
      const from = state.pieces[player][piece];
      if (!from) continue;
      if (piece === "rook") {
        actions.push(
          ...listMovesForSlidingPiece(state, player, from, DIRS_ROOK)
        );
      } else if (piece === "bishop") {
        actions.push(
          ...listMovesForSlidingPiece(state, player, from, DIRS_BISHOP)
        );
      } else if (piece === "knight") {
        actions.push(...listMovesForKnight(state, player, from));
      } else if (piece === "pawn") {
        actions.push(...listMovesForPawn(state, player, from));
      }
    }
  }

  actions.sort(compareAction);
  return actions;
}

export function applyAction(state: GameState, action: Action): GameState {
  if (computeWinner(state)) {
    throw new Error("Game is over.");
  }
  const legal = listLegalActions(state);
  const isLegal = legal.some((candidate) => sameAction(candidate, action));
  if (!isLegal) {
    throw new Error("Illegal action.");
  }

  const nextBoard = { ...state.board };
  const nextPieces = clonePieces(state.pieces);
  const nextPlaced = clonePlaced(state.placed);
  const nextPawnDir = { ...state.pawnDir };
  const nextHistory = state.history.slice();

  if (action.type === "place") {
    nextBoard[action.to] = { player: action.player, piece: action.piece };
    nextPieces[action.player][action.piece] = action.to;
    nextPlaced[action.player][action.piece] = true;
    if (action.piece === "pawn") {
      nextPawnDir[action.player] = maybeFlipPawnDir(
        nextPawnDir[action.player],
        action.to
      );
    }
  } else {
    const moving = nextBoard[action.from];
    if (!moving || moving.player !== action.player || moving.piece !== action.piece) {
      throw new Error("Illegal action.");
    }
    const target = nextBoard[action.to];
    if (target && target.player === action.player) {
      throw new Error("Illegal action.");
    }
    if (target) {
      nextPieces[target.player][target.piece] = null;
    }
    nextBoard[action.from] = null;
    nextBoard[action.to] = moving;
    nextPieces[action.player][action.piece] = action.to;
    if (action.piece === "pawn") {
      nextPawnDir[action.player] = maybeFlipPawnDir(
        nextPawnDir[action.player],
        action.to
      );
    }
  }

  nextHistory.push(action);

  return {
    turn: otherPlayer(state.turn),
    board: nextBoard,
    pieces: nextPieces,
    placed: nextPlaced,
    pawnDir: nextPawnDir,
    history: nextHistory,
  };
}

export function computeWinner(state: GameState): Winner | null {
  const lines: Square[][] = [];
  for (const rank of RANKS) {
    lines.push(FILES.map((file) => `${file}${rank}` as Square));
  }
  for (const file of FILES) {
    lines.push(RANKS.map((rank) => `${file}${rank}` as Square));
  }
  lines.push(FILES.map((file, index) => `${file}${RANKS[index]}` as Square));
  lines.push(
    FILES.map((file, index) => `${file}${RANKS[RANKS.length - 1 - index]}` as Square)
  );

  for (const line of lines) {
    const first = state.board[line[0]];
    if (!first) continue;
    if (line.every((square) => state.board[square]?.player === first.player)) {
      return first.player;
    }
  }
  return null;
}

export function serialize(state: GameState): string {
  const payload = {
    turn: state.turn,
    pawnDir: { W: state.pawnDir.W, B: state.pawnDir.B },
    pieces: {
      W: { ...state.pieces.W },
      B: { ...state.pieces.B },
    },
    placed: {
      W: { ...state.placed.W },
      B: { ...state.placed.B },
    },
    history: state.history.map((action) => ({ ...action })),
  };
  return JSON.stringify(payload);
}

export function deserialize(text: string): GameState {
  const parsed = JSON.parse(text) as {
    turn: Player;
    pawnDir: Record<Player, PawnDir>;
    pieces: Record<Player, Record<PieceType, Square | null>>;
    placed: Record<Player, Record<PieceType, boolean>>;
    history: Action[];
  };

  const board = emptyBoard();
  for (const player of ["W", "B"] as Player[]) {
    for (const piece of PIECE_ORDER) {
      const square = parsed.pieces[player][piece];
      if (square) {
        board[square] = { player, piece };
      }
    }
  }

  return {
    turn: parsed.turn,
    board,
    pieces: clonePieces(parsed.pieces),
    placed: clonePlaced(parsed.placed),
    pawnDir: { W: parsed.pawnDir.W, B: parsed.pawnDir.B },
    history: parsed.history.map((action) => ({ ...action })),
  };
}

export {
  chooseAiAction,
  type AiDifficulty,
  type AiOptions,
} from "./ai";
