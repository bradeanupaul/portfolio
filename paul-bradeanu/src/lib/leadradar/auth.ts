import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { LeadRadarSession } from "@/lib/leadradar/types";

export const LEADRADAR_SESSION_COOKIE = "leadradar_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function sessionSecret(): string {
  return (
    process.env.LEADRADAR_SESSION_SECRET?.trim() ||
    "dev-insecure-leadradar-secret"
  );
}

export function getAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS?.trim();
  if (!raw) return [];
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isLeadRadarAuthConfigured(): boolean {
  const emails = getAdminEmails();
  const password = process.env.LEADRADAR_ADMIN_PASSWORD?.trim();
  const secret = process.env.LEADRADAR_SESSION_SECRET?.trim();
  return emails.length > 0 && Boolean(password) && Boolean(secret);
}

export function verifyAdminCredentials(
  email: string,
  password: string,
): boolean {
  const allowed = getAdminEmails();
  const expectedPassword = process.env.LEADRADAR_ADMIN_PASSWORD?.trim() ?? "";
  const normalized = email.trim().toLowerCase();
  if (!allowed.includes(normalized) || !expectedPassword) {
    return false;
  }
  if (password.length !== expectedPassword.length) {
    return false;
  }
  try {
    return timingSafeEqual(
      Buffer.from(password),
      Buffer.from(expectedPassword),
    );
  } catch {
    return false;
  }
}

function signPayload(payloadB64: string): string {
  return createHmac("sha256", sessionSecret())
    .update(payloadB64)
    .digest("base64url");
}

/** API-route only — pass an explicit clock so RSC never touches Date.now(). */
export function createSessionToken(email: string, nowMs: number): string {
  const session: LeadRadarSession = {
    email: email.trim().toLowerCase(),
    exp: nowMs + SESSION_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(session)).toString("base64url");
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

/**
 * Validates HMAC + email allowlist.
 * Expiry is enforced by the cookie maxAge; we do NOT call Date.now() here
 * because Cache Components forbids it during RSC prerender.
 */
export function parseSessionToken(
  token: string | undefined | null,
): LeadRadarSession | null {
  if (!token) return null;
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return null;
  const expected = signPayload(payloadB64);
  if (expected.length !== sig.length) return null;
  try {
    if (!timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) {
      return null;
    }
  } catch {
    return null;
  }
  try {
    const session = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8"),
    ) as LeadRadarSession;
    if (!session.email || typeof session.exp !== "number") return null;
    const allowed = getAdminEmails();
    if (
      allowed.length > 0 &&
      !allowed.includes(session.email.toLowerCase())
    ) {
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<LeadRadarSession | null> {
  const jar = await cookies();
  const token = jar.get(LEADRADAR_SESSION_COOKIE)?.value;
  return parseSessionToken(token);
}

export function sessionCookieOptions(maxAgeSeconds: number) {
  const secure = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
