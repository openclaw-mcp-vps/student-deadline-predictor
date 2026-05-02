"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function UnlockPage() {
  const router = useRouter();
  const [nextPath, setNextPath] = useState("/dashboard");

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const maybeNext = new URLSearchParams(window.location.search).get("next");
    if (maybeNext && maybeNext.startsWith("/")) {
      setNextPath(maybeNext);
    }
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    setLoading(true);

    const response = await fetch("/api/paywall/verify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, next: nextPath })
    });

    setLoading(false);

    if (!response.ok) {
      const payload = (await response.json()) as { error?: string };
      setError(payload.error ?? "Could not verify purchase.");
      return;
    }

    const payload = (await response.json()) as { next: string; message: string };
    setMessage(payload.message);
    router.push(payload.next);
  }

  return (
    <main className="mx-auto grid min-h-screen max-w-4xl place-items-center px-6 py-16">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-emerald-300" />
            Unlock Educator Dashboard
          </CardTitle>
          <p className="text-sm text-slate-300">
            Purchase access with Stripe, then verify the same checkout email to activate your dashboard session.
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-4">
            <p className="text-sm text-slate-200">
              New to Student Deadline Predictor? Start your paid plan first, then return here to unlock analytics.
            </p>
            <a
              href={process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK}
              className="mt-3 inline-flex h-10 items-center justify-center rounded-md bg-emerald-500 px-4 text-sm font-semibold text-[#0d1117] transition hover:bg-emerald-400"
            >
              Purchase Dashboard Access
            </a>
          </div>

          <form className="space-y-3" onSubmit={onSubmit}>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">Purchase Email</label>
              <Input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@institution.edu"
              />
            </div>

            <Button disabled={loading} type="submit" className="w-full">
              {loading ? "Verifying purchase..." : "Verify and Enter Dashboard"}
            </Button>
          </form>

          {error && <p className="rounded-md border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}
          {message && (
            <p className="flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              {message}
            </p>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
