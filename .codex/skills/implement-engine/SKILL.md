---
name: implement-engine
description: Implement the pure TypeScript TTC rules engine.
metadata:
  short-description: Implement engine
---

# Skill: implement-engine

## Goal
Create a pure TypeScript rules engine in /engine implementing TTC rules from AGENTS.md.

## Outputs
- /engine/src with types and functions:
  - initialState()
  - listLegalActions(state)
  - applyAction(state, action)
  - computeWinner(state)
  - serialize(state) / deserialize(text)

## Constraints
- Pure functions only, no React, no file IO, no randomness.
- Deterministic output ordering (sort actions), to support AI later.

## Done when
- Engine compiles with no TS errors.
- Core scenarios are implemented (placement, movement, capture, pawn reversal, win detection).
