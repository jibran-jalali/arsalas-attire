import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const ADMIN_COOKIE_NAME = "arsalas_admin_session";
const MAX_AGE_SECONDS = 60 * 60 * 8;

function b64(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function fromB64(input: string): string {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  return Buffer.from(padded, "base64").toString("utf8");
}

function secret() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) throw new Error("Missing admin credentials");
  return `${username}:${password}`;
}

function sign(payload: string): string {
  return b64(crypto.createHmac("sha256", secret()).update(payload).digest());
}

function createToken() {
  const username = process.env.ADMIN_USERNAME || "";
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS;
  const payload = JSON.stringify({ username, exp });
  return `${b64(payload)}.${sign(payload)}`;
}

function verifyToken(token?: string): boolean {
  if (!token) return false;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return false;
  const payload = fromB64(encoded);
  if (sign(payload) !== signature) return false;
  let parsed: { username?: string; exp?: number } = {};
  try {
    parsed = JSON.parse(payload) as { username?: string; exp?: number };
  } catch {
    return false;
  }
  const username = parsed.username;
  const exp = Number(parsed.exp);
  if (!username || Number.isNaN(exp)) return false;
  if (username !== process.env.ADMIN_USERNAME) return false;
  return exp > Math.floor(Date.now() / 1000);
}

export async function createAdminSession() {
  const store = await cookies();
  store.set(ADMIN_COOKIE_NAME, createToken(), getAdminCookieOptions());
}

export async function clearAdminSession() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE_NAME);
}

export async function requireAdmin() {
  const store = await cookies();
  if (!verifyToken(store.get(ADMIN_COOKIE_NAME)?.value)) {
    redirect("/admin/login");
  }
}

export function createAdminToken() {
  return createToken();
}

export function getAdminCookieOptions(secure = process.env.NODE_ENV === "production" && process.env.VERCEL === "1") {
  return {
    httpOnly: true as const,
    secure,
    sameSite: "lax" as const,
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  };
}
