import { cn } from "@/lib/utils";

type BadgeProps = {
  label: string;
  tone?: "low" | "medium" | "high" | "neutral";
  className?: string;
};

const toneClass: Record<NonNullable<BadgeProps["tone"]>, string> = {
  low: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
  medium: "bg-amber-500/15 text-amber-300 border-amber-500/40",
  high: "bg-rose-500/15 text-rose-300 border-rose-500/40",
  neutral: "bg-slate-700/50 text-slate-200 border-slate-600"
};

export function Badge({ label, tone = "neutral", className }: BadgeProps) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium", toneClass[tone], className)}>
      {label}
    </span>
  );
}
