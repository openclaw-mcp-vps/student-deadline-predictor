import { Readable } from "node:stream";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getStudents, upsertStudents } from "@/lib/database";
import { requestHasDashboardAccess } from "@/lib/access";
import type { StudentInput } from "@/lib/types";

const csvParser = require("csv-parser") as (options?: object) => NodeJS.ReadWriteStream;

const payloadSchema = z.object({
  csv: z.string().min(10)
});

const rowSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  course: z.string().min(2),
  assignmentsAssigned: z.coerce.number().min(1),
  assignmentsSubmitted: z.coerce.number().min(0),
  lateSubmissions: z.coerce.number().min(0),
  lastActiveDays: z.coerce.number().min(0),
  avgSubmissionDelayHours: z.coerce.number().min(0),
  discussionPosts: z.coerce.number().min(0),
  attendanceRate: z.coerce.number().min(0).max(1)
});

async function parseCsvRows(csvText: string): Promise<Record<string, string>[]> {
  return new Promise((resolve, reject) => {
    const rows: Record<string, string>[] = [];

    Readable.from([csvText])
      .pipe(
        csvParser({
          skipComments: true,
          mapHeaders: ({ header }: { header: string }) => header.trim()
        })
      )
      .on("data", (row: Record<string, string>) => rows.push(row))
      .on("end", () => resolve(rows))
      .on("error", (error: unknown) => reject(error));
  });
}

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!requestHasDashboardAccess(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const students = await getStudents();
    return NextResponse.json({ students });
  } catch (error) {
    return NextResponse.json({ error: "Failed to load students", details: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!requestHasDashboardAccess(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rawBody = await request.json();
    const body = payloadSchema.parse(rawBody);
    const rows = await parseCsvRows(body.csv);

    if (rows.length === 0) {
      return NextResponse.json({ error: "CSV is empty or invalid." }, { status: 400 });
    }

    const studentsToUpsert: StudentInput[] = rows.map((row) =>
      rowSchema.parse({
        fullName: row.fullName,
        email: row.email,
        course: row.course,
        assignmentsAssigned: row.assignmentsAssigned,
        assignmentsSubmitted: row.assignmentsSubmitted,
        lateSubmissions: row.lateSubmissions,
        lastActiveDays: row.lastActiveDays,
        avgSubmissionDelayHours: row.avgSubmissionDelayHours,
        discussionPosts: row.discussionPosts,
        attendanceRate: row.attendanceRate
      })
    );

    const students = await upsertStudents(studentsToUpsert);
    return NextResponse.json({ imported: studentsToUpsert.length, students });
  } catch (error) {
    return NextResponse.json({ error: "Failed to import CSV", details: String(error) }, { status: 400 });
  }
}
