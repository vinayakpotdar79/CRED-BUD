# ScoreToSavings

See what your credit score costs you on a home loan, and where your next payment should go before lenders report.

## Run it
Needs Node 24 and a Postgres database (Neon's free tier works).

Terminal 1:

    cd server
    npm install
    cp .env.example .env      # then fill in DATABASE_URL and DIRECT_URL
    npm run db:generate
    npm run db:migrate
    npm run dev

Terminal 2:

    cd client
    npm install
    npm run dev

Open http://localhost:3000. Tracking stays off unless `client/.env.local` has a PostHog project key (see `client/.env.example`).

## What it does
1. **Cost**: extra interest a score can mean, in rupees.
2. **Setup**: three short steps, no signup.
3. **Health**: what is holding the score back, worst first.
4. **Plan**: say how much you can pay; it shows which card gets it, by which date. Optional AI wording in simple English or Hindi (needs a Groq key).
5. **Progress**: check in again and see what changed.
6. **Letters**: check your credit report for mistakes (questions, or a CIBIL PDF read only in your browser), dispute a wrong entry and track 30 days, or ask for a lower rate.

## Docs
[Product](docs/product.md), [Architecture](docs/architecture.md), [API](docs/api.md), [Design](docs/design.md), [Decisions](docs/decisions.md), [Scale](docs/scale.md), [Claims to verify](docs/verification.md)
