import { AlertTriangle, Clock3, GraduationCap, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Prediction, StudentRecord } from "@/lib/types";

type StudentRiskCardProps = {
  student?: StudentRecord;
  prediction: Prediction;
};

function scoreLabel(score: number) {
  if (score >= 85) return "Critical";
  if (score >= 70) return "High";
  if (score >= 40) return "Moderate";
  return "Low";
}

export function StudentRiskCard({ student, prediction }: StudentRiskCardProps) {
  return (
    <Card>
      <CardHeader className="space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle>{student?.fullName ?? prediction.studentEmail}</CardTitle>
            <p className="text-sm text-slate-400">{student?.course ?? "Course unavailable"}</p>
          </div>
          <Badge label={`${scoreLabel(prediction.riskScore)} ${prediction.riskScore}%`} tone={prediction.riskLevel} />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3 text-xs text-slate-300 sm:grid-cols-4">
          <div className="rounded-md border border-slate-800 p-2">
            <div className="mb-1 flex items-center gap-1 text-slate-400">
              <GraduationCap className="h-3.5 w-3.5" />
              Submitted
            </div>
            <p className="text-sm font-medium text-white">
              {student ? `${student.assignmentsSubmitted}/${student.assignmentsAssigned}` : "-"}
            </p>
          </div>

          <div className="rounded-md border border-slate-800 p-2">
            <div className="mb-1 flex items-center gap-1 text-slate-400">
              <Clock3 className="h-3.5 w-3.5" />
              Delay
            </div>
            <p className="text-sm font-medium text-white">{student ? `${Math.round(student.avgSubmissionDelayHours)}h` : "-"}</p>
          </div>

          <div className="rounded-md border border-slate-800 p-2">
            <div className="mb-1 flex items-center gap-1 text-slate-400">
              <AlertTriangle className="h-3.5 w-3.5" />
              Last Active
            </div>
            <p className="text-sm font-medium text-white">{student ? `${student.lastActiveDays}d ago` : "-"}</p>
          </div>

          <div className="rounded-md border border-slate-800 p-2">
            <div className="mb-1 flex items-center gap-1 text-slate-400">
              <MessageSquare className="h-3.5 w-3.5" />
              Posts
            </div>
            <p className="text-sm font-medium text-white">{student ? student.discussionPosts : "-"}</p>
          </div>
        </div>

        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">Key Risk Drivers</p>
          <ul className="space-y-1 text-sm text-slate-200">
            {prediction.drivers.map((driver) => (
              <li key={driver}>• {driver}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-emerald-300">Recommended Intervention</p>
          {prediction.recommendedAction}
        </div>
      </CardContent>
    </Card>
  );
}
