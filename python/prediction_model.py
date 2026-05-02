#!/usr/bin/env python3
"""Predict deadline-miss risk from student behavioral signals."""

from __future__ import annotations

import json
import sys
from dataclasses import dataclass
from typing import Any


@dataclass
class Student:
    email: str
    assignments_assigned: float
    assignments_submitted: float
    late_submissions: float
    last_active_days: float
    avg_submission_delay_hours: float
    discussion_posts: float
    attendance_rate: float


def parse_students(payload: dict[str, Any]) -> list[Student]:
    students = payload.get("students", [])
    parsed: list[Student] = []
    for row in students:
        parsed.append(
            Student(
                email=str(row.get("email", "")).strip().lower(),
                assignments_assigned=float(row.get("assignmentsAssigned", 0)),
                assignments_submitted=float(row.get("assignmentsSubmitted", 0)),
                late_submissions=float(row.get("lateSubmissions", 0)),
                last_active_days=float(row.get("lastActiveDays", 0)),
                avg_submission_delay_hours=float(row.get("avgSubmissionDelayHours", 0)),
                discussion_posts=float(row.get("discussionPosts", 0)),
                attendance_rate=float(row.get("attendanceRate", 0)),
            )
        )
    return parsed


def features(student: Student) -> list[float]:
    assigned = max(student.assignments_assigned, 1.0)
    submitted = max(student.assignments_submitted, 0.0)
    missing_rate = max(assigned - submitted, 0.0) / assigned
    late_rate = student.late_submissions / max(submitted, 1.0)
    inactivity = min(max(student.last_active_days / 14.0, 0.0), 1.0)
    delay_factor = min(max(student.avg_submission_delay_hours / 72.0, 0.0), 1.0)
    discussion_deficit = min(max(1.0 - student.discussion_posts / 8.0, 0.0), 1.0)
    attendance_deficit = min(max(1.0 - student.attendance_rate, 0.0), 1.0)
    return [
        missing_rate,
        late_rate,
        inactivity,
        delay_factor,
        discussion_deficit,
        attendance_deficit,
    ]


def synthetic_training_data() -> tuple[list[list[float]], list[int]]:
    # Deterministic synthetic set approximating known deadline-risk patterns.
    samples = [
        [0.00, 0.05, 0.05, 0.05, 0.10, 0.05],
        [0.10, 0.10, 0.05, 0.10, 0.20, 0.10],
        [0.20, 0.15, 0.10, 0.15, 0.30, 0.20],
        [0.25, 0.25, 0.20, 0.20, 0.40, 0.30],
        [0.30, 0.35, 0.40, 0.35, 0.55, 0.40],
        [0.40, 0.45, 0.50, 0.45, 0.65, 0.45],
        [0.50, 0.55, 0.65, 0.55, 0.75, 0.55],
        [0.60, 0.60, 0.75, 0.65, 0.85, 0.65],
        [0.70, 0.70, 0.85, 0.75, 0.90, 0.75],
        [0.80, 0.80, 0.95, 0.85, 0.95, 0.85],
    ]
    labels = [0, 0, 0, 0, 1, 1, 1, 1, 1, 1]
    return samples, labels


def driver_messages(student: Student) -> list[str]:
    drivers: list[str] = []
    assigned = max(student.assignments_assigned, 1.0)
    submitted = max(student.assignments_submitted, 0.0)

    if (assigned - submitted) / assigned >= 0.25:
        drivers.append("Multiple missing assignments")
    if student.late_submissions / max(submitted, 1.0) >= 0.35:
        drivers.append("High late-submission rate")
    if student.last_active_days >= 7:
        drivers.append("No platform activity in the last week")
    if student.avg_submission_delay_hours >= 24:
        drivers.append("Consistent submission delays")
    if student.attendance_rate < 0.75:
        drivers.append("Low attendance trend")
    if student.discussion_posts < 2:
        drivers.append("Low course engagement")
    if not drivers:
        drivers.append("Steady submission behavior with minor risk signals")
    return drivers


def predict_with_sklearn(students: list[Student]) -> list[dict[str, Any]]:
    from sklearn.linear_model import LogisticRegression
    from sklearn.pipeline import Pipeline
    from sklearn.preprocessing import StandardScaler

    train_x, train_y = synthetic_training_data()
    model = Pipeline(
        steps=[
            ("scaler", StandardScaler()),
            ("clf", LogisticRegression(max_iter=500)),
        ]
    )
    model.fit(train_x, train_y)

    predictions: list[dict[str, Any]] = []
    for student in students:
        proba = float(model.predict_proba([features(student)])[0][1])
        predictions.append(
            {
                "studentEmail": student.email,
                "riskScore": round(max(0.0, min(1.0, proba)) * 100, 2),
                "drivers": driver_messages(student),
            }
        )
    return predictions


def predict_fallback(students: list[Student]) -> list[dict[str, Any]]:
    predictions: list[dict[str, Any]] = []
    for student in students:
        f = features(student)
        weighted = (
            f[0] * 0.30
            + f[1] * 0.25
            + f[2] * 0.15
            + f[3] * 0.10
            + f[4] * 0.10
            + f[5] * 0.10
        )
        score = max(0.0, min(1.0, weighted)) * 100
        predictions.append(
            {
                "studentEmail": student.email,
                "riskScore": round(score, 2),
                "drivers": driver_messages(student),
            }
        )
    return predictions


def main() -> None:
    raw = sys.stdin.read().strip()
    if not raw:
        print(json.dumps({"predictions": []}))
        return

    payload = json.loads(raw)
    students = parse_students(payload)

    try:
        predictions = predict_with_sklearn(students)
    except Exception:
        predictions = predict_fallback(students)

    print(json.dumps({"predictions": predictions}))


if __name__ == "__main__":
    main()
