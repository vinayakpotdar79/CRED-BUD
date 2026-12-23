import type { LetterInput } from "./letters.schema.js";

const ISSUE_TEXT = {
  "not-mine": "This account does not belong to me and I never applied for it.",
  "wrong-late-payment": "A late payment is shown, but I paid on time.",
  "wrong-balance": "The outstanding balance shown is incorrect.",
  "closed-shown-open": "This account is closed but is still shown as open.",
  duplicate: "This account appears more than once in my report.",
  "unknown-enquiry": "This enquiry was made without any application or consent from me.",
  "wrong-personal-details": "Some of my personal details are incorrect. I will share the correct details with proof.",
} as const;

export function letter(input: LetterInput) {
  if (input.type === "rate-reduction") {
    return {
      subject: `Request to reduce the rate on home loan ending ${input.loanLast4}`,
      body: `Dear ${input.lender} team,

I hold a home loan with you, account ending ${input.loanLast4}, currently at ${input.currentRate}% per year. My credit score is now ${input.score}.

Please review my spread and tell me:
1. The lowest rate you can offer me today.
2. Any fee to switch to it.

I am comparing balance transfer offers and would prefer to stay with you. I look forward to your reply within 15 days.

Regards,
${input.name}`,
    };
  }

  const aboutAccount = input.issue !== "unknown-enquiry" && input.issue !== "wrong-personal-details";
  return {
    subject: `Dispute of incorrect entry in my ${input.bureau} report`,
    body: `To the ${input.bureau} grievance team,

I am disputing an entry in my credit report.

${aboutAccount ? "Account" : "Entry"}: ${input.account}
Problem: ${ISSUE_TEXT[input.issue]}

Please ${input.issue === "wrong-personal-details" ? "correct it" : "verify this with the lender and correct it"}. Under the RBI compensation framework (RBI/2023-24/72 dated 26 October 2023), I am entitled to ₹100 per calendar day if my complaint is not resolved within 30 days.

I can share supporting documents on request.

Regards,
${input.name}`,
  };
}
