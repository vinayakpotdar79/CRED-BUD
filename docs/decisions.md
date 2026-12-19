# Decisions

| Decision | Reason |
|---|---|
| Show rupees, not predicted points | The bureau formula is private; a made-up number breaks trust |
| No chatbot | Users need to know what to do and by when; a plan shows that directly. Wrong advice is a real risk |
| Rules in code, not AI | Same input gives same answer, testable, explainable |
| No login or database | Nothing to protect, demo cannot fail on auth |
| No SMS or PDF parsing | Too fragile for the time available, and sensitive data |
| Separate client and server | Logic can serve a mobile app too |
| TypeScript 7 server, 6 client | ESLint tooling does not support 7 yet |
