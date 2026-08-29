export const ENTERED_KEY = "agenda-buddy:entered";

export function markEntered(): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(ENTERED_KEY, "1");
}

export function hasEntered(): boolean {
  if (typeof localStorage === "undefined") return false;
  return localStorage.getItem(ENTERED_KEY) === "1";
}
