# Architecture

    Browser (Next.js, state in localStorage)
          |  JSON over HTTP
    Express API (stateless)
          |
    loan-cost, credit-health, action-plan, reporting-cycle, letters, personas

- No database: nothing personal is stored on the server.
- `action-plan` reuses `credit-health` (utilisation) and `reporting-cycle` (dates).
- Dates use India time, so the plan is the same wherever the server runs.
- Protection: Helmet headers, CORS allow list, 20 KB body limit, rate limit, Zod validation.

## Deploy
Client on Vercel (root `client/`, set `NEXT_PUBLIC_API_URL`). Server on any Node host
(root `server/`, `npm run build` then `npm start`, set `CLIENT_ORIGIN` to the client URL).
