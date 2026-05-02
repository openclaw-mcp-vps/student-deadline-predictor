import { AlertTriangle, CalendarClock, Users } from "lucide-react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getLatestPredictions, getStudents, listInterventions } from "@/lib/database";

export const metadata = {
  title: "Dashboard Overview"
};

export default async function DashboardHomePage() {
  const [students, predictions, interventions] = await Promise.all([
    getStudents(),
    getLatestPredictions(),
    listInterventions()
  ]);

  const highRiskCount = predictions.filter((prediction) => prediction.riskLevel === "high").length;
  const mediumRiskCount = predictions.filter((prediction) => prediction.riskLevel === "medium").length;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">Students Tracked</p>
              <p className="mt-1 text-2xl font-bold text-white">{students.length}</p>
            </div>
            <Users className="h-5 w-5 text-sky-300" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">High Risk</p>
              <p className="mt-1 text-2xl font-bold text-rose-300">{highRiskCount}</p>
              <p className="text-xs text-slate-400">Need immediate outreach</p>
            </div>
            <AlertTriangle className="h-5 w-5 text-rose-300" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">Planned Interventions</p>
              <p className="mt-1 text-2xl font-bold text-emerald-300">{interventions.length}</p>
              <p className="text-xs text-slate-400">Across coaches and faculty</p>
            </div>
            <CalendarClock className="h-5 w-5 text-emerald-300" />
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Risk Distribution</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-md border border-slate-800 p-3">
              <span className="text-slate-300">High-risk students</span>
              <Badge label={`${highRiskCount}`} tone="high" />
            </div>
            <div className="flex items-center justify-between rounded-md border border-slate-800 p-3">
              <span className="text-slate-300">Medium-risk students</span>
              <Badge label={`${mediumRiskCount}`} tone="medium" />
            </div>
            <div className="flex items-center justify-between rounded-md border border-slate-800 p-3">
              <span className="text-slate-300">Low-risk students</span>
              <Badge label={`${Math.max(predictions.length - highRiskCount - mediumRiskCount, 0)}`} tone="low" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Next Intervention Deadlines</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-200">
            {interventions.slice(0, 5).map((intervention) => (
              <div key={intervention.id} className="rounded-md border border-slate-800 p-3">
                <p className="font-medium text-white">{intervention.studentEmail}</p>
                <p className="text-slate-300">{intervention.action}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {intervention.owner} · due {format(new Date(intervention.dueDate), "MMM d, yyyy h:mm a")}
                </p>
              </div>
            ))}
            {interventions.length === 0 && (
              <p className="rounded-md border border-dashed border-slate-700 p-4 text-slate-400">
                No interventions yet. Run predictions and assign recovery actions from the Interventions tab.
              </p>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
