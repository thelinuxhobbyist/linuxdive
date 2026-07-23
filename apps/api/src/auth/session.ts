export type SessionCookieKind = "admin" | "user";

const COOKIE_NAMES: Record<SessionCookieKind, string> = {
  admin: "ld_admin",
  user: "ld_user",
};

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function toBase64Url(bytes: ArrayBuffer | Uint8Array): string {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = "";
  for (const byte of view) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const pad = padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4));
  const binary = atob(padded + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function importKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

async function sign(secret: string, payload: string): Promise<string> {
  const key = await importKey(secret);
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payload),
  );
  return toBase64Url(signature);
}

/** Token format: subjectId.exp.signature */
export async function createSessionToken(
  secret: string,
  subjectId: string,
): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = `${subjectId}.${exp}`;
  const signature = await sign(secret, payload);
  return `${payload}.${signature}`;
}

export async function verifySessionToken(
  secret: string,
  token: string,
): Promise<{ subjectId: string } | null> {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [subjectId, expRaw, signature] = parts;
  if (!subjectId || !expRaw || !signature) return null;

  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return null;

  const payload = `${subjectId}.${expRaw}`;
  const expected = await sign(secret, payload);
  if (expected.length !== signature.length) return null;

  const a = fromBase64Url(expected);
  const b = fromBase64Url(signature);
  if (a.length !== b.length) return null;

  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a[i]! ^ b[i]!;
  if (diff !== 0) return null;

  return { subjectId };
}

export function readSessionCookie(
  cookieHeader: string | undefined,
  kind: SessionCookieKind = "admin",
): string | null {
  if (!cookieHeader) return null;
  const cookieName = COOKIE_NAMES[kind];
  for (const part of cookieHeader.split(";")) {
    const [rawName, ...rest] = part.trim().split("=");
    if (rawName === cookieName) return decodeURIComponent(rest.join("="));
  }
  return null;
}

export function buildSessionCookie(
  token: string,
  secure: boolean,
  kind: SessionCookieKind = "admin",
): string {
  const parts = [
    `${COOKIE_NAMES[kind]}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function clearSessionCookie(
  secure: boolean,
  kind: SessionCookieKind = "admin",
): string {
  const parts = [
    `${COOKIE_NAMES[kind]}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export const ADMIN_COOKIE_NAME = COOKIE_NAMES.admin;
export const USER_COOKIE_NAME = COOKIE_NAMES.user;
/** @deprecated Use ADMIN_COOKIE_NAME */
export const COOKIE_NAME = ADMIN_COOKIE_NAME;
