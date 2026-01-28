---
name: bootstrap-web
description: Bootstrap the TTC Next.js web app with Tailwind and shadcn/ui.
metadata:
  short-description: Bootstrap web app
---

# Skill: bootstrap-web

## Goal
Bootstrap the web app with Next.js + TypeScript + Tailwind + shadcn/ui, with a minimal, aesthetic base layout.

## Inputs
- Package manager preference: pnpm (default)
- App name: ttc

## Steps
1) Create /web with Next.js app router + TS.
2) Install Tailwind.
3) Initialize shadcn/ui and add base components: Button, Card, Dialog, Tooltip.
4) Add a clean home page with a "Play local" entry.
5) Add /web/README.md with dev commands.

## Constraints
- Keep dependencies minimal.
- No heavy animation libs in V1 unless explicitly asked.

## Done when
- `pnpm dev` runs.
- `pnpm build` succeeds.
