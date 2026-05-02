"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Intervention } from "@/lib/types";

const interventionSchema = z.object({
  studentEmail: z.string().email(),
  action: z.string().min(12, "Describe the intervention action in more detail."),
  channel: z.enum(["email", "sms", "lms-message", "office-hours"]),
  owner: z.string().min(2, "Owner is required."),
  dueDate: z.string().min(1, "Due date is required."),
  notes: z.string().min(10, "Add context so staff can execute this intervention.")
});

type InterventionForm = z.infer<typeof interventionSchema>;

type InterventionModalProps = {
  studentEmail: string;
  studentName: string;
  onCreated: (intervention: Intervention) => Promise<void>;
};

export function InterventionModal({ studentEmail, studentName, onCreated }: InterventionModalProps) {
  const [open, setOpen] = useState(false);
  const form = useForm<InterventionForm>({
    resolver: zodResolver(interventionSchema),
    defaultValues: {
      studentEmail,
      action: `Personalized outreach to ${studentName} with a 7-day catch-up plan and milestone reminders.`,
      channel: "email",
      owner: "Student Success Coach",
      dueDate: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().slice(0, 16),
      notes: "Review risk drivers, provide an adjusted study cadence, and schedule a follow-up check-in."
    }
  });

  const submit = form.handleSubmit(async (values) => {
    const response = await fetch("/api/interventions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });

    if (!response.ok) {
      const payload = (await response.json()) as { error?: string };
      form.setError("root", { message: payload.error ?? "Could not save intervention." });
      return;
    }

    const payload = (await response.json()) as { intervention: Intervention };
    await onCreated(payload.intervention);
    form.reset(values);
    setOpen(false);
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary">Plan Intervention</Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Intervention Workflow</DialogTitle>
          <DialogDescription>
            Assign a concrete recovery action for {studentName} with owner, channel, and due date.
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-3" onSubmit={submit}>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Student Email</label>
            <Input {...form.register("studentEmail")} />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Intervention Action</label>
            <Textarea {...form.register("action")} />
            {form.formState.errors.action && (
              <p className="mt-1 text-xs text-rose-300">{form.formState.errors.action.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Channel</label>
              <select
                className="h-10 w-full rounded-md border border-slate-700 bg-slate-950 px-3 text-sm text-slate-100"
                {...form.register("channel")}
              >
                <option value="email">Email</option>
                <option value="sms">SMS</option>
                <option value="lms-message">LMS Message</option>
                <option value="office-hours">Office Hours Invite</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Owner</label>
              <Input {...form.register("owner")} />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Due Date</label>
            <Input type="datetime-local" {...form.register("dueDate")} />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Execution Notes</label>
            <Textarea {...form.register("notes")} />
          </div>

          {form.formState.errors.root && <p className="text-sm text-rose-300">{form.formState.errors.root.message}</p>}

          <Button disabled={form.formState.isSubmitting} type="submit" className="w-full">
            {form.formState.isSubmitting ? "Saving..." : "Create Intervention"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
