# API

Base path `/api`. Errors: `{ "error": string, "details"?: [{ "field", "message" }] }`.

## Open
| Method | Path | Body | Returns |
|---|---|---|---|
| GET | /health | | `{ ok }` |
| GET | /personas | | sample people with `timeline` |
| POST | /loan-cost | `loanAmount`, `tenureYears` | `bands[]`, `note` |
| POST | /credit-health | profile | `factors[]`, `utilisation` |
| POST | /action-plan | profile, optional `budget` | `cycle`, `actions[]`, `split` |
| GET | /explain-plan | | `{ available }`, false without a Groq key |
| POST | /explain-plan | profile, optional `budget`, `language`: `en` or `hi` | `language`, `steps[]` in the order of `actions`. 8 a minute per address |
| GET | /reporting-cycle | | `reportingDate`, `payBy`, `daysLeft`, `monthDates[]` |
| POST | /report-check | `accounts[]`, `spotted[]` | `findings[]`, most urgent first. Nothing is stored |
| POST | /letters | see below | `subject`, `body` |

## With the session cookie
| Method | Path | Body | Notes |
|---|---|---|---|
| GET | /me | | `{ email, own }`, both null for a new visitor |
| PUT | /me/numbers | profile, `loanAmount`, `tenureYears` | creates a guest if needed, records a check-in |
| PUT | /me/budget | `budget` or null | |
| PUT | /me/actions/:id | `done` | |
| DELETE | /me | | removes everything |
| POST | /auth/register | `email`, `password` | adds an email to the current guest |
| POST | /auth/login | `email`, `password` | deletes the guest it replaces |
| POST | /auth/logout | | |
| GET, POST | /disputes | `bureau`, `account`, `issue` | |
| PATCH | /disputes/:id | `status`: `draft`, `sent`, `resolved` | |

Profile: `score`, `cards[{name, limit, balance}]`, `missedPayments`, `overdueAmount`, `enquiries`, `oldestAccountYears`, `hasSecuredLoan`. Amounts are whole rupees.

Letters: `type: "rate-reduction"` with `name`, `lender`, `loanLast4`, `currentRate`, `score`; or `type: "dispute"` with `name`, `bureau`, `account`, `issue`.

Issues: `not-mine`, `wrong-late-payment`, `wrong-balance`, `closed-shown-open`, `duplicate`, `unknown-enquiry`, `wrong-personal-details`.

Report check: an account is `lender`, `type`, `closed`, `balance`, `limit`, `overdue`, `lateMonths`; `spotted` is `{ issue, account }`. Extra fields are rejected. Text that looks like a PAN, phone, email, date or long number is rejected here and in dispute `account`. A finding has `confirmed: false` when only the numbers look odd.
