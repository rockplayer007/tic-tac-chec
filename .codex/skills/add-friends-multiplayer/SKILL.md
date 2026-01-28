---
name: add-friends-multiplayer
description: Add friend invites and real-time multiplayer for TTC.
metadata:
  short-description: Add multiplayer
---

# Skill: add-friends-multiplayer

## Goal
Add friend invites and real-time multiplayer.

## Requirements
- Create/join game rooms
- Invite link flow
- Real-time sync with server-authoritative move validation via engine
- Basic anti-cheat: reject illegal moves

## Constraints
- Engine remains the validator of truth.
- Keep networking layer simple and testable.

## Done when
- Two browsers can play the same game reliably.
