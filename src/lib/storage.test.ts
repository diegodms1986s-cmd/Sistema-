import { describe, expect, it, beforeEach } from "vitest";
import { emptyState, demoState } from "./seed";
import {
  BACKUP_KEY,
  hasUserData,
  loadState,
  saveState,
  resetState,
} from "./storage";
import { STORAGE_KEY } from "../types";

describe("persistência depois da instalação", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("não apaga clientes salvos se o app reabrir vazio", () => {
    saveState(demoState());
    expect(loadState()?.clients.length).toBeGreaterThan(0);
    saveState(emptyState());
    expect(loadState()?.clients.map((client) => client.name)).toContain("Ana Souza");
  });

  it("recupera clientes do backup se a chave principal sumir", () => {
    saveState(demoState());
    localStorage.removeItem(STORAGE_KEY);
    expect(localStorage.getItem(BACKUP_KEY)).toBeTruthy();
    expect(loadState()?.clients).toHaveLength(4);
  });

  it("só zera quando o usuário pede", () => {
    saveState(demoState());
    const cleared = resetState();
    expect(hasUserData(cleared)).toBe(false);
    expect(loadState()).toBeNull();
  });
});
