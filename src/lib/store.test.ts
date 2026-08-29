import { describe, expect, it } from "vitest";
import { emptyState } from "../lib/seed";
import { canSchedule, findConflicts } from "../lib/schedule";
import { apply, DomainError } from "../lib/store";
import { formatPhoneBR, whatsappLink } from "../lib/phone";
import { parseLocalDateTime } from "../lib/dates";
import { monthRevenueCents } from "../lib/reports";
import { searchClients } from "../lib/selectors";
import { exportState, importState } from "../lib/storage";
import type { Appointment, AppState } from "../types";

function apt(partial: Partial<Appointment>): Appointment {
  return {
    id: "apt_1",
    clientId: "cli_1",
    serviceId: "svc_1",
    professionalId: "pro_diego",
    start: "2026-08-16T12:00:00.000Z",
    end: "2026-08-16T13:00:00.000Z",
    status: "agendado",
    notes: "",
    createdAt: "2026-08-16T10:00:00.000Z",
    ...partial,
  };
}

function withAppointment(state: AppState, appointment: Appointment): AppState {
  return apply(state, { type: "saveAppointment", appointment });
}

describe("agenda", () => {
  it("detecta conflito no mesmo profissional", () => {
    const current = apt({ id: "apt_a" });
    const overlapping = apt({ id: "apt_b", start: "2026-08-16T12:30:00.000Z", end: "2026-08-16T13:30:00.000Z" });
    expect(findConflicts([current], overlapping)).toHaveLength(1);
  });

  it("permite o mesmo horário para outro profissional", () => {
    const current = apt({ id: "apt_a", professionalId: "pro_diego" });
    const other = apt({ id: "apt_b", professionalId: "pro_marina" });
    expect(findConflicts([current], other)).toHaveLength(0);
  });

  it("horário cancelado libera a vaga", () => {
    let state = emptyState();
    state = apply(state, {
      type: "saveClient",
      client: { name: "Ana", phone: "11999999999", email: "", notes: "" },
    });
    const clientId = state.clients[0].id;
    state = apply(state, {
      type: "saveService",
      service: { name: "Corte", durationMinutes: 45, priceCents: 5000, active: true },
    });
    const serviceId = state.services[0].id;
    const first = {
      clientId,
      serviceId,
      professionalId: "pro_diego",
      start: "2026-08-16T12:00:00.000Z",
      end: "2026-08-16T12:45:00.000Z",
      status: "agendado" as const,
      notes: "",
    };
    state = withAppointment(state, apt({ ...first, id: "apt_old" }));
    state = apply(state, { type: "setAppointmentStatus", id: "apt_old", status: "cancelado" });
    const check = canSchedule(state, { ...first, id: "apt_new", status: "agendado" });
    expect(check.ok).toBe(true);
  });

  it("bloqueia overlap ao salvar", () => {
    let state = emptyState();
    state = apply(state, {
      type: "saveClient",
      client: { name: "Ana", phone: "", email: "", notes: "" },
    });
    state = apply(state, {
      type: "saveService",
      service: { name: "Corte", durationMinutes: 60, priceCents: 5000, active: true },
    });
    const base = {
      clientId: state.clients[0].id,
      serviceId: state.services[0].id,
      professionalId: "pro_diego",
      start: "2026-08-16T12:00:00.000Z",
      end: "2026-08-16T13:00:00.000Z",
      status: "agendado" as const,
      notes: "",
    };
    state = withAppointment(state, apt({ ...base, id: "a" }));
    expect(() =>
      withAppointment(
        state,
        apt({
          ...base,
          id: "b",
          start: "2026-08-16T12:15:00.000Z",
          end: "2026-08-16T13:15:00.000Z",
        }),
      ),
    ).toThrow(/já tem um horário/);
  });
});

describe("clientes e relatórios", () => {
  it("formata telefone brasileiro", () => {
    expect(formatPhoneBR("11987654321")).toBe("(11) 98765-4321");
  });

  it("busca cliente por nome", () => {
    let state = emptyState();
    state = apply(state, {
      type: "saveClient",
      client: { name: "Carlos Mendes", phone: "1199", email: "", notes: "" },
    });
    expect(searchClients(state, "carlos")).toHaveLength(1);
    expect(searchClients(state, "xyz")).toHaveLength(0);
  });

  it("soma só horários concluídos no mês", () => {
    let state = emptyState();
    state = apply(state, {
      type: "saveClient",
      client: { name: "Ana", phone: "", email: "", notes: "" },
    });
    state = apply(state, {
      type: "saveService",
      service: { name: "Corte", durationMinutes: 30, priceCents: 8000, active: true },
    });
    state = withAppointment(
      state,
      apt({
        id: "done",
        clientId: state.clients[0].id,
        serviceId: state.services[0].id,
        start: "2026-08-10T12:00:00.000Z",
        end: "2026-08-10T12:30:00.000Z",
        status: "concluido",
      }),
    );
    state = withAppointment(
      state,
      apt({
        id: "open",
        clientId: state.clients[0].id,
        serviceId: state.services[0].id,
        start: "2026-08-20T15:00:00.000Z",
        end: "2026-08-20T15:30:00.000Z",
        status: "agendado",
      }),
    );
    expect(monthRevenueCents(state, new Date("2026-08-16T12:00:00.000Z"))).toBe(8000);
  });

  it("não quebra com data inválida digitada", () => {
    expect(parseLocalDateTime("")).toBeNull();
    expect(parseLocalDateTime("2026-08-17T")).toBeNull();
    expect(parseLocalDateTime("not-a-date")).toBeNull();
    expect(parseLocalDateTime("08/17/2026, 02:00 PM")).toBeNull();
    expect(parseLocalDateTime("2026-08-17T14:00")).not.toBeNull();
  });

  it("recusa capa de produto ainda pesada", () => {
    expect(() =>
      apply(emptyState(), {
        type: "saveProduct",
        product: {
          name: "Dipirona",
          shelf: "farmacia",
          priceCents: 800,
          cover: "x".repeat(230_000),
        },
      }),
    ).toThrow(/capa ainda está pesada/);
  });

  it("recusa cliente sem nome", () => {
    expect(() =>
      apply(emptyState(), {
        type: "saveClient",
        client: { name: "  ", phone: "", email: "", notes: "" },
      }),
    ).toThrow(DomainError);
  });

  it("monta link de WhatsApp com DDI 55", () => {
    expect(whatsappLink("11987654321", "Olá Ana")).toContain("wa.me/5511987654321");
  });

  it("exporta e importa backup JSON", () => {
    let state = emptyState();
    state = apply(state, {
      type: "saveClient",
      client: { name: "Ana", phone: "11", email: "", notes: "" },
    });
    const restored = importState(exportState(state));
    expect(restored.clients).toHaveLength(1);
    expect(restored.clients[0].name).toBe("Ana");
    expect(() => importState("{}")).toThrow(/inválido/);
  });
});
