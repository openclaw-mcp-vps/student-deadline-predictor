import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import type {
  Intervention,
  Prediction,
  PurchaseRecord,
  StudentInput,
  StudentRecord
} from "@/lib/types";

type LocalStore = {
  students: StudentRecord[];
  predictions: Prediction[];
  purchases: PurchaseRecord[];
  interventions: Intervention[];
};

const storePath = path.join(process.cwd(), "data", "store.json");

let pool: Pool | null = null;
let tablesReady = false;

function nowIso() {
  return new Date().toISOString();
}

function getPool() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) {
    const useSsl = process.env.DATABASE_URL.includes("sslmode=require");
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: useSsl ? { rejectUnauthorized: false } : undefined
    });
  }
  return pool;
}

async function ensureTables() {
  const db = getPool();
  if (!db || tablesReady) return;

  await db.query(`
    CREATE TABLE IF NOT EXISTS students (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      course TEXT NOT NULL,
      assignments_assigned INTEGER NOT NULL,
      assignments_submitted INTEGER NOT NULL,
      late_submissions INTEGER NOT NULL,
      last_active_days INTEGER NOT NULL,
      avg_submission_delay_hours DOUBLE PRECISION NOT NULL,
      discussion_posts INTEGER NOT NULL,
      attendance_rate DOUBLE PRECISION NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS predictions (
      id TEXT PRIMARY KEY,
      student_email TEXT NOT NULL,
      risk_score DOUBLE PRECISION NOT NULL,
      risk_level TEXT NOT NULL,
      drivers JSONB NOT NULL,
      recommended_action TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS purchases (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      stripe_session_id TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS interventions (
      id TEXT PRIMARY KEY,
      student_email TEXT NOT NULL,
      action TEXT NOT NULL,
      channel TEXT NOT NULL,
      owner TEXT NOT NULL,
      due_date TIMESTAMPTZ NOT NULL,
      notes TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  tablesReady = true;
}

async function ensureLocalStore(): Promise<LocalStore> {
  await fs.mkdir(path.dirname(storePath), { recursive: true });
  try {
    const raw = await fs.readFile(storePath, "utf8");
    return JSON.parse(raw) as LocalStore;
  } catch {
    const initial: LocalStore = {
      students: [],
      predictions: [],
      purchases: [],
      interventions: []
    };
    await fs.writeFile(storePath, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
}

async function writeLocalStore(store: LocalStore) {
  await fs.writeFile(storePath, JSON.stringify(store, null, 2), "utf8");
}

function normalizeStudent(input: StudentInput, existing?: StudentRecord): StudentRecord {
  const timestamp = nowIso();
  return {
    id: existing?.id ?? randomUUID(),
    fullName: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    course: input.course.trim(),
    assignmentsAssigned: Number(input.assignmentsAssigned),
    assignmentsSubmitted: Number(input.assignmentsSubmitted),
    lateSubmissions: Number(input.lateSubmissions),
    lastActiveDays: Number(input.lastActiveDays),
    avgSubmissionDelayHours: Number(input.avgSubmissionDelayHours),
    discussionPosts: Number(input.discussionPosts),
    attendanceRate: Number(input.attendanceRate),
    createdAt: existing?.createdAt ?? timestamp,
    updatedAt: timestamp
  };
}

export async function getStudents(): Promise<StudentRecord[]> {
  const db = getPool();
  if (db) {
    await ensureTables();
    const result = await db.query(`
      SELECT *
      FROM students
      ORDER BY full_name ASC;
    `);
    return result.rows.map((row) => ({
      id: row.id,
      fullName: row.full_name,
      email: row.email,
      course: row.course,
      assignmentsAssigned: row.assignments_assigned,
      assignmentsSubmitted: row.assignments_submitted,
      lateSubmissions: row.late_submissions,
      lastActiveDays: row.last_active_days,
      avgSubmissionDelayHours: row.avg_submission_delay_hours,
      discussionPosts: row.discussion_posts,
      attendanceRate: row.attendance_rate,
      createdAt: row.created_at.toISOString(),
      updatedAt: row.updated_at.toISOString()
    }));
  }

  const store = await ensureLocalStore();
  return store.students.sort((a, b) => a.fullName.localeCompare(b.fullName));
}

export async function upsertStudents(students: StudentInput[]): Promise<StudentRecord[]> {
  const normalized = students.map((student) => normalizeStudent(student));
  const db = getPool();

  if (db) {
    await ensureTables();
    for (const student of normalized) {
      await db.query(
        `
          INSERT INTO students (
            id,
            full_name,
            email,
            course,
            assignments_assigned,
            assignments_submitted,
            late_submissions,
            last_active_days,
            avg_submission_delay_hours,
            discussion_posts,
            attendance_rate,
            created_at,
            updated_at
          ) VALUES (
            $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13
          )
          ON CONFLICT (email)
          DO UPDATE SET
            full_name = EXCLUDED.full_name,
            course = EXCLUDED.course,
            assignments_assigned = EXCLUDED.assignments_assigned,
            assignments_submitted = EXCLUDED.assignments_submitted,
            late_submissions = EXCLUDED.late_submissions,
            last_active_days = EXCLUDED.last_active_days,
            avg_submission_delay_hours = EXCLUDED.avg_submission_delay_hours,
            discussion_posts = EXCLUDED.discussion_posts,
            attendance_rate = EXCLUDED.attendance_rate,
            updated_at = EXCLUDED.updated_at;
        `,
        [
          student.id,
          student.fullName,
          student.email,
          student.course,
          student.assignmentsAssigned,
          student.assignmentsSubmitted,
          student.lateSubmissions,
          student.lastActiveDays,
          student.avgSubmissionDelayHours,
          student.discussionPosts,
          student.attendanceRate,
          student.createdAt,
          student.updatedAt
        ]
      );
    }
    return getStudents();
  }

  const store = await ensureLocalStore();
  for (const student of normalized) {
    const idx = store.students.findIndex((item) => item.email === student.email);
    if (idx === -1) {
      store.students.push(student);
      continue;
    }
    store.students[idx] = normalizeStudent(student, store.students[idx]);
  }
  await writeLocalStore(store);
  return store.students.sort((a, b) => a.fullName.localeCompare(b.fullName));
}

export async function savePredictions(
  predictions: Omit<Prediction, "id" | "createdAt">[]
): Promise<Prediction[]> {
  const toSave: Prediction[] = predictions.map((prediction) => ({
    ...prediction,
    id: randomUUID(),
    createdAt: nowIso()
  }));
  const db = getPool();

  if (db) {
    await ensureTables();
    for (const prediction of toSave) {
      await db.query(
        `
          INSERT INTO predictions (
            id,
            student_email,
            risk_score,
            risk_level,
            drivers,
            recommended_action,
            created_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7);
        `,
        [
          prediction.id,
          prediction.studentEmail,
          prediction.riskScore,
          prediction.riskLevel,
          JSON.stringify(prediction.drivers),
          prediction.recommendedAction,
          prediction.createdAt
        ]
      );
    }
    return getLatestPredictions();
  }

  const store = await ensureLocalStore();
  store.predictions.push(...toSave);
  await writeLocalStore(store);
  return getLatestPredictions();
}

export async function getLatestPredictions(): Promise<Prediction[]> {
  const db = getPool();

  if (db) {
    await ensureTables();
    const result = await db.query(`
      SELECT DISTINCT ON (student_email)
        id,
        student_email,
        risk_score,
        risk_level,
        drivers,
        recommended_action,
        created_at
      FROM predictions
      ORDER BY student_email, created_at DESC;
    `);

    return result.rows
      .map((row) => ({
        id: row.id,
        studentEmail: row.student_email,
        riskScore: row.risk_score,
        riskLevel: row.risk_level,
        drivers: Array.isArray(row.drivers) ? row.drivers : [],
        recommendedAction: row.recommended_action,
        createdAt: row.created_at.toISOString()
      }))
      .sort((a, b) => b.riskScore - a.riskScore);
  }

  const store = await ensureLocalStore();
  const latestByStudent = new Map<string, Prediction>();
  for (const prediction of store.predictions) {
    const current = latestByStudent.get(prediction.studentEmail);
    if (!current || current.createdAt < prediction.createdAt) {
      latestByStudent.set(prediction.studentEmail, prediction);
    }
  }

  return [...latestByStudent.values()].sort((a, b) => b.riskScore - a.riskScore);
}

export async function createIntervention(
  intervention: Omit<Intervention, "id" | "createdAt" | "status"> & {
    status?: Intervention["status"];
  }
): Promise<Intervention> {
  const entry: Intervention = {
    id: randomUUID(),
    createdAt: nowIso(),
    status: intervention.status ?? "planned",
    ...intervention
  };
  const db = getPool();

  if (db) {
    await ensureTables();
    await db.query(
      `
        INSERT INTO interventions (
          id,
          student_email,
          action,
          channel,
          owner,
          due_date,
          notes,
          status,
          created_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9);
      `,
      [
        entry.id,
        entry.studentEmail,
        entry.action,
        entry.channel,
        entry.owner,
        entry.dueDate,
        entry.notes,
        entry.status,
        entry.createdAt
      ]
    );
    return entry;
  }

  const store = await ensureLocalStore();
  store.interventions.push(entry);
  await writeLocalStore(store);
  return entry;
}

export async function listInterventions(): Promise<Intervention[]> {
  const db = getPool();

  if (db) {
    await ensureTables();
    const result = await db.query(`
      SELECT *
      FROM interventions
      ORDER BY due_date ASC;
    `);
    return result.rows.map((row) => ({
      id: row.id,
      studentEmail: row.student_email,
      action: row.action,
      channel: row.channel,
      owner: row.owner,
      dueDate: row.due_date.toISOString(),
      notes: row.notes,
      status: row.status,
      createdAt: row.created_at.toISOString()
    }));
  }

  const store = await ensureLocalStore();
  return store.interventions.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export async function recordPurchase(email: string, stripeSessionId: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const db = getPool();
  const timestamp = nowIso();

  if (db) {
    await ensureTables();
    await db.query(
      `
        INSERT INTO purchases (id, email, stripe_session_id, status, created_at, updated_at)
        VALUES ($1,$2,$3,$4,$5,$6)
        ON CONFLICT (email)
        DO UPDATE SET
          stripe_session_id = EXCLUDED.stripe_session_id,
          status = EXCLUDED.status,
          updated_at = EXCLUDED.updated_at;
      `,
      [randomUUID(), normalizedEmail, stripeSessionId, "active", timestamp, timestamp]
    );
    return;
  }

  const store = await ensureLocalStore();
  const existing = store.purchases.find((purchase) => purchase.email === normalizedEmail);
  if (existing) {
    existing.stripeSessionId = stripeSessionId;
    existing.status = "active";
    existing.updatedAt = timestamp;
  } else {
    store.purchases.push({
      id: randomUUID(),
      email: normalizedEmail,
      stripeSessionId,
      status: "active",
      createdAt: timestamp,
      updatedAt: timestamp
    });
  }
  await writeLocalStore(store);
}

export async function hasActivePurchase(email: string): Promise<boolean> {
  const normalizedEmail = email.trim().toLowerCase();
  const db = getPool();

  if (db) {
    await ensureTables();
    const result = await db.query(
      `
        SELECT status
        FROM purchases
        WHERE email = $1
        LIMIT 1;
      `,
      [normalizedEmail]
    );
    return result.rows[0]?.status === "active";
  }

  const store = await ensureLocalStore();
  return store.purchases.some((purchase) => purchase.email === normalizedEmail && purchase.status === "active");
}
