import { isSameDay, parseISO, startOfDay } from "date-fns";
import type { Appointment, AppState } from "../types";
import { sortByStart } from "./schedule";

export function clientById(state: AppState, id: string) {
  return state.clients.find((item) => item.id === id);
}

export function serviceById(state: AppState, id: string) {
  return state.services.find((item) => item.id === id);
}

export function professionalById(state: AppState, id: string) {
  return state.professionals.find((item) => item.id === id);
}

export function appointmentsOnDay(state: AppState, day: Date): Appointment[] {
  return sortByStart(
    state.appointments.filter((item) => isSameDay(parseISO(item.start), day)),
  );
}

export function upcomingAppointments(state: AppState, limit = 6): Appointment[] {
  const start = startOfDay(new Date());
  return sortByStart(
    state.appointments.filter((item) => {
      if (item.status === "cancelado") return false;
      return parseISO(item.start) >= start;
    }),
  ).slice(0, limit);
}

export function clientAppointments(state: AppState, clientId: string): Appointment[] {
  return sortByStart(state.appointments.filter((item) => item.clientId === clientId)).reverse();
}

export function searchClients(state: AppState, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return [...state.clients].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  return state.clients
    .filter((client) => {
      return (
        client.name.toLowerCase().includes(needle) ||
        client.phone.includes(needle) ||
        client.email.toLowerCase().includes(needle)
      );
    })
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}
