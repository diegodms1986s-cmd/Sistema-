export const AUTHORIZED_ADMIN_EMAIL = "diegodms1986s@gmail.com";
export const ADMIN_SESSION_KEY = "agenda-buddy:admin";

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function isAuthorizedAdmin(email: string): boolean {
  return normalizeEmail(email) === AUTHORIZED_ADMIN_EMAIL;
}

export function readAdminSession(): string | null {
  if (typeof localStorage === "undefined") return null;
  const email = localStorage.getItem(ADMIN_SESSION_KEY);
  return email && isAuthorizedAdmin(email) ? normalizeEmail(email) : null;
}

export function startAdminSession(email: string): string | null {
  if (!isAuthorizedAdmin(email)) return null;
  const normalized = normalizeEmail(email);
  localStorage.setItem(ADMIN_SESSION_KEY, normalized);
  return normalized;
}

export function endAdminSession(): void {
  localStorage.removeItem(ADMIN_SESSION_KEY);
}
