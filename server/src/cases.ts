import { prisma } from "./db";

export const OUTCOMES = ["IMPROVED", "NOT_IMPROVED", "WORSE", "RESOLVED"] as const;
export type Outcome = (typeof OUTCOMES)[number];

const STATUS_FOR: Record<Outcome, string> = { IMPROVED: "IMPROVING", NOT_IMPROVED: "UNRESOLVED", WORSE: "UNRESOLVED", RESOLVED: "RESOLVED" };
const DAY = 86400000;

// Decides whether a progress update must reach a human. Deterministic on purpose:
// a worsening crop, or two bad reports in a row, is escalated without relying on the model.
export function shouldEscalate(outcome: Outcome, previous: string | undefined): string | null {
  if (outcome === "WORSE") return "The farmer reports the crop is getting worse after following the plan.";
  if (outcome === "NOT_IMPROVED" && (previous === "NOT_IMPROVED" || previous === "WORSE"))
    return "The problem has not improved after two follow-up checks.";
  return null;
}

type UpdateInput = { outcome: Outcome; actionTaken?: string; note?: string; imageFile?: string; reminderId?: string };

// Records a farmer update on a case, updates its status, closes the reminder, schedules the next
// check, and escalates when needed. All steps are real database writes.
export async function applyCaseUpdate(caseId: string, input: UpdateInput) {
  const previous = await prisma.caseUpdate.findFirst({ where: { caseId }, orderBy: { createdAt: "desc" } });
  const update = await prisma.caseUpdate.create({
    data: { caseId, outcome: input.outcome, actionTaken: input.actionTaken, note: input.note, imageFile: input.imageFile },
  });

  if (input.reminderId) {
    await prisma.followUpReminder.updateMany({
      where: { id: input.reminderId, caseId },
      data: { done: true, outcome: input.outcome, farmerNote: input.note },
    });
  }

  let status = STATUS_FOR[input.outcome];
  const reason = shouldEscalate(input.outcome, previous?.outcome);
  let escalated = false;
  if (reason) {
    await prisma.expertEscalation.upsert({ where: { caseId }, update: { reason }, create: { caseId, reason } });
    status = "ESCALATED";
    escalated = true;
  }

  // Keep exactly one open reminder while the case is still being watched.
  let nextReminder: Date | null = null;
  if (input.outcome !== "RESOLVED") {
    const open = await prisma.followUpReminder.count({ where: { caseId, done: false } });
    if (!open) {
      const days = input.outcome === "IMPROVED" ? 7 : 4;
      nextReminder = new Date(Date.now() + days * DAY);
      await prisma.followUpReminder.create({
        data: { caseId, dueAt: nextReminder, reason: input.outcome === "IMPROVED" ? "Check that the improvement is continuing and send a new photo." : "Check the crop again and send a new photo. An expert may contact you." },
      });
    }
  } else {
    // A resolved case no longer needs open reminders.
    await prisma.followUpReminder.updateMany({ where: { caseId, done: false }, data: { done: true, outcome: "RESOLVED" } });
  }

  await prisma.farmCase.update({
    where: { id: caseId },
    data: { status, followUpStatus: input.outcome === "RESOLVED" ? "COMPLETED" : input.outcome === "IMPROVED" ? "IMPROVED" : input.outcome === "NOT_IMPROVED" || input.outcome === "WORSE" ? "NOT_IMPROVED" : "SCHEDULED" },
  });
  return { update, status, escalated, nextReminder };
}
