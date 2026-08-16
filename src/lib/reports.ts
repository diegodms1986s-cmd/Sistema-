import { parseISO } from "date-fns";
import type { Appointment, AppState } from "../types";

export function appointmentPriceCents(state: AppState, appointment: Appointment): number {
  return state.services.find((service) => service.id === appointment.serviceId)?.priceCents ?? 0;
}

export function monthRevenueCents(state: AppState, month: Date): number {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  return state.appointments.reduce((sum, item) => {
    if (item.status !== "concluido") return sum;
    const date = parseISO(item.start);
    if (date.getFullYear() !== year || date.getMonth() !== monthIndex) return sum;
    return sum + appointmentPriceCents(state, item);
  }, 0);
}

export function countByStatus(state: AppState, month: Date) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const counts = {
    agendado: 0,
    confirmado: 0,
    concluido: 0,
    cancelado: 0,
    faltou: 0,
  };
  for (const item of state.appointments) {
    const date = parseISO(item.start);
    if (date.getFullYear() !== year || date.getMonth() !== monthIndex) continue;
    counts[item.status] += 1;
  }
  return counts;
}
