import { NextResponse } from "next/server";
import { z } from "zod";
import { hasActivePurchase } from "@/lib/database";
import { ACCESS_COOKIE_NAME, ACCESS_COOKIE_TTL_SECONDS, normalizeEmail } from "@/lib/paywall";

const payloadSchema = z.object({
  email: z.string().email(),
  next: z.string().optional()
});

function safeNextPath(next: string | undefined) {
  if (!next || !next.startsWith("/")) return "/dashboard";
  return next;
}

export async function POST(request: Request) {
  try {
    const payload = payloadSchema.parse(await request.json());
    const email = normalizeEmail(payload.email);
    const isActive = await hasActivePurchase(email);

    if (!isActive) {
      return NextResponse.json(
        {
          error:
            "No active purchase found for this email. Complete checkout first, then verify with the same checkout email."
        },
        { status: 403 }
      );
    }

    const next = safeNextPath(payload.next);
    const response = NextResponse.json({ next, message: "Access granted. Redirecting to your dashboard..." });

    response.cookies.set({
      name: ACCESS_COOKIE_NAME,
      value: "granted",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: ACCESS_COOKIE_TTL_SECONDS
    });

    return response;
  } catch (error) {
    return NextResponse.json({ error: "Could not verify purchase", details: String(error) }, { status: 400 });
  }
}
