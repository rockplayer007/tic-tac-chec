---
name: add-ai-minimax
description: Add a deterministic minimax-based AI opponent and UI toggle for TTC.
metadata:
  short-description: Add minimax AI
---

# Skill: add-ai-minimax

## Goal
Add a deterministic AI opponent for local play using minimax (or shallow search + heuristic first).

## Requirements
- AI always chooses a legal action (validated by engine).
- Difficulty levels map to search depth/time budget.
- UI has a toggle: Human vs Human, Human vs Computer.

## Constraints
- Keep AI in /engine or /web/lib but use engine APIs.
- Deterministic with seeded ordering (no randomness in V1 AI).

## Done when
- AI plays full games without illegal moves.
- Unit tests cover at least "AI chooses legal move" and "AI detects immediate win/block" scenarios.
