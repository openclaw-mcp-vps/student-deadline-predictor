import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "sk_test_placeholder");

export function verifyStripeEvent(payload: string, signature: string | null) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret || !signature) return null;

  try {
    return stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch {
    return null;
  }
}

export function extractPurchaseFromStripeEvent(event: Stripe.Event) {
  if (event.type !== "checkout.session.completed") return null;

  const session = event.data.object as Stripe.Checkout.Session;
  const email = session.customer_details?.email?.trim().toLowerCase();
  if (!email) return null;

  return {
    email,
    stripeSessionId: session.id
  };
}
