# ScoreToSavings

Interview project for Sure (sure.financial), a home loan fintech. Presented 24 Dec 2026.
Brief: "Create a solution that helps users improve their credit score."

Core idea: show what a score costs in rupees, give a dated plan, end in an action that saves money.

## Layout
- `client/` Next.js (App Router), Tailwind, shadcn (Base UI flavour). See `client/CLAUDE.md`.
- `server/` Express 5 + TypeScript, stateless, one folder per module. See `server/CLAUDE.md`.
- `docs/` product, architecture, API, design, decisions, claims to verify.

## Commands (two terminals)
- `server/`: `npm install`, `npm run dev` (API on :4000). Checks: `npm run typecheck`, `npm test`, `npm run build`.
- `client/`: `npm install`, `npm run dev` (web on :3000). Checks: `npm run lint`, `npm run build`.

## Rules
- All money and score logic lives in `server/`. The client only displays.
- Never claim a predicted score change in points. Bureau formulas are private.
- Sample data only. No real PAN, bureau reports or personal data.
- Rate bands are illustrative and must stay labelled that way.
- Any new regulatory claim goes into `docs/verification.md` with its source.
- Keep scope small. No login, database or chatbot (see `docs/decisions.md`).
