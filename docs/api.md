# API

Base URL `http://localhost:4000/api`. Errors: `{ "error": string, "details"?: [{ "field", "message" }] }`.

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | /health | | `{ ok }` |
| GET | /personas | | sample profiles |
| POST | /loan-cost | `loanAmount`, `tenureYears` | `bands[]` with `rate`, `emi`, `totalInterest`, and `note` |
| POST | /credit-health | profile | `factors[]`, `utilisation` |
| POST | /action-plan | profile | `cycle`, `actions[]`, `summary` |
| GET | /reporting-cycle | | `reportingDate`, `payBy`, `daysLeft`, `monthDates[]` |
| POST | /letters | see below | `subject`, `body` |

Profile: `score`, `cards[{name, limit, balance}]`, `missedPayments`, `overdueAmount`, `enquiries`, `oldestAccountYears`, `hasSecuredLoan`.

Letters:
- `type: "rate-reduction"`, `name`, `lender`, `loanLast4`, `currentRate`, `score`
- `type: "dispute"`, `name`, `bureau`, `account`, `issue` (`not-mine`, `wrong-late-payment`, `wrong-balance`, `closed-shown-open`)
