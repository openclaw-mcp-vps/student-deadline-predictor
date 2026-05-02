import path from "node:path";
import { spawn } from "node:child_process";
import { z } from "zod";
import type { Prediction, StudentRecord } from "@/lib/types";
import { clampNumber } from "@/lib/utils";

const pythonResultSchema = z.object({
  predictions: z.array(
    z.object({
      studentEmail: z.string().email(),
      riskScore: z.number().min(0).max(100),
      drivers: z.array(z.string())
    })
  )
});

type ModelOutput = z.infer<typeof pythonResultSchema>;

function toRiskLevel(score: number): Prediction["riskLevel"] {
  if (score >= 70) return "high";
  if (score >= 40) return "medium";
  return "low";
}

function recommendationFromDrivers(score: number, drivers: string[]) {
  if (score >= 80) {
    return "Escalate within 24h: direct outreach, assignment breakdown, and live support session.";
  }
  if (drivers.includes("No platform activity in the last week")) {
    return "Trigger re-engagement sequence: check-in email, SMS reminder, and advisor follow-up.";
  }
  if (drivers.includes("High late-submission rate")) {
    return "Offer deadline planning template and enforce milestone reminders 48h before due dates.";
  }
  return "Send proactive progress nudge and monitor for one week before escalating.";
}

function heuristicPrediction(student: StudentRecord) {
  const assignmentsGap = Math.max(student.assignmentsAssigned - student.assignmentsSubmitted, 0);
  const missingRate = assignmentsGap / Math.max(student.assignmentsAssigned, 1);
  const lateRate = student.lateSubmissions / Math.max(student.assignmentsSubmitted, 1);
  const inactivity = clampNumber(student.lastActiveDays / 14, 0, 1);
  const delayFactor = clampNumber(student.avgSubmissionDelayHours / 72, 0, 1);
  const discussionDeficit = clampNumber(1 - student.discussionPosts / 8, 0, 1);
  const attendanceDeficit = clampNumber(1 - student.attendanceRate, 0, 1);

  const weightedScore =
    missingRate * 0.30 +
    lateRate * 0.25 +
    inactivity * 0.15 +
    delayFactor * 0.10 +
    discussionDeficit * 0.10 +
    attendanceDeficit * 0.10;

  const riskScore = Math.round(clampNumber(weightedScore * 100, 0, 100));
  const drivers: string[] = [];

  if (missingRate >= 0.25) drivers.push("Multiple missing assignments");
  if (lateRate >= 0.35) drivers.push("High late-submission rate");
  if (student.lastActiveDays >= 7) drivers.push("No platform activity in the last week");
  if (student.avgSubmissionDelayHours >= 24) drivers.push("Consistent submission delays");
  if (student.attendanceRate < 0.75) drivers.push("Low attendance trend");
  if (student.discussionPosts < 2) drivers.push("Low course engagement");

  if (drivers.length === 0) drivers.push("Steady submission behavior with minor risk signals");

  return {
    studentEmail: student.email,
    riskScore,
    drivers,
    riskLevel: toRiskLevel(riskScore),
    recommendedAction: recommendationFromDrivers(riskScore, drivers)
  };
}

async function runPythonModel(students: StudentRecord[]): Promise<ModelOutput | null> {
  if (students.length === 0) return { predictions: [] };

  const scriptPath = path.join(process.cwd(), "python", "prediction_model.py");

  return new Promise((resolve) => {
    const child = spawn("python3", [scriptPath], {
      stdio: ["pipe", "pipe", "pipe"]
    });

    const inputPayload = JSON.stringify({ students });
    let output = "";

    const timeout = setTimeout(() => {
      child.kill();
      resolve(null);
    }, 7000);

    child.stdout.on("data", (chunk) => {
      output += chunk.toString();
    });

    child.on("error", () => {
      clearTimeout(timeout);
      resolve(null);
    });

    child.on("close", () => {
      clearTimeout(timeout);
      if (!output.trim()) {
        resolve(null);
        return;
      }

      try {
        const parsed = pythonResultSchema.parse(JSON.parse(output));
        resolve(parsed);
      } catch {
        resolve(null);
      }
    });

    child.stdin.write(inputPayload);
    child.stdin.end();
  });
}

export async function buildPredictions(
  students: StudentRecord[]
): Promise<Omit<Prediction, "id" | "createdAt">[]> {
  const pythonResult = await runPythonModel(students);

  if (pythonResult) {
    return pythonResult.predictions
      .map((item) => {
        const score = Math.round(clampNumber(item.riskScore, 0, 100));
        return {
          studentEmail: item.studentEmail,
          riskScore: score,
          riskLevel: toRiskLevel(score),
          drivers: item.drivers,
          recommendedAction: recommendationFromDrivers(score, item.drivers)
        };
      })
      .sort((a, b) => b.riskScore - a.riskScore);
  }

  return students.map(heuristicPrediction).sort((a, b) => b.riskScore - a.riskScore);
}
