import { parseISO } from "date-fns";
import type { Appointment, AppointmentStatus, AppState } from "../types";

const BLOCKING: AppointmentStatus[] = ["agendado", "confirmado"];

export function isBlockingStatus(status: AppointmentStatus): boolean {
  return BLOCKING.includes(status);
}

export function rangesOverlap(
  startA: Date,
  endA: Date,
  startB: Date,
  endB: Date,
): boolean {
  return startA < endB && startB < endA;
}

export function findConflicts(
  appointments: Appointment[],
  candidate: Pick<Appointment, "id" | "professionalId" | "start" | "end" | "status">,
): Appointment[] {
  if (!isBlockingStatus(candidate.status)) return [];
  const start = parseISO(candidate.start);
  const end = parseISO(candidate.end);
  return appointments.filter((item) => {
    if (item.id === candidate.id) return false;
    if (item.professionalId !== candidate.professionalId) return false;
    if (!isBlockingStatus(item.status)) return false;
    return rangesOverlap(start, end, parseISO(item.start), parseISO(item.end));
  });
}

export function canSchedule(
  state: AppState,
  candidate: Pick<Appointment, "id" | "professionalId" | "start" | "end" | "status">,
): { ok: true } | { ok: false; reason: string } {
  if (parseISO(candidate.end) <= parseISO(candidate.start)) {
    return { ok: false, reason: "O horário final precisa ser depois do início." };
  }
  const conflicts = findConflicts(state.appointments, candidate);
  if (conflicts.length > 0) {
    return {
      ok: false,
      reason: "Esse profissional já tem um horário nesse intervalo.",
    };
  }
  return { ok: true };
}

export function sortByStart(appointments: Appointment[]): Appointment[] {
  return [...appointments].sort(
    (a, b) => parseISO(a.start).getTime() - parseISO(b.start).getTime(),
  );
}
