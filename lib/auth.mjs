// Password hashing (Node-only: scrypt via node:crypto).

import { scryptSync, randomBytes, timingSafeEqual } from "node:crypto";

export const DEFAULT_PASSWORD = "123Password";
export const MIN_PASSWORD_LENGTH = 8;

export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(String(password), salt, 64).toString("hex");
  return `s1:${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  try {
    const [version, salt, hash] = String(stored).split(":");
    if (version !== "s1" || !salt || !hash) return false;
    const candidate = scryptSync(String(password), salt, 64);
    return timingSafeEqual(candidate, Buffer.from(hash, "hex"));
  } catch {
    return false;
  }
}

// Shared rules for new passwords (change + reset). Returns an error string or null.
export function passwordProblem(password) {
  const pw = String(password ?? "");
  if (pw.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (pw === DEFAULT_PASSWORD) {
    return "Please choose a password different from the starter password.";
  }
  return null;
}
