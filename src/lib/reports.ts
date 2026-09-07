import type { Appointment, AppState } from "../types";
import { brazilYearMonth } from "./dates";

export function appointmentPriceCents(state: AppState, appointment: Appointment): number {
  return state.services.find((service) => service.id === appointment.serviceId)?.priceCents ?? 0;
}

export function monthRevenueCents(state: AppState, month: Date): number {
  const { year, monthIndex } = brazilYearMonth(month);
  return state.appointments.reduce((sum, item) => {
    if (item.status !== "concluido") return sum;
    const parts = brazilYearMonth(item.start);
    if (parts.year !== year || parts.monthIndex !== monthIndex) return sum;
    return sum + appointmentPriceCents(state, item);
  }, 0);
}

export function countByStatus(state: AppState, month: Date) {
  const { year, monthIndex } = brazilYearMonth(month);
  const counts = {
    agendado: 0,
    confirmado: 0,
    concluido: 0,
    cancelado: 0,
    faltou: 0,
  };
  for (const item of state.appointments) {
    const parts = brazilYearMonth(item.start);
    if (parts.year !== year || parts.monthIndex !== monthIndex) continue;
    counts[item.status] += 1;
  }
  return counts;
}
