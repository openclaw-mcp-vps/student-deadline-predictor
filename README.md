# Student Deadline Predictor

Predict which students will miss assignment deadlines before failure cascades.

## What this app does

- Ingests student performance and engagement data from CSV
- Runs ML-backed risk prediction (Python model with TypeScript fallback)
- Surfaces risk scores with clear driver explanations
- Tracks intervention workflows with owner, due date, and channel
- Protects dashboard access behind Stripe purchase verification + secure cookie

## Stack

- Next.js 15 App Router + TypeScript
- Tailwind CSS v4
- Direct PostgreSQL access with `pg` (no heavy ORM)
- Python prediction script (`python/prediction_model.py`) with optional scikit-learn path
- Recharts visualizations

## Environment variables

Copy `.env.example` into `.env.local` and set values:

- `NEXT_PUBLIC_STRIPE_PAYMENT_LINK`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `STRIPE_SECRET_KEY` (optional for strict webhook verification setup)
- `DATABASE_URL` (optional; falls back to local `data/store.json`)

## Stripe paywall flow

1. User purchases through Stripe Payment Link.
2. Stripe sends `checkout.session.completed` to `/api/webhooks/lemonsqueezy` or `/api/webhooks/stripe`.
3. The webhook records purchase email.
4. User verifies purchase email at `/unlock`.
5. App sets an `sdp_access=granted` cookie and unlocks `/dashboard`.

## Local development

```bash
npm install
npm run dev
```

## Production check

```bash
npm run build
```

Build completes successfully (exit code `0`).
