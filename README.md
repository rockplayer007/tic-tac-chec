# Tic Tac Chec (TTC)

Interactive web UI for the board game Tic Tac Chec.

This repo is designed for a Codex CLI first workflow: the rules live in a pure, testable engine, and the UI consumes the engine as the single source of truth.

## Architecture

### /engine

A pure TypeScript rules engine.

Responsibilities:

* Owns the game state representation.
* Lists legal actions for the current player.
* Applies an action to produce the next immutable state.
* Detects a winner.
* Provides deterministic behavior and ordering (important for AI and multiplayer).

Hard rules:

* No React, no DOM, no network, no file IO.
* Deterministic output, stable ordering of actions.

### /web

A Next.js app (UI and future server routes).

Responsibilities:

* Renders the board and piece pools.
* Drives interaction (select piece, highlight legal squares, apply action).
* Never reimplements rules. It only calls the engine.
* Hosts future features (AI endpoint, auth, multiplayer coordination) without changing the engine rules.

### Planning docs

* `AGENTS.md`: project rules and working conventions.
* `.agent/PLANS.md`: ExecPlans for multi step milestones.

## Local development

### Prerequisites

* Node.js LTS
* pnpm (recommended)

### Install

From the repo root:

* `pnpm install`

### Run the web app

* `pnpm --filter web dev`

Then open the URL printed by Next.js.

## Testing

The engine should stay small and well tested. Aim to add unit tests for every rule edge case.

### Unit tests

* `pnpm --filter engine test`

### Typecheck

* `pnpm --filter engine typecheck`
* `pnpm --filter web typecheck`

### Lint

* `pnpm --filter web lint`

### End to end tests (when added)

* `pnpm --filter web e2e`

## Scripts and filters

This repo is intended to be a workspace with two packages:

* `engine` (rules)
* `web` (UI)

If you do not have workspace wiring yet, you can still run commands inside each folder:

* `cd engine && pnpm test`
* `cd web && pnpm dev`

## How it works

- The engine is a pure TypeScript ruleset in `engine/src` that owns all game state,
  legal actions, and win detection.
- The web UI (`web/src/app/play/page.tsx`) is a client component that calls
  `listLegalActions` to highlight moves and uses `applyAction` to advance state.
- Human vs Computer uses a deterministic minimax helper in `engine/src/ai.ts`.
  The UI validates the AI choice against `listLegalActions` before applying it.
- Coach mode reuses the AI evaluator to suggest a best move and highlight it on
  the board without changing game state.

## To-do

- Add stronger AI heuristics and transposition caching to speed up deeper search.
- Add engine draw handling (stalemate / repetition).
- Improve mobile layout and onboarding.
- Add E2E tests for core play flows.

## Roadmap

* V1: local play UI
* V2: play vs computer (minimax)
* V3: play vs AI (LLM, engine validated)
* V4: login + progress
* V5: friends + multiplayer
* V6: mobile (PWA first)
* V7: variants
