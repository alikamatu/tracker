import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "foundation_session";
const THIRTY_DAYS_SECONDS = 60 * 60 * 24 * 30;

function getSecretKey(): Uint8Array {
  const secret =
    process.env.SESSION_SECRET ||
    "foundation-default-session-secret-change-in-prod-2026";
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(): Promise<string> {
  return new SignJWT({ ownerId: "me" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<boolean> {
  try {
    await jwtVerify(token, getSecretKey());
    return true;
  } catch {
    return false;
  }
}

export async function verifyPassphrase(input: string): Promise<boolean> {
  const trimmed = input.trim();
  if (!trimmed) return false;

  const rawEnv = (
    process.env.APP_PASSPHRASE_HASH ||
    process.env.APP_PASSPHRASE ||
    "ao07"
  ).trim();

  const rawHash = rawEnv.startsWith("base64:")
    ? Buffer.from(rawEnv.slice("base64:".length), "base64").toString("utf8")
    : rawEnv.replace(/\\\$/g, "$");

  const usedBcrypt =
    rawHash.startsWith("$2a$") ||
    rawHash.startsWith("$2b$") ||
    rawHash.startsWith("$2y$");

  if (usedBcrypt) {
    return bcrypt.compare(trimmed, rawHash);
  }

  return trimmed === rawHash;
}

export async function createSessionCookie(): Promise<void> {
  const token = await signSessionToken();
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: THIRTY_DAYS_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return false;
  return verifySessionToken(token);
}

export async function requireAuth(): Promise<void> {
  const ok = await isAuthenticated();
  if (!ok) {
    throw new Error("Unauthorized");
  }
}
