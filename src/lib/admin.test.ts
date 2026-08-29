import { describe, expect, it, beforeEach } from "vitest";
import {
  AUTHORIZED_ADMIN_EMAIL,
  isAuthorizedAdmin,
  readAdminSession,
  startAdminSession,
  endAdminSession,
} from "./admin";

describe("autorização do admin", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("só libera o e-mail autorizado", () => {
    expect(isAuthorizedAdmin(AUTHORIZED_ADMIN_EMAIL)).toBe(true);
    expect(isAuthorizedAdmin("  DiegoDMS1986s@gmail.com  ")).toBe(true);
    expect(isAuthorizedAdmin("outro@email.com")).toBe(false);
    expect(isAuthorizedAdmin("")).toBe(false);
  });

  it("grava e limpa a sessão do admin", () => {
    expect(startAdminSession("nao@autorizado.com")).toBeNull();
    expect(readAdminSession()).toBeNull();
    expect(startAdminSession(AUTHORIZED_ADMIN_EMAIL)).toBe(AUTHORIZED_ADMIN_EMAIL);
    expect(readAdminSession()).toBe(AUTHORIZED_ADMIN_EMAIL);
    endAdminSession();
    expect(readAdminSession()).toBeNull();
  });
});
