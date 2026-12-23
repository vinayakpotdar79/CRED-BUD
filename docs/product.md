# Product

## Problem
People are told their credit score, not what it costs them, or what to do with the money they actually have.

## User
Indian salaried borrower with a home loan (or about to take one) and one or more credit cards.

## Journey
1. Drags the dial on the landing page and sees a cost in rupees.
2. Enters own numbers in three steps. A guest account is created on save.
3. Overview shows the one thing to do next.
4. Says how much they can pay. The plan splits it: overdue first, then the most-used card.
5. Pays before the pay-by date, ticks the step.
6. Checks in when the score updates and sees what else changed.
7. At 750 or more, asks the lender for a lower rate.
8. Checks the credit report for mistakes, by answering six questions or from a CIBIL PDF. Each mistake opens a ready dispute letter, tracked for 30 days.

The plan can also be explained in simple English or Hindi. AI does the wording, never the numbers.

## Measured with PostHog
Funnel: `$pageview` on `/`, `numbers_saved`, `plan_viewed`, `budget_set`, `step_done`, `letter_copied`.
Experiment: feature flag `headline-test` with variants `control` (rupees) and `gap` (points to the best band). Goal: `plan_viewed`.
A few dozen visitors can show where people get stuck. They cannot settle an experiment.

## Limits of the report check
The PDF reader is tested only on a made-up CIBIL-style report, so real ones may not read. It cannot read scans or other bureaus. The questions work for every report. Spotting personal IDs does not cover names, so the person sees every row before it is sent.

## Later
Email reminders and password reset, bureau data with consent, Account Aggregator.
