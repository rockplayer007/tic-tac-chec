---
name: test-engine
description: Add unit tests for the TTC rules engine.
metadata:
  short-description: Test engine
---

# Skill: test-engine

## Goal
Add focused unit tests that validate core TTC rules and edge cases in the engine.

## Requirements
- Cover placement-only phase legality.
- Cover movement and capture rules for each piece.
- Cover pawn direction reversal and forward-only captures.
- Cover win detection (rows, columns, diagonals).
- Ensure listLegalActions ordering is deterministic.

## Constraints
- Engine remains pure; no UI dependencies.

## Done when
- Tests pass and represent the critical rules surface.
