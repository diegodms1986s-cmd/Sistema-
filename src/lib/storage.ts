import type { AppState } from "../types";
import { STORAGE_KEY } from "../types";
import { emptyState } from "./seed";

export function loadState(): AppState | null {
  if (typeof localStorage === "undefined") return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed.company || !Array.isArray(parsed.clients)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function exportState(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function importState(raw: string): AppState {
  const parsed = JSON.parse(raw) as AppState;
  if (!parsed.company || !Array.isArray(parsed.clients) || !Array.isArray(parsed.appointments)) {
    throw new Error("Arquivo inválido.");
  }
  return parsed;
}

export function resetState(): AppState {
  localStorage.removeItem(STORAGE_KEY);
  return emptyState();
}
