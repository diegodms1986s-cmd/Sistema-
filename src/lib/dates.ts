import { format, isSameDay, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

export function formatBRL(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

export function formatTime(iso: string): string {
  return format(parseISO(iso), "HH:mm");
}

export function formatDateLong(isoOrDate: string | Date): string {
  const date = typeof isoOrDate === "string" ? parseISO(isoOrDate) : isoOrDate;
  return format(date, "EEEE, d 'de' MMMM", { locale: ptBR });
}

export function formatDateShort(isoOrDate: string | Date): string {
  const date = typeof isoOrDate === "string" ? parseISO(isoOrDate) : isoOrDate;
  return format(date, "dd/MM");
}

export function toLocalInputValue(date: Date): string {
  return format(date, "yyyy-MM-dd'T'HH:mm");
}

export function parseLocalDateTime(value: string): Date | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

export function combineDateAndTime(day: Date, timeHHmm: string): Date {
  const [hours, minutes] = timeHHmm.split(":").map(Number);
  const next = new Date(day);
  next.setHours(hours, minutes, 0, 0);
  return next;
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

export function isOnDay(iso: string, day: Date): boolean {
  return isSameDay(parseISO(iso), day);
}

export function minutesBetween(start: Date, end: Date): number {
  return Math.round((end.getTime() - start.getTime()) / 60_000);
}
