import { NextResponse } from "next/server";
import { recordPurchase } from "@/lib/database";
import { extractPurchaseFromStripeEvent, verifyStripeEvent } from "@/lib/lemonsqueezy";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const payload = await request.text();
  const signature = request.headers.get("stripe-signature");

  const event = verifyStripeEvent(payload, signature);
  if (!event) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  const purchase = extractPurchaseFromStripeEvent(event);
  if (purchase) {
    await recordPurchase(purchase.email, purchase.stripeSessionId);
  }

  return NextResponse.json({ received: true });
}
