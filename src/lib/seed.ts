import type { AppState } from "../types";
import { addCalendarDays, calendarDayKey, joinDateAndTime } from "./dates";
import { createId } from "./id";

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function at(dayOffset: number, hours: number, minutes: number): string {
  const key = addCalendarDays(calendarDayKey(new Date()), dayOffset);
  const date = joinDateAndTime(key, `${pad(hours)}:${pad(minutes)}`);
  if (!date) throw new Error("data de demonstração inválida");
  return date.toISOString();
}

function endFrom(startIso: string, durationMinutes: number): string {
  return new Date(new Date(startIso).getTime() + durationMinutes * 60_000).toISOString();
}

export function emptyState(): AppState {
  return {
    company: {
      name: "Minha empresa",
      phone: "",
      address: "",
      openTime: "08:00",
      closeTime: "18:00",
      workDays: [1, 2, 3, 4, 5, 6],
      slotMinutes: 30,
    },
    professionals: [
      { id: "pro_diego", name: "Diego", color: "#2f4f45", active: true },
    ],
    services: [],
    clients: [],
    appointments: [],
  };
}

export function demoState(): AppState {
  const now = new Date().toISOString();
  const corte = { id: "svc_corte", name: "Corte", durationMinutes: 45, priceCents: 6500, active: true };
  const barba = { id: "svc_barba", name: "Barba", durationMinutes: 30, priceCents: 4500, active: true };
  const combo = { id: "svc_combo", name: "Corte + barba", durationMinutes: 70, priceCents: 9500, active: true };
  const hidrata = {
    id: "svc_hidrata",
    name: "Hidratação",
    durationMinutes: 40,
    priceCents: 8000,
    active: true,
  };

  const ana = {
    id: "cli_ana",
    name: "Ana Souza",
    phone: "11987654321",
    email: "ana.souza@email.com",
    notes: "Prefere horários pela manhã.",
    createdAt: now,
  };
  const carlos = {
    id: "cli_carlos",
    name: "Carlos Mendes",
    phone: "21988776655",
    email: "",
    notes: "Cliente desde 2024.",
    createdAt: now,
  };
  const lucia = {
    id: "cli_lucia",
    name: "Lúcia Ferreira",
    phone: "31991234567",
    email: "lucia@email.com",
    notes: "",
    createdAt: now,
  };
  const rafael = {
    id: "cli_rafa",
    name: "Rafael Lima",
    phone: "11976543210",
    email: "",
    notes: "Confirmar no WhatsApp na véspera.",
    createdAt: now,
  };

  const diego = { id: "pro_diego", name: "Diego", color: "#2f4f45", active: true };
  const marina = { id: "pro_marina", name: "Marina", color: "#c45c26", active: true };

  const todayMorning = at(0, 9, 0);
  const todayNoon = at(0, 11, 0);
  const todayAfternoon = at(0, 15, 30);
  const tomorrow = at(1, 10, 0);
  const yesterday = at(-1, 16, 0);

  return {
    company: {
      name: "Agenda Buddy",
      phone: "11999990000",
      address: "Rua das Palmeiras, 120 — São Paulo",
      openTime: "09:00",
      closeTime: "19:00",
      workDays: [1, 2, 3, 4, 5, 6],
      slotMinutes: 30,
    },
    professionals: [diego, marina],
    services: [corte, barba, combo, hidrata],
    clients: [ana, carlos, lucia, rafael],
    appointments: [
      {
        id: createId("apt"),
        clientId: ana.id,
        serviceId: hidrata.id,
        professionalId: marina.id,
        start: todayMorning,
        end: endFrom(todayMorning, hidrata.durationMinutes),
        status: "confirmado",
        notes: "",
        createdAt: now,
      },
      {
        id: createId("apt"),
        clientId: carlos.id,
        serviceId: combo.id,
        professionalId: diego.id,
        start: todayNoon,
        end: endFrom(todayNoon, combo.durationMinutes),
        status: "agendado",
        notes: "Primeira visita.",
        createdAt: now,
      },
      {
        id: createId("apt"),
        clientId: rafael.id,
        serviceId: corte.id,
        professionalId: diego.id,
        start: todayAfternoon,
        end: endFrom(todayAfternoon, corte.durationMinutes),
        status: "agendado",
        notes: "",
        createdAt: now,
      },
      {
        id: createId("apt"),
        clientId: lucia.id,
        serviceId: barba.id,
        professionalId: marina.id,
        start: tomorrow,
        end: endFrom(tomorrow, barba.durationMinutes),
        status: "agendado",
        notes: "",
        createdAt: now,
      },
      {
        id: createId("apt"),
        clientId: carlos.id,
        serviceId: corte.id,
        professionalId: diego.id,
        start: yesterday,
        end: endFrom(yesterday, corte.durationMinutes),
        status: "concluido",
        notes: "",
        createdAt: now,
      },
    ],
  };
}
