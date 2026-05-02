import { NextResponse } from "next/server";
import { z } from "zod";
import { createIntervention, listInterventions } from "@/lib/database";
import { requestHasDashboardAccess } from "@/lib/access";

const createSchema = z.object({
  studentEmail: z.string().email(),
  action: z.string().min(10),
  channel: z.enum(["email", "sms", "lms-message", "office-hours"]),
  owner: z.string().min(2),
  dueDate: z.string().datetime({ offset: true }).or(z.string().min(1)),
  notes: z.string().min(10)
});

export async function GET(request: Request) {
  if (!requestHasDashboardAccess(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const interventions = await listInterventions();
    return NextResponse.json({ interventions });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch interventions", details: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!requestHasDashboardAccess(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = createSchema.parse(await request.json());
    const dueDate = new Date(body.dueDate).toISOString();

    const intervention = await createIntervention({
      studentEmail: body.studentEmail.trim().toLowerCase(),
      action: body.action,
      channel: body.channel,
      owner: body.owner,
      dueDate,
      notes: body.notes
    });

    return NextResponse.json({ intervention }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create intervention", details: String(error) }, { status: 400 });
  }
}
