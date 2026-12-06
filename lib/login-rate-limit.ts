import { createHash } from "crypto";
import { getCollection } from "./mongodb";

/**
 * Failed-login throttling, stored in MongoDB so it holds across Vercel's serverless
 * instances (an in-memory counter would reset on every cold start).
 * After MAX_FAILURES wrong attempts from the same IP within WINDOW_MS, that IP is
 * locked out until the window expires.
 */
const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;

type Attempt = { _id: string; failures: number; expiresAt: Date };

let indexReady: Promise<unknown> | null = null;

async function attempts() {
  const col = await getCollection<Attempt>("login_attempts");
  // Mongo deletes the document by itself once expiresAt has passed.
  indexReady ??= col.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }).catch(() => (indexReady = null));
  await indexReady;
  return col;
}

/** The IP is hashed: no raw addresses are stored. */
const keyFor = (ip: string) => createHash("sha256").update(`login:${ip}`).digest("hex");

export function clientIp(headers: Record<string, string | string[] | undefined> | undefined): string {
  // On Vercel both headers are set by the platform from the real connection, not by the client.
  const raw = headers?.["x-real-ip"] ?? headers?.["x-forwarded-for"];
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value?.split(",")[0]?.trim() || "unknown";
}

export async function isLockedOut(ip: string): Promise<boolean> {
  const doc = await (await attempts()).findOne({ _id: keyFor(ip) });
  return !!doc && doc.failures >= MAX_FAILURES && doc.expiresAt > new Date();
}

export async function recordFailure(ip: string): Promise<void> {
  const col = await attempts();
  const _id = keyFor(ip);
  const now = new Date();
  const existing = await col.findOne({ _id });
  if (!existing || existing.expiresAt <= now) {
    await col.replaceOne({ _id }, { failures: 1, expiresAt: new Date(now.getTime() + WINDOW_MS) }, { upsert: true });
  } else {
    await col.updateOne({ _id }, { $inc: { failures: 1 } });
  }
}

export async function clearFailures(ip: string): Promise<void> {
  await (await attempts()).deleteOne({ _id: keyFor(ip) });
}
