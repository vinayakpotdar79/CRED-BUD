# Architecture

    Browser
      |  pages and /api/* on one address
    Next.js (forwards /api/* to the server)
      |
    Express API (keeps nothing in memory)
      |  Prisma, pooled connection
    Postgres on Neon

## Accounts
- First save creates a guest and a session cookie (httpOnly, SameSite=Lax, Secure in production).
- The database holds a SHA-256 hash of the session token and a salted scrypt hash of the password.
- Adding an email turns the guest into an account usable on other devices.
- "Delete my data" removes the user row; everything else is deleted with it.

## Data
`User` has many `Session`, `CheckIn`, `CompletedAction`, `Dispute` and one `Profile` with `Card`s.
One check-in per day in India time; saving again the same day replaces it.

## Protection
Helmet headers, 20 KB body limit, Zod validation, rate limits (600 a minute, 20 sign-in attempts per 15 minutes per address).

## Deploy
Neon is in Singapore, so host the server in Singapore too. See `scale.md` for why.
1. Server (Render web service, root `server/`): build `npm install --include=dev && npm run db:migrate && npm run build`, start `npm start`. Set `DATABASE_URL`, `DIRECT_URL`, `NODE_ENV=production`.
2. Client (Vercel, root `client/`): set `API_URL` to the server address, and the two PostHog variables. `API_URL` is read at build time.
3. Check `TRUST_PROXY_HOPS`: it must equal the number of proxies between visitor and server. If it is too low, all visitors share one rate limit.
