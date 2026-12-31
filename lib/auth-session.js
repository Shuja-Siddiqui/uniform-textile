const AUTH_STORAGE_KEY = "username";

export function readStoredUsername() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

export function isAdminSession() {
  return readStoredUsername() === "admin";
}

export function saveAdminSession(username) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(username));
}

export function clearAdminSession() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}
