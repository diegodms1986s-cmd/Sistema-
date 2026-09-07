import { describe, expect, it } from "vitest";
import {
  appointmentDayKey,
  calendarDayKey,
  formatDateShort,
  joinDateAndTime,
  shiftUtcMidnightToBrazil,
  toDateInputValue,
} from "./dates";
import { appointmentsOnDay } from "./selectors";
import { emptyState } from "./seed";
import type { AppState, Appointment } from "../types";

function withApt(start: string): AppState {
  const appointment: Appointment = {
    id: "apt_1",
    clientId: "cli_1",
    serviceId: "svc_1",
    professionalId: "pro_diego",
    start,
    end: "2026-09-07T04:00:00.000Z",
    status: "agendado",
    notes: "",
    createdAt: "2026-09-07T03:00:00.000Z",
  };
  return { ...emptyState(), appointments: [appointment] };
}

describe("dia civil em Brasília", () => {
  it("meia-noite UTC do dia 07/09 é 06/09 21h em Brasília", () => {
    const utcMidnight = new Date("2026-09-07T00:00:00.000Z");
    expect(calendarDayKey(utcMidnight)).toBe("2026-09-06");
    expect(formatDateShort(utcMidnight)).toBe("06/09");
  });

  it("ficha salva como 07/09 00:00Z entra no dia 07/09 após corrigir o fuso", () => {
    expect(shiftUtcMidnightToBrazil("2026-09-07T00:00:00.000Z")).toBe("2026-09-07T03:00:00.000Z");
    expect(appointmentDayKey("2026-09-07T00:00:00.000Z")).toBe("2026-09-07");
    expect(formatDateShort("2026-09-07T00:00:00.000Z")).toBe("07/09");
  });

  it("remarcar 07/09 00:00 grava meia-noite de Brasília, não UTC", () => {
    const date = joinDateAndTime("2026-09-07", "00:00");
    expect(date).not.toBeNull();
    expect(date!.toISOString()).toBe("2026-09-07T03:00:00.000Z");
    expect(calendarDayKey(date!)).toBe("2026-09-07");
    expect(toDateInputValue(date!)).toBe("2026-09-07");
  });

  it("horário da noite em Brasília não muda de dia por causa do UTC", () => {
    const night = joinDateAndTime("2026-09-07", "21:30");
    expect(night).not.toBeNull();
    expect(calendarDayKey(night!)).toBe("2026-09-07");
    expect(night!.toISOString()).toBe("2026-09-08T00:30:00.000Z");
  });

  it("Agenda de hoje lista a ficha do dia 07/09 mesmo se veio como 00:00Z", () => {
    const brazilToday = new Date("2026-09-07T12:00:00-03:00");
    const state = withApt("2026-09-07T00:00:00.000Z");
    expect(appointmentsOnDay(state, brazilToday)).toHaveLength(1);
    expect(appointmentsOnDay(state, new Date("2026-09-06T12:00:00-03:00"))).toHaveLength(0);
  });
});
