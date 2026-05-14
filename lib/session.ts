import type { NextRequest } from "next/server";
import type { SessionUser } from "@/lib/types";

const COOKIE_NAME = "hst_session";

function toBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function fromBase64Url(value: string) {
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function encodeJson(value: unknown) {
  return toBase64Url(new TextEncoder().encode(JSON.stringify(value)));
}

async function getHmacKey(usages: KeyUsage[] = ["sign", "verify"]) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(getAuthSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    usages
  );
  return key;
}

async function sign(data: string) {
  const key = await getHmacKey(["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return toBase64Url(new Uint8Array(signature));
}

async function verify(data: string, signature: string) {
  try {
    const key = await getHmacKey(["verify"]);
    const normalized = signature.replaceAll("-", "+").replaceAll("_", "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const signatureBytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
    return crypto.subtle.verify("HMAC", key, signatureBytes, new TextEncoder().encode(data));
  } catch {
    return false;
  }
}

export function getAuthSecret() {
  return process.env.AUTH_SECRET ?? "development-secret";
}

export async function createSessionToken(username: string) {
  const data = encodeJson({ username, ts: Date.now() });
  const signature = await sign(data);
  return `${data}.${signature}`;
}

export async function verifySessionToken(token?: string | null): Promise<SessionUser | null> {
  if (!token) return null;
  const [data, signature] = token.split(".");
  if (!data || !signature) return null;
  const ok = await verify(data, signature);
  if (!ok) return null;
  try {
    const parsed = JSON.parse(fromBase64Url(data)) as { username?: string };
    if (!parsed.username) return null;
    return { username: parsed.username };
  } catch {
    return null;
  }
}

export async function readSessionFromRequest(request: Request | NextRequest) {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const cookie = cookieHeader
    .split(";")
    .map((entry) => entry.trim())
    .find((entry) => entry.startsWith(`${COOKIE_NAME}=`));
  if (!cookie) return null;
  const token = cookie.slice(COOKIE_NAME.length + 1);
  return verifySessionToken(token);
}

export async function buildSessionCookie(username: string) {
  return `${COOKIE_NAME}=${await createSessionToken(username)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`;
}

export function buildClearedCookie() {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}
