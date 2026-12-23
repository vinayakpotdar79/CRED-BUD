@AGENTS.md

# Client

- `src/app/` thin route files only.
- `src/features/<module>/` screens, one folder per server module.
- `src/components/ui/` shadcn components (Base UI: use `items` on Select, `buttonVariants` for link buttons).
- `src/lib/` account and sample data (`app-data.tsx`), API helper and hook, analytics, types, formatting.
- Screens that show a person's numbers are wrapped in `AppPage`.
- `/api/*` is forwarded to the server in `next.config.ts`, so cookies are first-party. The address (`API_URL`) is read at build time.
- Next.js keeps visited screens mounted but hidden. Reset form state on purpose (see `saves` in `app-data.tsx`).
- `src/features/report-check/` reads a report PDF in the browser. `parse-report.ts` keeps only listed fields; adding one means adding it to the strict server schema too. `src/lib/pii.ts` mirrors `server/src/shared/pii.ts`.
- `npm test` checks the reader against `public/sample-credit-report.pdf`, which is made up. Never commit a real report.
- Colours are tokens in `src/app/globals.css`. Light theme only.
- TypeScript stays on 6.x here until typescript-eslint supports 7.
