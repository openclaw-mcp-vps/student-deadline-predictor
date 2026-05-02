"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { Prediction, StudentRecord } from "@/lib/types";

type PredictionChartProps = {
  predictions: Prediction[];
  students: StudentRecord[];
};

const riskColors = {
  low: "#10b981",
  medium: "#f59e0b",
  high: "#f43f5e"
};

export function PredictionChart({ predictions, students }: PredictionChartProps) {
  const labelByEmail = new Map(students.map((student) => [student.email, student.fullName]));
  const data = predictions.slice(0, 10).map((prediction) => ({
    label: labelByEmail.get(prediction.studentEmail) ?? prediction.studentEmail,
    riskScore: prediction.riskScore,
    riskLevel: prediction.riskLevel
  }));

  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 30 }}>
          <CartesianGrid stroke="#1f2937" strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            angle={-35}
            interval={0}
            textAnchor="end"
            height={70}
            tick={{ fill: "#94a3b8", fontSize: 11 }}
          />
          <YAxis domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 12 }} />
          <Tooltip
            cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
            contentStyle={{
              backgroundColor: "#0b1220",
              border: "1px solid #334155",
              borderRadius: "8px",
              color: "#e2e8f0"
            }}
            formatter={(value) => [`${Number(value)}%`, "Deadline Risk"]}
          />
          <Bar dataKey="riskScore" radius={[6, 6, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.label} fill={riskColors[entry.riskLevel]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
