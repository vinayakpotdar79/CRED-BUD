/**
 * Illustrative score bands. Not any lender's rate card.
 * `spread` is added to BASE_RATE. Check against bank rate cards before quoting.
 */
export const BASE_RATE = 8.0;

export const RATE_BANDS = [
  { id: "excellent", min: 825, max: 900, label: "825 and above", spread: 0 },
  { id: "very-good", min: 780, max: 824, label: "780 to 824", spread: 0.25 },
  { id: "good", min: 750, max: 779, label: "750 to 779", spread: 0.35 },
  { id: "fair", min: 700, max: 749, label: "700 to 749", spread: 0.7 },
  { id: "weak", min: 650, max: 699, label: "650 to 699", spread: 1.25 },
  { id: "poor", min: 300, max: 649, label: "Below 650", spread: 2.0 },
] as const;
