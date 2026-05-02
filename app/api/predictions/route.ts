import { NextResponse } from "next/server";
import { buildPredictions } from "@/lib/ml-models";
import { getLatestPredictions, getStudents, savePredictions } from "@/lib/database";
import { requestHasDashboardAccess } from "@/lib/access";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!requestHasDashboardAccess(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const predictions = await getLatestPredictions();
    return NextResponse.json({ predictions });
  } catch (error) {
    return NextResponse.json({ error: "Failed to load predictions", details: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!requestHasDashboardAccess(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const students = await getStudents();
    if (students.length === 0) {
      return NextResponse.json({ error: "No students available for prediction." }, { status: 400 });
    }

    const calculated = await buildPredictions(students);
    const predictions = await savePredictions(calculated);

    return NextResponse.json({ predictions });
  } catch (error) {
    return NextResponse.json({ error: "Failed to generate predictions", details: String(error) }, { status: 500 });
  }
}
