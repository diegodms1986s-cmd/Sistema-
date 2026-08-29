export type AppointmentStatus =
  | "agendado"
  | "confirmado"
  | "concluido"
  | "cancelado"
  | "faltou";

export interface Company {
  name: string;
  phone: string;
  address: string;
  openTime: string;
  closeTime: string;
  workDays: number[];
  slotMinutes: number;
}

export interface Professional {
  id: string;
  name: string;
  color: string;
  active: boolean;
}

export interface Service {
  id: string;
  name: string;
  durationMinutes: number;
  priceCents: number;
  active: boolean;
}

export type ProductShelf = "geral" | "farmacia";

export interface Product {
  id: string;
  name: string;
  shelf: ProductShelf;
  priceCents: number;
  cover: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
  createdAt: string;
}

export interface Appointment {
  id: string;
  clientId: string;
  serviceId: string;
  professionalId: string;
  start: string;
  end: string;
  status: AppointmentStatus;
  notes: string;
  createdAt: string;
}

export interface AppState {
  company: Company;
  professionals: Professional[];
  services: Service[];
  products: Product[];
  clients: Client[];
  appointments: Appointment[];
}

export const STORAGE_KEY = "agenda-buddy:v1";

export const STATUS_LABEL: Record<AppointmentStatus, string> = {
  agendado: "Agendado",
  confirmado: "Confirmado",
  concluido: "Concluído",
  cancelado: "Cancelado",
  faltou: "Faltou",
};

export const WEEKDAY_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
