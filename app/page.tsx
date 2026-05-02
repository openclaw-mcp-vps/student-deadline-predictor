import Link from "next/link";
import { ArrowRight, BarChart3, CalendarClock, CircleAlert, GraduationCap, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const painPoints = [
  {
    title: "Intervention happens after failure",
    description:
      "Most educators only discover a deadline issue after two or three assignments are already missed, when recovery odds have dropped."
  },
  {
    title: "LMS data is noisy and fragmented",
    description:
      "Submission records, attendance, and engagement signals are stored in separate places, making risk triage slow and inconsistent."
  },
  {
    title: "Student support teams lack prioritization",
    description:
      "High-risk students and low-risk students often get the same reminder workflow, which wastes advisor time and delays urgent outreach."
  }
];

const solutionSteps = [
  {
    icon: BarChart3,
    title: "Risk Scoring That Explains Itself",
    description:
      "Every prediction includes top risk drivers such as missing assignments, inactivity streaks, and submission delay patterns."
  },
  {
    icon: CalendarClock,
    title: "Intervention Workflows",
    description:
      "Generate targeted interventions with due dates, owners, and communication channels so support teams can act before deadlines slip."
  },
  {
    icon: ShieldCheck,
    title: "Paywall-Gated Educator Console",
    description:
      "Access to the analytics dashboard is protected by purchase verification and secure access cookies."
  }
];

const faqs = [
  {
    question: "How does prediction quality improve over time?",
    answer:
      "The model recalculates risk whenever fresh submission and engagement data is uploaded, so scores adapt to each cohort's current behavior."
  },
  {
    question: "Can I use existing LMS exports?",
    answer:
      "Yes. You can paste or upload CSV exports with assignment performance, engagement activity, and attendance fields to generate risk forecasts."
  },
  {
    question: "Who is this built for?",
    answer:
      "Online course creators, bootcamps, and institutions running remote or hybrid programs where missed deadlines are a leading dropout signal."
  },
  {
    question: "What does the $8 monthly plan include?",
    answer:
      "Unlimited student imports, recurring prediction runs, intervention tracking, and access to the educator dashboard for one program team."
  }
];

export default function HomePage() {
  return (
    <main>
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-20 sm:pt-24">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-emerald-300">
              <GraduationCap className="h-3.5 w-3.5" />
              Predict Missed Deadlines Before They Happen
            </p>
            <h1 className="text-4xl font-bold leading-tight text-white sm:text-5xl">
              Stop preventable course failures with early deadline risk detection.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
              Student Deadline Predictor analyzes submission patterns and engagement behavior to flag students likely to miss upcoming assignments.
              Educators get risk-ranked cohorts and intervention plans while there is still time to recover outcomes.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK}
                className="inline-flex h-11 items-center justify-center rounded-md bg-emerald-500 px-6 text-sm font-semibold text-[#0d1117] transition hover:bg-emerald-400"
              >
                Buy Access for $8/month
                <ArrowRight className="ml-2 h-4 w-4" />
              </a>
              <Link href="/unlock">
                <Button variant="secondary" size="lg">
                  Already Purchased? Unlock Dashboard
                </Button>
              </Link>
            </div>
          </div>

          <Card className="border-emerald-500/30 bg-slate-900/70">
            <CardHeader>
              <CardTitle>Why teams switch</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-slate-200">
              <div className="rounded-lg border border-slate-800 p-4">
                <p className="mb-1 text-xs uppercase tracking-wider text-slate-400">Missed Deadline Risk</p>
                <p className="text-2xl font-bold text-rose-300">40% reduction target</p>
                <p className="mt-1 text-slate-400">through earlier intervention windows and priority-based student support.</p>
              </div>
              <div className="rounded-lg border border-slate-800 p-4">
                <p className="mb-1 text-xs uppercase tracking-wider text-slate-400">Educator Time Saved</p>
                <p className="text-2xl font-bold text-emerald-300">6+ hours/week</p>
                <p className="mt-1 text-slate-400">with ranked outreach queues instead of manual spreadsheet triage.</p>
              </div>
              <div className="rounded-lg border border-slate-800 p-4">
                <p className="mb-1 text-xs uppercase tracking-wider text-slate-400">Intervention Coverage</p>
                <p className="text-2xl font-bold text-sky-300">100% tracked</p>
                <p className="mt-1 text-slate-400">using owner assignments, due dates, and status workflows.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-7 flex items-center gap-3">
          <CircleAlert className="h-5 w-5 text-rose-300" />
          <h2 className="text-2xl font-semibold text-white">The problem educators face today</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {painPoints.map((point) => (
            <Card key={point.title}>
              <CardHeader>
                <CardTitle className="text-base">{point.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-slate-300">{point.description}</CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="mb-7 text-2xl font-semibold text-white">How Student Deadline Predictor solves it</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {solutionSteps.map((step) => (
            <Card key={step.title}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <step.icon className="h-4 w-4 text-emerald-300" />
                  {step.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-slate-300">{step.description}</CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-6xl px-6 py-12">
        <Card className="border-emerald-500/40 bg-slate-900/80">
          <CardHeader>
            <CardTitle>Simple pricing for education teams</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-4xl font-bold text-white">$8<span className="text-lg text-slate-400"> / month</span></p>
              <p className="mt-2 max-w-xl text-sm text-slate-300">
                Designed for course creators and institutions that need early warning signals on deadline risk without enterprise complexity.
              </p>
            </div>
            <a
              href={process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK}
              className="inline-flex h-11 items-center justify-center rounded-md bg-emerald-500 px-6 text-sm font-semibold text-[#0d1117] transition hover:bg-emerald-400"
            >
              Start Paid Access
            </a>
          </CardContent>
        </Card>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24 pt-10">
        <h2 className="mb-7 text-2xl font-semibold text-white">FAQ</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {faqs.map((faq) => (
            <Card key={faq.question}>
              <CardHeader>
                <CardTitle className="text-base">{faq.question}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-slate-300">{faq.answer}</CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
