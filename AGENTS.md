# AGENTS.md

## Project: Tic Tac Chec (TTC) web app

### Goals
- Build an aesthetic, fast, lightweight interactive web UI to play Tic Tac Chec locally first.
- Keep the rules engine pure and testable, and reuse it for future features: AI, accounts, multiplayer, variants, mobile.

### Non-goals (for early versions)
- No login, multiplayer, or mobile wrapper in V1.
- No heavy UI frameworks that inflate bundle size without benefit.

---

## Game rules (V1 baseline)
We implement Tic Tac Chec as follows:

Board
- 4x4 grid, coordinates a1..d4.

Pieces
- Each player has 4 pieces: rook, knight, bishop, pawn.
- Each piece is unique per player (one of each).

Turns and actions
- A player may place a piece on any empty square.
- After a player has placed their first 3 pieces, that player may also move and capture (chess-like) on their turns.
- Captured pieces return to their owner and may be re-placed later on any empty square.

Movement and capture rules
- Rook: moves like chess rook, captures on destination.
- Bishop: moves like chess bishop, captures on destination.
- Knight: moves like chess knight, captures on destination.
- Pawn:
  - Moves forward one square if empty.
  - Captures one square diagonally forward.
  - When a pawn reaches the far side, it reverses direction for subsequent moves.
  - Captures are only "forward" relative to its current moving direction.

Win condition
- You win when all 4 of your pieces are in a straight line: horizontal, vertical, or diagonal.

Edge conditions
- No illegal move should be allowed in UI or engine.
- If a move results in a win, the game ends immediately and UI locks further input.

---

## Architecture
Hard rule: keep the rules engine pure.
- /engine: TypeScript rules engine (no React, no DOM), deterministic, unit tested.
- /web: Next.js app, UI and interactions, uses engine as the single source of truth.

State model (engine)
- GameState: board, piece ownership, captured sets, turn, phase (placement-only or move-enabled per player), history.
- The engine exposes:
  - listLegalActions(state): Action[]
  - applyAction(state, action): NextState
  - computeWinner(state): Winner | null
  - serialize/deserialize for saving and multiplayer later

UI model
- UI calls listLegalActions, highlights them.
- UI never invents rules, it only displays what engine says.

---

## Quality bar (Definition of Done)
Every change must:
- Pass unit tests for engine.
- Pass lint/typecheck.
- Keep bundle and UI lean, no unnecessary dependencies.
- Include clear, small commits.

Recommended commands (adjust once repo is created)
- pnpm lint
- pnpm typecheck
- pnpm test
- pnpm e2e (for milestones that add E2E)

---

## Planning workflow (ExecPlans)
For any milestone that is more than "small UI tweak" or "single function change":
1) Write or update .agent/PLANS.md for that milestone.
2) Implement in small PR-sized steps that match the plan.
3) Keep PLANS.md as a living document as work proceeds. This is specifically recommended for multi-hour Codex execution and for verifying the approach before implementation. :contentReference[oaicite:2]{index=2}

When prompted with "Use ExecPlan", always:
- Read .agent/PLANS.md first
- Produce a short plan and checklist
- Then execute

---

## Repo-local instruction overrides
If we add a specialized sub-area later (multiplayer server, mobile wrapper), add a folder-level AGENTS override near that code.
Codex loads instructions hierarchically and stops searching once it reaches the current directory, so keep overrides close to specialized work. :contentReference[oaicite:3]{index=3}

---

## Codex execution rules
- Always start by reading relevant files, then propose a plan, then implement.
- Minimize diff size, avoid drive-by refactors.
- Prefer adding tests before refactoring.
- Never add secrets to the repo, use .env.local, and keep .env.example updated.


