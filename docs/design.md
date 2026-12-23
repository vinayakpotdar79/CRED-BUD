# Design

Colour carries one meaning everywhere: coral is money lost or a problem, green is money saved or fine.

- Signature element: the credit card that is its own meter. Colour fills it as the limit is used, and it drains as a payment is planned (`payment-card.tsx`).
- Supporting visuals: score dial, cost staircase, month calendar, score chart.
- Colours: pine `#0a2f26` (dark surfaces), green `#0e6b50` (actions), coral `#f0643c`, amber `#e9a820` (watch), paper `#f4f7f5`. Tokens live in `globals.css`.
- Type: Hanken Grotesk throughout. Weight and size make the hierarchy.
- Layout: sidebar on wide screens, bottom bar on phones, plain header outside the app.
- The landing page runs the real planner, calendar and chart on a sample person.
- One clear next step per screen. Words are plain, sentence case, with the amount and the date.
- The yellow bar always means a sample person.
- Quality floor: works at 375 px, visible keyboard focus, reduced motion respected, status always written in words as well as colour.
