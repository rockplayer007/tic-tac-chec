---
name: add-auth-progress
description: Add authentication and track player progress and stats for TTC.
metadata:
  short-description: Add auth and stats
---

# Skill: add-auth-progress

## Goal
Add login and track progress (wins, losses, streaks, vs mode).

## Requirements
- Auth (provider TBD), user profile page with stats
- Store game results in DB
- Shareable profile link

## Constraints
- Keep engine unchanged, only add persistence and UI around it.
- No secrets committed, use environment variables.

## Done when
- Users can log in, play, and see their stats update.
