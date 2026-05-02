"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, RefreshCw } from "lucide-react";
import { PredictionChart } from "@/components/PredictionChart";
import { StudentRiskCard } from "@/components/StudentRiskCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Prediction, StudentRecord } from "@/lib/types";

type StudentsPayload = { students: StudentRecord[]; error?: string };
type PredictionsPayload = { predictions: Prediction[]; error?: string };

export default function PredictionsPage() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function loadData() {
    setError(null);

    const [studentsResponse, predictionsResponse] = await Promise.all([
      fetch("/api/students", { cache: "no-store" }),
      fetch("/api/predictions", { cache: "no-store" })
    ]);

    const studentsPayload = (await studentsResponse.json()) as StudentsPayload;
    const predictionsPayload = (await predictionsResponse.json()) as PredictionsPayload;

    if (!studentsResponse.ok) {
      setError(studentsPayload.error ?? "Could not load students.");
      return;
    }

    if (!predictionsResponse.ok) {
      setError(predictionsPayload.error ?? "Could not load predictions.");
      return;
    }

    setStudents(studentsPayload.students);
    setPredictions(predictionsPayload.predictions);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function runPredictions() {
    setLoading(true);
    setMessage(null);
    setError(null);

    const response = await fetch("/api/predictions", { method: "POST" });
    const payload = (await response.json()) as PredictionsPayload;

    setLoading(false);

    if (!response.ok) {
      setError(payload.error ?? "Prediction run failed.");
      return;
    }

    setPredictions(payload.predictions);
    setMessage(`Generated ${payload.predictions.length} risk predictions using current student activity.`);
  }

  const studentByEmail = useMemo(
    () => new Map(students.map((student) => [student.email.toLowerCase(), student])),
    [students]
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-emerald-300" />
            Deadline Risk Predictions
          </CardTitle>
          <p className="text-sm text-slate-300">
            Run the model to predict which students are likely to miss the next assignment deadline and why.
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <Button onClick={runPredictions} disabled={loading || students.length === 0}>
              <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              {loading ? "Running model..." : "Generate Predictions"}
            </Button>
            <Button variant="ghost" onClick={loadData}>
              Refresh Data
            </Button>
          </div>

          {message && <p className="text-sm text-emerald-300">{message}</p>}
          {error && <p className="text-sm text-rose-300">{error}</p>}

          {predictions.length > 0 && <PredictionChart predictions={predictions} students={students} />}
          {predictions.length === 0 && (
            <p className="rounded-md border border-dashed border-slate-700 p-5 text-slate-400">
              No prediction run yet. Import students first, then generate risk scores.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        {predictions.map((prediction) => (
          <StudentRiskCard
            key={prediction.id}
            prediction={prediction}
            student={studentByEmail.get(prediction.studentEmail.toLowerCase())}
          />
        ))}
      </div>
    </div>
  );
}
