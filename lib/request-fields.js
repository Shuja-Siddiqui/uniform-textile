export function readText(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function optionalText(value) {
  const text = readText(value);
  return text || null;
}

export function requireText(value, label) {
  const text = readText(value);
  if (!text) {
    throw new Error(`${label} is required.`);
  }
  return text;
}

export function requireEmail(value) {
  const email = requireText(value, "Email");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Enter a valid email address.");
  }
  return email;
}

export function requirePositiveNumber(value, label) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) {
    throw new Error(`${label} must be greater than 0.`);
  }
  return number;
}

export function jsonError(message, status = 400) {
  return Response.json({ success: false, message }, { status });
}
