import type {
  Appointment,
  AppointmentStatus,
  AppState,
  Client,
  Company,
  Product,
  Professional,
  Service,
} from "../types";
import { createId } from "./id";
import { canSchedule } from "./schedule";

export type Action =
  | { type: "hydrate"; state: AppState }
  | { type: "replace"; state: AppState }
  | { type: "updateCompany"; company: Partial<Company> }
  | { type: "saveProfessional"; professional: Omit<Professional, "id"> & { id?: string } }
  | { type: "removeProfessional"; id: string }
  | { type: "saveService"; service: Omit<Service, "id"> & { id?: string } }
  | { type: "removeService"; id: string }
  | { type: "saveProduct"; product: Omit<Product, "id"> & { id?: string } }
  | { type: "removeProduct"; id: string }
  | { type: "saveClient"; client: Omit<Client, "id" | "createdAt"> & { id?: string } }
  | { type: "removeClient"; id: string }
  | {
      type: "saveAppointment";
      appointment: Omit<Appointment, "id" | "createdAt"> & { id?: string };
    }
  | { type: "setAppointmentStatus"; id: string; status: AppointmentStatus }
  | { type: "removeAppointment"; id: string };

export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DomainError";
  }
}

function upsert<T extends { id: string }>(list: T[], item: T): T[] {
  const index = list.findIndex((entry) => entry.id === item.id);
  if (index === -1) return [...list, item];
  const next = [...list];
  next[index] = item;
  return next;
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "hydrate":
    case "replace":
      return action.state;
    case "updateCompany":
      return { ...state, company: { ...state.company, ...action.company } };
    case "saveProfessional": {
      const professional: Professional = {
        id: action.professional.id ?? createId("pro"),
        name: action.professional.name.trim(),
        color: action.professional.color,
        active: action.professional.active,
      };
      if (!professional.name) throw new DomainError("Informe o nome do profissional.");
      return { ...state, professionals: upsert(state.professionals, professional) };
    }
    case "removeProfessional":
      return {
        ...state,
        professionals: state.professionals.filter((item) => item.id !== action.id),
      };
    case "saveService": {
      const service: Service = {
        id: action.service.id ?? createId("svc"),
        name: action.service.name.trim(),
        durationMinutes: Number(action.service.durationMinutes),
        priceCents: Number(action.service.priceCents),
        active: action.service.active,
      };
      if (!service.name) throw new DomainError("Informe o nome do serviço.");
      if (service.durationMinutes <= 0) throw new DomainError("Duração inválida.");
      if (service.priceCents < 0) throw new DomainError("Preço inválido.");
      return { ...state, services: upsert(state.services, service) };
    }
    case "removeService":
      return { ...state, services: state.services.filter((item) => item.id !== action.id) };
    case "saveProduct": {
      const product: Product = {
        id: action.product.id ?? createId("prd"),
        name: action.product.name.trim(),
        shelf: action.product.shelf,
        priceCents: Number(action.product.priceCents),
        cover: action.product.cover,
      };
      if (!product.name) throw new DomainError("Informe o nome do produto.");
      if (product.priceCents < 0) throw new DomainError("Preço inválido.");
      if (product.cover.length > 220_000) {
        throw new DomainError("A capa ainda está pesada. Escolha outra foto ou deixe sem capa.");
      }
      return { ...state, products: upsert(state.products ?? [], product) };
    }
    case "removeProduct":
      return { ...state, products: (state.products ?? []).filter((item) => item.id !== action.id) };
    case "saveClient": {
      const existing = action.client.id
        ? state.clients.find((item) => item.id === action.client.id)
        : undefined;
      const client: Client = {
        id: action.client.id ?? createId("cli"),
        name: action.client.name.trim(),
        phone: action.client.phone,
        email: action.client.email.trim(),
        notes: action.client.notes.trim(),
        createdAt: existing?.createdAt ?? new Date().toISOString(),
      };
      if (!client.name) throw new DomainError("Informe o nome do cliente.");
      return { ...state, clients: upsert(state.clients, client) };
    }
    case "removeClient":
      return {
        ...state,
        clients: state.clients.filter((item) => item.id !== action.id),
        appointments: state.appointments.filter((item) => item.clientId !== action.id),
      };
    case "saveAppointment": {
      const existing = action.appointment.id
        ? state.appointments.find((item) => item.id === action.appointment.id)
        : undefined;
      const appointment: Appointment = {
        id: action.appointment.id ?? createId("apt"),
        clientId: action.appointment.clientId,
        serviceId: action.appointment.serviceId,
        professionalId: action.appointment.professionalId,
        start: action.appointment.start,
        end: action.appointment.end,
        status: action.appointment.status,
        notes: action.appointment.notes.trim(),
        createdAt: existing?.createdAt ?? new Date().toISOString(),
      };
      if (!appointment.clientId) throw new DomainError("Escolha um cliente.");
      if (!appointment.serviceId) throw new DomainError("Escolha um serviço.");
      if (!appointment.professionalId) throw new DomainError("Escolha um profissional.");
      const check = canSchedule(state, appointment);
      if (!check.ok) throw new DomainError(check.reason);
      return { ...state, appointments: upsert(state.appointments, appointment) };
    }
    case "setAppointmentStatus": {
      const current = state.appointments.find((item) => item.id === action.id);
      if (!current) return state;
      const next = { ...current, status: action.status };
      const check = canSchedule(
        { ...state, appointments: state.appointments.filter((item) => item.id !== action.id) },
        next,
      );
      if (!check.ok) throw new DomainError(check.reason);
      return {
        ...state,
        appointments: state.appointments.map((item) => (item.id === action.id ? next : item)),
      };
    }
    case "removeAppointment":
      return {
        ...state,
        appointments: state.appointments.filter((item) => item.id !== action.id),
      };
    default:
      return state;
  }
}

export function apply(state: AppState, action: Action): AppState {
  return reducer(state, action);
}
