# Scale check

Measured 23 Dec 2026 on a laptop in India, one Node process, Neon in Singapore, pool of 10 connections, 8 seconds per run, no errors.

| Request | At once | Per second | Median | Slowest 1% |
|---|---|---|---|---|
| Build a plan (no database) | 50 | 1,844 | 24 ms | 60 ms |
| Load account, separate queries | 10 | 26 | 361 ms | 785 ms |
| Load account, joined queries | 10 | 76 | 127 ms | 527 ms |
| Load account, joined queries | 50 | 74 | 623 ms | 1,173 ms |

## What it showed
Calculation is not the limit. Waiting for the database is. Loading an account made about six trips to Singapore; joining them into two made it three times faster.
From 10 to 50 at once the rate stays flat and people wait longer: all 10 connections are busy.

## At ten times the users
1. Run the server next to the database. This should help most, and is not measured yet.
2. Run more copies. The server keeps no user state in memory.
3. Move rate limits to a shared store, because each copy counts separately today.
4. Clean up expired sessions and abandoned guests on a schedule.
