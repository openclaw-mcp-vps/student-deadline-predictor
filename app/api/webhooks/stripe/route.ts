import { POST as handleWebhook } from "@/app/api/webhooks/lemonsqueezy/route";

export const runtime = "nodejs";

export async function POST(request: Request) {
  return handleWebhook(request);
}
