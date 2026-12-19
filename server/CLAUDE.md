# Server

Express 5, TypeScript (ESM, `.js` import extensions), Zod, Vitest.

## Module structure
`src/modules/<name>/`
- `<name>.schema.ts` Zod input validation and types
- `<name>.service.ts` pure logic, no Express, takes `today` as an argument
- `<name>.controller.ts` parse input, call service, respond
- `<name>.routes.ts` router, mounted in `src/app.ts`
- `<name>.test.ts` service tests

`src/shared/` error handling and formatting. `src/config/` env and rate bands.

Adding a module: create the folder, mount the router in `app.ts`, document it in `docs/api.md`, mirror response types in `client/src/lib/types.ts`.
