import { parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { format } from "date-fns";

/** Fuso oficial do app. Brasil sem horário de verão desde 2019. */
export const APP_TIMEZONE = "America/Sao_Paulo";
export const BRAZIL_OFFSET = "-03:00";

const UTC_MIDNIGHT = /^(\d{4}-\d{2}-\d{2})T00:00:00(\.\d+)?Z$/;

export function formatBRL(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function brazilParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
  };
}

/**
 * Ficha salva como meia-noite UTC (07/09 00:00Z) cai no dia 06/09 em Brasília.
 * Reinterpreta a data do ISO como 00:00 em Brasília.
 */
export function shiftUtcMidnightToBrazil(iso: string): string {
  const match = UTC_MIDNIGHT.exec(iso);
  if (!match) return iso;
  const shifted = new Date(`${match[1]}T00:00:00${BRAZIL_OFFSET}`);
  return Number.isNaN(shifted.getTime()) ? iso : shifted.toISOString();
}

export function appointmentDate(iso: string): Date {
  return new Date(shiftUtcMidnightToBrazil(iso));
}

/** Dia civil em Brasília (YYYY-MM-DD). Não usa a data UTC. */
export function calendarDayKey(isoOrDate: string | Date): string {
  const date = typeof isoOrDate === "string" ? appointmentDate(isoOrDate) : isoOrDate;
  if (Number.isNaN(date.getTime())) return "";
  const { year, month, day } = brazilParts(date);
  return `${year}-${month}-${day}`;
}

export function appointmentDayKey(iso: string): string {
  return calendarDayKey(appointmentDate(iso));
}

export function todayKey(now = new Date()): string {
  return calendarDayKey(now);
}

export function brazilNoon(dayKey: string): Date {
  return new Date(`${dayKey}T12:00:00${BRAZIL_OFFSET}`);
}

export function brazilStartOfDayDate(dayKeyOrNow?: string | Date): Date {
  const key = typeof dayKeyOrNow === "string" ? dayKeyOrNow : calendarDayKey(dayKeyOrNow ?? new Date());
  return new Date(`${key}T00:00:00${BRAZIL_OFFSET}`);
}

export function addCalendarDays(dayKey: string, days: number): string {
  return calendarDayKey(new Date(brazilNoon(dayKey).getTime() + days * 86_400_000));
}

/** 0 = domingo … 6 = sábado, no calendário de Brasília. */
export function brazilWeekday(date: Date): number {
  return brazilNoon(calendarDayKey(date)).getUTCDay();
}

export function msUntilNextBrazilMidnight(now = new Date()): number {
  const tomorrow = addCalendarDays(calendarDayKey(now), 1);
  return Math.max(1_000, brazilStartOfDayDate(tomorrow).getTime() - now.getTime());
}

export function formatTime(iso: string): string {
  const { hour, minute } = brazilParts(appointmentDate(iso));
  return `${hour}:${minute}`;
}

export function formatDateLong(isoOrDate: string | Date): string {
  const date = typeof isoOrDate === "string" ? appointmentDate(isoOrDate) : isoOrDate;
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: APP_TIMEZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
}

export function formatDateShort(isoOrDate: string | Date): string {
  const date = typeof isoOrDate === "string" ? appointmentDate(isoOrDate) : isoOrDate;
  const key = calendarDayKey(date);
  const [, month, day] = key.split("-");
  return `${day}/${month}`;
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
  return calendarDayKey(date);
}

export function toTimeInputValue(date: Date): string {
  if (Number.isNaN(date.getTime())) return "";
  const { hour, minute } = brazilParts(date);
  return `${hour}:${minute}`;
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
  const date = new Date(
    `${year}-${pad(month)}-${pad(day)}T${pad(hours)}:${pad(minutes)}:00${BRAZIL_OFFSET}`,
  );
  if (Number.isNaN(date.getTime())) return null;
  if (calendarDayKey(date) !== `${year}-${pad(month)}-${pad(day)}`) return null;
  return date;
}

export function parseLocalDateTime(value: string): Date | null {
  if (!value) return null;
  const [dateValue, timeValue] = value.split("T");
  return joinDateAndTime(dateValue ?? "", (timeValue ?? "").slice(0, 5));
}

export function combineDateAndTime(day: Date, timeHHmm: string): Date {
  const [hours, minutes] = timeHHmm.split(":").map(Number);
  const key = calendarDayKey(day);
  return joinDateAndTime(key, `${pad(hours)}:${pad(minutes)}`) ?? day;
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

export function isOnDay(iso: string, day: Date): boolean {
  return appointmentDayKey(iso) === calendarDayKey(day);
}

export function minutesBetween(start: Date, end: Date): number {
  return Math.round((end.getTime() - start.getTime()) / 60_000);
}

export function brazilYearMonth(isoOrDate: string | Date): { year: number; monthIndex: number } {
  const key = calendarDayKey(isoOrDate);
  const [year, month] = key.split("-").map(Number);
  return { year, monthIndex: month - 1 };
}

export { parseISO, format, ptBR };
