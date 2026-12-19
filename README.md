# ScoreToSavings

See what your credit score costs you on a home loan, and what to do before the next bureau update.

## Run it
Needs Node 24. Use two terminals.

Terminal 1:

    cd server
    npm install
    npm run dev

Terminal 2:

    cd client
    npm install
    npm run dev

Open http://localhost:3000. The API runs on http://localhost:4000.

Optional settings: copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env.local`.
The server does not load `.env` by itself; set the variables in your shell or host.

## Screens
1. **Cost**: extra interest caused by your score.
2. **Health**: the five factors, worst first.
3. **Plan**: ordered steps with a pay-by date.
4. **Act**: rate reduction request or dispute letter.

## Docs
[Product](docs/product.md), [Architecture](docs/architecture.md), [API](docs/api.md), [Design](docs/design.md), [Decisions](docs/decisions.md), [Claims to verify](docs/verification.md)
