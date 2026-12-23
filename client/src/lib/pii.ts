/** Mirrors server/src/shared/pii.ts. Here it stops a personal ID before it leaves the browser. */
const PATTERNS = [
  /\b[a-z]{5}[\s-]?\d{4}[\s-]?[a-z]\b/i, // PAN
  /\S+@\S+/, // email or UPI ID
  /\d(?:[\s./-]*\d){7}/, // 8 or more digits: Aadhaar, phone, account or card number, date of birth
];

export const hasPersonalId = (text: string) => PATTERNS.some((pattern) => pattern.test(text));

export const PERSONAL_ID_MESSAGE = "Remove any PAN, phone, email, date of birth or account number.";
