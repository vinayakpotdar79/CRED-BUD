/** Our own cut-off: below this, asking a lender to reprice has little to stand on. */
export const ASK_FROM_SCORE = 750;

/** Same share the server uses to build the plan. */
export const TARGET_USED_PERCENT = 30;

export const BUREAUS = ["TransUnion CIBIL", "Experian", "Equifax", "CRIF High Mark"].map((b) => ({ value: b, label: b }));

export const ISSUES = [
  { value: "not-mine", label: "This account is not mine" },
  { value: "wrong-late-payment", label: "Late payment shown, but I paid on time" },
  { value: "wrong-balance", label: "Balance is wrong" },
  { value: "closed-shown-open", label: "Closed account shown as open" },
  { value: "duplicate", label: "Same account listed twice" },
  { value: "unknown-enquiry", label: "Enquiry I never made" },
  { value: "wrong-personal-details", label: "My personal details are wrong" },
];
