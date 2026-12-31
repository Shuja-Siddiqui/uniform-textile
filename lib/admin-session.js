export const ADMIN_COOKIE = "admin_session";
export const ADMIN_MAX_AGE = 60 * 60 * 24 * 7;

function getSecret() {
  return process.env.AUTH_SECRET || "";
}

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqualHex(left, right) {
  if (left.length !== right.length) return false;
  let mismatch = 0;
  for (let i = 0; i < left.length; i += 1) {
    mismatch |= left.charCodeAt(i) ^ right.charCodeAt(i);
  }
  return mismatch === 0;
}

async function signPayload(payload) {
  const secret = getSecret();
  if (!secret) return null;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(payload),
  );
  return toHex(signature);
}

export async function createAdminSessionValue(username) {
  if (username !== "admin") return null;
  const expiresAt = String(Date.now() + ADMIN_MAX_AGE * 1000);
  const payload = `${username}|${expiresAt}`;
  const signature = await signPayload(payload);
  if (!signature) return null;
  return `${payload}|${signature}`;
}

export async function readAdminSessionValue(value) {
  if (!value || typeof value !== "string") return null;

  const parts = value.split("|");
  if (parts.length !== 3) return null;

  const [username, expiresAt, signature] = parts;
  const expected = await signPayload(`${username}|${expiresAt}`);
  if (!expected || !timingSafeEqualHex(signature, expected)) return null;
  if (Number(expiresAt) < Date.now()) return null;
  if (username !== "admin") return null;
  return username;
}

export function adminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_MAX_AGE,
  };
}
