import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ACCESS_COOKIE_NAME } from "@/lib/paywall";

const navItems = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/students", label: "Students" },
  { href: "/dashboard/predictions", label: "Predictions" },
  { href: "/dashboard/interventions", label: "Interventions" }
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const accessCookie = cookieStore.get(ACCESS_COOKIE_NAME);

  if (accessCookie?.value !== "granted") {
    redirect("/unlock?next=/dashboard");
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-800 bg-[#0d1117]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">Student Deadline Predictor</p>
            <h1 className="text-xl font-semibold text-white">Educator Risk Dashboard</h1>
          </div>

          <nav className="flex flex-wrap items-center gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-sm text-slate-200 transition hover:border-slate-700 hover:bg-slate-800"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
