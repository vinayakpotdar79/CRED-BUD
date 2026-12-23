# Decisions

| Decision | Reason |
|---|---|
| Show rupees, not predicted points | The bureau formula is private; a made-up number breaks trust |
| Budget planner leads the product | "Pay ₹80,000" is useless to someone who has ₹20,000 |
| Overdue first, then most-used card | Simple to explain. It ignores interest rates, and the screen says so |
| Guest account, email optional | A signup wall before any value loses people |
| Postgres added (first version had none) | Check-ins and saved plans need to outlive one browser |
| Prisma 7, not 8 | Version 8 replaces the schema and migration workflow |
| Check-ins say "also changed", not "because" | We cannot know the cause |
| No chatbot | People need to know what to do and by when. Wrong advice is a real risk |
| AI rewords the plan, rules make it | Wording is what AI is good at. A wrong amount would cost someone money |
| AI sees placeholders, not values | It cannot change or leak a number it never gets. Replies with a missing placeholder, a digit or score talk are rejected |
| PostHog with everything masked | Funnels and replays without reading anyone's finances |
| Report PDF is read in the browser, never uploaded | A report holds PAN, address and account numbers. The check needs none of them |
| Keep listed fields, then scan for personal IDs | Detection alone can miss. A field we never pick up cannot leak |
| Report check says "look at this", not "this is wrong" | Only the person knows whether they paid on time or own the loan |
| No password reset yet | Needs an email service. The screen says so |
| TypeScript 7 server, 6 client | ESLint tooling does not support 7 yet |
