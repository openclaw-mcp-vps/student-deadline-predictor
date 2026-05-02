export type StudentRecord = {
  id: string;
  fullName: string;
  email: string;
  course: string;
  assignmentsAssigned: number;
  assignmentsSubmitted: number;
  lateSubmissions: number;
  lastActiveDays: number;
  avgSubmissionDelayHours: number;
  discussionPosts: number;
  attendanceRate: number;
  createdAt: string;
  updatedAt: string;
};

export type Prediction = {
  id: string;
  studentEmail: string;
  riskScore: number;
  riskLevel: "low" | "medium" | "high";
  drivers: string[];
  recommendedAction: string;
  createdAt: string;
};

export type Intervention = {
  id: string;
  studentEmail: string;
  action: string;
  channel: "email" | "sms" | "lms-message" | "office-hours";
  owner: string;
  dueDate: string;
  notes: string;
  status: "planned" | "in-progress" | "completed";
  createdAt: string;
};

export type PurchaseRecord = {
  id: string;
  email: string;
  stripeSessionId: string;
  status: "active" | "canceled";
  createdAt: string;
  updatedAt: string;
};

export type StudentInput = Omit<StudentRecord, "id" | "createdAt" | "updatedAt">;
