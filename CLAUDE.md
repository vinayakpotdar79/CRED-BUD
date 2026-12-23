# ScoreToSavings

Shows what a credit score costs on a home loan, splits the money a person can pay across their cards, and times it to the next bureau report.

## Layout
- `client/` Next.js (App Router), Tailwind, shadcn (Base UI flavour). See `client/CLAUDE.md`.
- `server/` Express 5, Prisma 7, Postgres on Neon. One folder per module. See `server/CLAUDE.md`.
- `docs/` product, architecture, API, design, decisions, scale, claims to verify.

## Commands (two terminals)
- `server/`: `npm install`, `npm run db:generate`, `npm run dev` (API on :4000). Checks: `npm run typecheck`, `npm test`, `npm run build`.
- `client/`: `npm install`, `npm run dev` (web on :3000). Checks: `npm run lint`, `npm run build`.

## Rules
- All money and score logic lives in `server/`. The client only displays.
- Never claim a predicted score change in points, or a cause for one. Bureau formulas are private.
- Never ask for or store PAN, card numbers or bank logins. A credit report PDF is read in the browser only: never upload the file, its password or its text, and never save the rows taken from it.
- Analytics: only the events typed in `client/src/lib/analytics.ts`. Never scores, amounts, card names or emails. Mark visuals that reveal numbers with `data-private`.
- AI (Groq) only rewords the plan. It gets placeholders, never scores, amounts, dates or card names, and every reply is checked before it is shown (`server/src/modules/explain-plan/`).
- Secrets live in `server/.env` and `client/.env.local`, never in git.
- Rate bands are illustrative and must stay labelled that way.
- Any new regulatory claim goes into `docs/verification.md` with its source.
