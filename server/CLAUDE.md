# Server

Express 5, TypeScript (ESM, `.js` import extensions), Zod, Prisma 7, Vitest.

## Module structure
`src/modules/<name>/`
- `<name>.schema.ts` Zod input validation and types
- `<name>.service.ts` logic. Calculations are pure and take `today` as an argument
- `<name>.controller.ts` parse input, call service, respond
- `<name>.routes.ts` router, mounted in `src/app.ts`
- `<name>.test.ts` tests for pure logic

`src/shared/` errors and formatting. `src/config/` env and rate bands. `src/db/` Prisma client. `src/generated/` is built by Prisma, never edit it.

## Database
- Schema in `prisma/schema.prisma`. Amounts are whole rupees.
- New migration: change the schema, then `npx prisma migrate dev --name <what>`. Apply on a host: `npm run db:migrate`.
- Stay on Prisma 7. Version 8 has a different schema and migration workflow.
- Every query on personal data filters by `userId` from the session, never from the request.
- Prefer one joined query. Each extra round trip adds the full network delay (`docs/scale.md`).

## Tests
`npm test` runs the real migrations on an in-memory Postgres (PGlite), never on Neon. It allows one connection, so database tests stay in `src/account.test.ts`.
