import type { Appointment, AppState, Client, Product, Professional, Service } from "../types";
import { STORAGE_KEY } from "../types";
import { emptyState } from "./seed";

export const BACKUP_KEY = "agenda-buddy:v1:backup";
const SNAPSHOT_KEY = "agenda-buddy:v1:snapshots";
const IDB_NAME = "agenda-buddy";
const IDB_STORE = "kv";
const IDB_KEY = "state";
const IDB_SNAPS = "snapshots";

export function userDataScore(state: AppState): number {
  return (
    state.clients.length * 100 +
    state.appointments.length * 10 +
    state.services.length +
    (state.products?.length ?? 0)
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
    if (!Array.isArray(parsed.products)) parsed.products = [];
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

function mergeById<T extends { id: string }>(left: T[], right: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of left) map.set(item.id, item);
  for (const item of right) map.set(item.id, item);
  return [...map.values()];
}

export function mergeStates(current: AppState, incoming: AppState): AppState {
  return {
    company: incoming.company,
    professionals: mergeById(current.professionals, incoming.professionals) as Professional[],
    services: mergeById(current.services, incoming.services) as Service[],
    products: mergeById(current.products ?? [], incoming.products ?? []) as Product[],
    clients: mergeById(current.clients, incoming.clients) as Client[],
    appointments: mergeById(current.appointments, incoming.appointments) as Appointment[],
  };
}

function readSnapshots(): AppState[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(SNAPSHOT_KEY) ?? "[]") as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => parseState(JSON.stringify(item))).filter((item): item is AppState => item !== null);
  } catch {
    return [];
  }
}

function peekStored(): AppState | null {
  return pickRicher(readKey(STORAGE_KEY), readKey(BACKUP_KEY));
}

function scanLocalStorage(): AppState | null {
  if (typeof localStorage === "undefined") return null;
  let best = peekStored();
  if (best && hasUserData(best)) return best;
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (!key?.startsWith("agenda-buddy")) continue;
    if (key === SNAPSHOT_KEY) {
      for (const snap of readSnapshots()) best = pickRicher(best, snap);
      continue;
    }
    best = pickRicher(best, readKey(key));
  }
  return best;
}

export function loadState(): AppState | null {
  return peekStored() ?? scanLocalStorage();
}

let lastSavedJson = "";
let idbTimer = 0;

function writeLocal(state: AppState, json: string): void {
  localStorage.setItem(STORAGE_KEY, json);
  if (hasUserData(state)) {
    localStorage.setItem(BACKUP_KEY, json);
  }
}

export function saveState(state: AppState, options?: { force?: boolean }): void {
  if (typeof localStorage === "undefined") return;
  const existing = peekStored();
  if (!options?.force && existing && hasUserData(existing) && !hasUserData(state)) {
    return;
  }
  const json = JSON.stringify(state);
  const current = localStorage.getItem(STORAGE_KEY);
  if (json === lastSavedJson && current === json) return;
  lastSavedJson = json;
  writeLocal(state, json);
  if (idbTimer) window.clearTimeout(idbTimer);
  idbTimer = window.setTimeout(() => {
    idbTimer = 0;
    void writeIndexedDb(state);
  }, 250);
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
  lastSavedJson = "";
  if (idbTimer) {
    window.clearTimeout(idbTimer);
    idbTimer = 0;
  }
  if (typeof localStorage !== "undefined") {
    const keys: string[] = [];
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (key?.startsWith("agenda-buddy")) keys.push(key);
    }
    for (const key of keys) localStorage.removeItem(key);
  }
  void clearIndexedDb();
  return emptyState();
}

export async function requestPersistentStorage(): Promise<void> {
  const run = () => {
    void navigator.storage?.persist?.().catch(() => undefined);
  };
  try {
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(run);
      return;
    }
    window.setTimeout(run, 1500);
  } catch {
    /* ignore */
  }
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(IDB_NAME, 2);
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
      const store = tx.objectStore(IDB_STORE);
      store.put(JSON.stringify(state), IDB_KEY);
      if (hasUserData(state)) {
        store.put(JSON.stringify(state), IDB_SNAPS);
      }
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
  const read = (key: string) =>
    new Promise<AppState | null>((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, "readonly");
        const request = tx.objectStore(IDB_STORE).get(key);
        request.onsuccess = () => {
          const value = request.result;
          resolve(typeof value === "string" ? parseState(value) : null);
        };
        request.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  const main = await read(IDB_KEY);
  const snap = await read(IDB_SNAPS);
  return pickRicher(main, snap);
}

async function clearIndexedDb(): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function recoverSavedAgenda(): Promise<AppState | null> {
  const fromDisk = loadState();
  const fromIdb = await readIndexedDb();
  const recovered = pickRicher(fromDisk, fromIdb);
  if (recovered && hasUserData(recovered) && typeof localStorage !== "undefined") {
    const json = JSON.stringify(recovered);
    lastSavedJson = json;
    writeLocal(recovered, json);
  }
  return recovered;
}

export async function shareAgendaCopy(state: AppState): Promise<void> {
  const text = exportState(state);
  const file = new File([text], "agenda-buddy-clientes.json", { type: "application/json" });
  try {
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      await navigator.share({
        title: "Cópia da agenda",
        text: `${state.clients.length} cliente(s) do Agenda Buddy`,
        files: [file],
      });
      return;
    }
    if (navigator.share) {
      await navigator.share({
        title: "Cópia da agenda",
        text: `${state.clients.length} cliente(s) salvos no Agenda Buddy.`,
      });
      return;
    }
  } catch {
    /* user cancelled or share failed — fall through to download */
  }
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "agenda-buddy-clientes.json";
  link.click();
  URL.revokeObjectURL(url);
}

export async function restoreFromIndexedDb(): Promise<AppState | null> {
  return recoverSavedAgenda();
}
