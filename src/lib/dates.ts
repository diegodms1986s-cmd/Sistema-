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

const DATE_INPUT = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_INPUT = /^(\d{2}):(\d{2})$/;

export function isDateInputValue(value: string): boolean {
  return DATE_INPUT.test(value);
}

export function isTimeInputValue(value: string): boolean {
  return TIME_INPUT.test(value);
}

export function toDateInputValue(date: Date): string {
  if (Number.isNaN(date.getTime())) return "";
  return format(date, "yyyy-MM-dd");
}

export function toTimeInputValue(date: Date): string {
  if (Number.isNaN(date.getTime())) return "";
  return format(date, "HH:mm");
}

export function toLocalInputValue(date: Date): string {
  if (Number.isNaN(date.getTime())) return "";
  return `${toDateInputValue(date)}T${toTimeInputValue(date)}`;
}

export function joinDateAndTime(dateValue: string, timeValue: string): Date | null {
  const dateMatch = DATE_INPUT.exec(dateValue);
  const timeMatch = TIME_INPUT.exec(timeValue);
  if (!dateMatch || !timeMatch) return null;
  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]);
  const day = Number(dateMatch[3]);
  const hours = Number(timeMatch[1]);
  const minutes = Number(timeMatch[2]);
  if (hours > 23 || minutes > 59) return null;
  const date = new Date(year, month - 1, day, hours, minutes, 0, 0);
  if (Number.isNaN(date.getTime())) return null;
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function parseLocalDateTime(value: string): Date | null {
  if (!value) return null;
  const [dateValue, timeValue] = value.split("T");
  return joinDateAndTime(dateValue ?? "", (timeValue ?? "").slice(0, 5));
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
