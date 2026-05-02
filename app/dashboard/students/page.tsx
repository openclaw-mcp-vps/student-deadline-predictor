"use client";

import { useEffect, useMemo, useState } from "react";
import { Upload, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import type { StudentRecord } from "@/lib/types";

const sampleCsv = `fullName,email,course,assignmentsAssigned,assignmentsSubmitted,lateSubmissions,lastActiveDays,avgSubmissionDelayHours,discussionPosts,attendanceRate
Maya Patel,maya.patel@northbridge.edu,Intro to Data Analytics,12,9,4,6,18,2,0.79
Jordan Lee,jordan.lee@northbridge.edu,Intro to Data Analytics,12,11,1,1,3,8,0.95
Amelia Garcia,amelia.garcia@northbridge.edu,Intro to Data Analytics,12,7,5,9,28,1,0.68`;

export default function StudentsPage() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [csvText, setCsvText] = useState(sampleCsv);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadStudents() {
    const response = await fetch("/api/students", { cache: "no-store" });
    const payload = (await response.json()) as { students: StudentRecord[]; error?: string };
    if (!response.ok) {
      setError(payload.error ?? "Could not load students.");
      return;
    }
    setStudents(payload.students);
  }

  useEffect(() => {
    loadStudents();
  }, []);

  async function uploadCsv() {
    setLoading(true);
    setError(null);
    setMessage(null);

    const response = await fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csv: csvText })
    });

    const payload = (await response.json()) as { students?: StudentRecord[]; imported?: number; error?: string };

    setLoading(false);

    if (!response.ok) {
      setError(payload.error ?? "Could not import students.");
      return;
    }

    setStudents(payload.students ?? []);
    setMessage(`Imported ${payload.imported ?? 0} student records and updated the cohort profile.`);
  }

  const riskyStudents = useMemo(
    () => students.filter((student) => student.lastActiveDays >= 5 || student.lateSubmissions >= 3).length,
    [students]
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-emerald-300" />
            Student Data Upload
          </CardTitle>
          <p className="text-sm text-slate-300">
            Paste LMS export data as CSV to update student performance and engagement signals used by the prediction model.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea className="min-h-56 font-mono text-xs" value={csvText} onChange={(event) => setCsvText(event.target.value)} />
          <div className="flex flex-wrap gap-3">
            <Button disabled={loading} onClick={uploadCsv}>
              {loading ? "Importing..." : "Import CSV"}
            </Button>
            <Button variant="ghost" onClick={() => setCsvText(sampleCsv)}>
              Reset Example Dataset
            </Button>
          </div>
          {message && <p className="text-sm text-emerald-300">{message}</p>}
          {error && <p className="text-sm text-rose-300">{error}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-sky-300" />
            Active Cohort ({students.length})
          </CardTitle>
          <p className="text-sm text-slate-300">
            {riskyStudents} students currently show inactivity or lateness indicators that can increase deadline risk.
          </p>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-3 py-2">Student</th>
                  <th className="px-3 py-2">Course</th>
                  <th className="px-3 py-2">Submitted</th>
                  <th className="px-3 py-2">Late</th>
                  <th className="px-3 py-2">Last Active</th>
                  <th className="px-3 py-2">Attendance</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id} className="border-t border-slate-800">
                    <td className="px-3 py-3">
                      <p className="font-medium text-white">{student.fullName}</p>
                      <p className="text-xs text-slate-400">{student.email}</p>
                    </td>
                    <td className="px-3 py-3 text-slate-300">{student.course}</td>
                    <td className="px-3 py-3 text-slate-300">
                      {student.assignmentsSubmitted}/{student.assignmentsAssigned}
                    </td>
                    <td className="px-3 py-3 text-slate-300">{student.lateSubmissions}</td>
                    <td className="px-3 py-3 text-slate-300">{student.lastActiveDays} days</td>
                    <td className="px-3 py-3 text-slate-300">{Math.round(student.attendanceRate * 100)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {students.length === 0 && <p className="py-8 text-center text-slate-400">No student records yet. Import CSV data to start predictions.</p>}
        </CardContent>
      </Card>
    </div>
  );
}
