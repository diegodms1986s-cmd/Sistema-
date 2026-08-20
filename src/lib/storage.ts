import type { AppState } from "../types";
import { STORAGE_KEY } from "../types";
import { emptyState } from "./seed";

export const BACKUP_KEY = "agenda-buddy:v1:backup";
const IDB_NAME = "agenda-buddy";
const IDB_STORE = "kv";
const IDB_KEY = "state";

export function userDataScore(state: AppState): number {
  return (
    state.clients.length * 100 +
    state.appointments.length * 10 +
    state.services.length
  );
}

export function hasUserData(state: AppState): boolean {
  return userDataScore(state) > 0;
}

function parseState(raw: string | null): AppState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed?.company) return null;
    if (!Array.isArray(parsed.clients)) return null;
    if (!Array.isArray(parsed.appointments)) parsed.appointments = [];
    if (!Array.isArray(parsed.services)) parsed.services = [];
    if (!Array.isArray(parsed.professionals)) parsed.professionals = [];
    return parsed;
  } catch {
    return null;
  }
}

function readKey(key: string): AppState | null {
  if (typeof localStorage === "undefined") return null;
  return parseState(localStorage.getItem(key));
}

function pickRicher(a: AppState | null, b: AppState | null): AppState | null {
  if (!a) return b;
  if (!b) return a;
  return userDataScore(b) > userDataScore(a) ? b : a;
}

export function loadState(): AppState | null {
  return pickRicher(readKey(STORAGE_KEY), readKey(BACKUP_KEY));
}

function writeLocal(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  if (hasUserData(state)) {
    localStorage.setItem(BACKUP_KEY, JSON.stringify(state));
  }
}

export function saveState(state: AppState, options?: { force?: boolean }): void {
  if (typeof localStorage === "undefined") return;
  const existing = loadState();
  if (!options?.force && existing && hasUserData(existing) && !hasUserData(state)) {
    return;
  }
  writeLocal(state);
  void writeIndexedDb(state);
}

export function exportState(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function importState(raw: string): AppState {
  const parsed = parseState(raw);
  if (!parsed) throw new Error("Arquivo inválido.");
  return parsed;
}

export function resetState(): AppState {
  if (typeof localStorage !== "undefined") {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(BACKUP_KEY);
  }
  void clearIndexedDb();
  return emptyState();
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(IDB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeIndexedDb(state: AppState): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(JSON.stringify(state), IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function readIndexedDb(): Promise<AppState | null> {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readonly");
      const request = tx.objectStore(IDB_STORE).get(IDB_KEY);
      request.onsuccess = () => {
        const value = request.result;
        resolve(typeof value === "string" ? parseState(value) : null);
      };
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function clearIndexedDb(): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).delete(IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function restoreFromIndexedDb(): Promise<AppState | null> {
  return readIndexedDb();
}
