---
name: build-board-ui
description: Build the TTC board UI using engine-provided legal actions.
metadata:
  short-description: Build board UI
---

# Skill: build-board-ui

## Goal
Create the interactive 4x4 TTC board UI for local play using the engine as the source of truth.

## Requirements
- Render a 4x4 grid with coordinates a1..d4.
- Show piece ownership and type clearly.
- Highlight legal actions from listLegalActions(state).
- Support placement, movement, and capture interactions.
- Show current turn and winner; lock input on win.

## Constraints
- UI never invents rules; only uses engine APIs.
- Keep UI lightweight and responsive.

## Done when
- Players can complete a legal game end-to-end.
- Illegal actions are not possible via UI.
