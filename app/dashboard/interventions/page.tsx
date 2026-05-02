"use client";

import { useEffect, useMemo, useState } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import { InterventionModal } from "@/components/InterventionModal";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Intervention, Prediction, StudentRecord } from "@/lib/types";

type StudentsPayload = { students: StudentRecord[]; error?: string };
type PredictionsPayload = { predictions: Prediction[]; error?: string };
type InterventionsPayload = { interventions: Intervention[]; error?: string };

export default function InterventionsPage() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [interventions, setInterventions] = useState<Intervention[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setError(null);
    const [studentsResponse, predictionsResponse, interventionsResponse] = await Promise.all([
      fetch("/api/students", { cache: "no-store" }),
      fetch("/api/predictions", { cache: "no-store" }),
      fetch("/api/interventions", { cache: "no-store" })
    ]);

    const studentsPayload = (await studentsResponse.json()) as StudentsPayload;
    const predictionsPayload = (await predictionsResponse.json()) as PredictionsPayload;
    const interventionsPayload = (await interventionsResponse.json()) as InterventionsPayload;

    if (!studentsResponse.ok || !predictionsResponse.ok || !interventionsResponse.ok) {
      setError(
        studentsPayload.error ?? predictionsPayload.error ?? interventionsPayload.error ?? "Could not load intervention data."
      );
      return;
    }

    setStudents(studentsPayload.students);
    setPredictions(predictionsPayload.predictions);
    setInterventions(interventionsPayload.interventions);
  }

  useEffect(() => {
    load();
  }, []);

  const studentByEmail = useMemo(
    () => new Map(students.map((student) => [student.email.toLowerCase(), student])),
    [students]
  );

  const priorityStudents = useMemo(
    () => predictions.filter((prediction) => prediction.riskLevel !== "low").slice(0, 8),
    [predictions]
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Priority Intervention Queue</CardTitle>
          <p className="text-sm text-slate-300">
            Focus advisors on students with moderate or high deadline risk and assign a concrete recovery plan.
          </p>
        </CardHeader>

        <CardContent className="space-y-3">
          {priorityStudents.map((prediction) => {
            const student = studentByEmail.get(prediction.studentEmail.toLowerCase());
            const name = student?.fullName ?? prediction.studentEmail;
            return (
              <div key={prediction.id} className="flex flex-col gap-3 rounded-lg border border-slate-800 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-white">{name}</p>
                  <p className="text-xs text-slate-400">{prediction.studentEmail}</p>
                  <p className="mt-1 text-sm text-slate-200">{prediction.recommendedAction}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge label={`${prediction.riskScore}%`} tone={prediction.riskLevel} />
                  <InterventionModal
                    studentEmail={prediction.studentEmail}
                    studentName={name}
                    onCreated={async (intervention) => {
                      setInterventions((current) => [intervention, ...current]);
                    }}
                  />
                </div>
              </div>
            );
          })}

          {priorityStudents.length === 0 && (
            <p className="rounded-md border border-dashed border-slate-700 p-5 text-slate-400">
              No medium/high risk students yet. Generate predictions to build your intervention queue.
            </p>
          )}

          {error && <p className="text-sm text-rose-300">{error}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Intervention Workflow Log</CardTitle>
          <p className="text-sm text-slate-300">
            Track intervention commitments by owner, channel, and due date for accountability.
          </p>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-3 py-2">Student</th>
                  <th className="px-3 py-2">Action</th>
                  <th className="px-3 py-2">Owner</th>
                  <th className="px-3 py-2">Channel</th>
                  <th className="px-3 py-2">Due</th>
                </tr>
              </thead>
              <tbody>
                {interventions.map((intervention) => {
                  const studentName = studentByEmail.get(intervention.studentEmail.toLowerCase())?.fullName;
                  const dueDate = new Date(intervention.dueDate);
                  return (
                    <tr key={intervention.id} className="border-t border-slate-800">
                      <td className="px-3 py-3">
                        <p className="font-medium text-white">{studentName ?? intervention.studentEmail}</p>
                        <p className="text-xs text-slate-400">{intervention.studentEmail}</p>
                      </td>
                      <td className="px-3 py-3 text-slate-300">{intervention.action}</td>
                      <td className="px-3 py-3 text-slate-300">{intervention.owner}</td>
                      <td className="px-3 py-3 capitalize text-slate-300">{intervention.channel.replace("-", " ")}</td>
                      <td className="px-3 py-3 text-slate-300">{formatDistanceToNowStrict(dueDate, { addSuffix: true })}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {interventions.length === 0 && (
            <p className="py-8 text-center text-slate-400">No interventions recorded yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
