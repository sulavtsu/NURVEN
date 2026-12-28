import { createHash, randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

type RateRecord = { count: number; resetAt: number };
const globalForRateLimit = globalThis as typeof globalThis & { submissionRateLimit?: Map<string, RateRecord> };
const rateLimit = globalForRateLimit.submissionRateLimit ??= new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 5;
const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;
const sharedRateLimiter = upstashUrl && upstashToken
  ? new Ratelimit({
      redis: new Redis({ url: upstashUrl, token: upstashToken }),
      limiter: Ratelimit.slidingWindow(MAX_REQUESTS, "15 m"),
      prefix: "nuvren:submission",
      analytics: false,
    })
  : null;

export function requestKey(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const address = forwarded || request.headers.get("x-real-ip") || "unknown";
  return createHash("sha256").update(address).digest("hex");
}

export async function checkRateLimit(key: string): Promise<"allowed" | "limited" | "unavailable"> {
  if ((upstashUrl && !upstashToken) || (!upstashUrl && upstashToken)) return "unavailable";
  if (sharedRateLimiter) {
    try {
      const { success } = await sharedRateLimiter.limit(key);
      return success ? "allowed" : "limited";
    } catch (error) {
      console.error("Shared rate limiter is unavailable", error);
      return "unavailable";
    }
  }
  if (process.env.NODE_ENV === "production") return "unavailable";

  const now = Date.now();
  const current = rateLimit.get(key);
  if (!current || current.resetAt <= now) {
    rateLimit.set(key, { count: 1, resetAt: now + WINDOW_MS });
    if (rateLimit.size > 10_000) {
      for (const [storedKey, record] of rateLimit) if (record.resetAt <= now) rateLimit.delete(storedKey);
    }
    return "allowed";
  }
  if (current.count >= MAX_REQUESTS) return "limited";
  current.count += 1;
  return "allowed";
}

export function cleanText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0, maxLength);
}

export function validEmail(value: string) {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function sendNotification(subject: string, text: string, replyTo?: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !from || !to) return false;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, text, ...(replyTo ? { reply_to: replyTo } : {}) }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    console.error("Email provider rejected a notification", { status: response.status });
    return false;
  }
  return true;
}

export async function uploadPrivateCv(file: File) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_CV_BUCKET || "applications";
  if (!url || !key) return null;

  const extension = file.type === "application/pdf" ? "pdf" : "docx";
  const path = `${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${extension}`;
  const endpoint = `${url.replace(/\/+$/, "")}/storage/v1/object/${encodeURIComponent(bucket)}/${path}`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, apikey: key, "Content-Type": file.type, "x-upsert": "false" },
    body: await file.arrayBuffer(),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    console.error("Private CV storage rejected an upload", { status: response.status });
    return false;
  }
  return path;
}

export async function deletePrivateCv(path: string) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_CV_BUCKET || "applications";
  if (!url || !key) return false;
  const endpoint = `${url.replace(/\/+$/, "")}/storage/v1/object/${encodeURIComponent(bucket)}/${path}`;
  try {
    const response = await fetch(endpoint, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${key}`, apikey: key },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      console.error("Private CV cleanup failed", { status: response.status });
      return false;
    }
    return true;
  } catch (error) {
    console.error("Private CV cleanup request failed", error);
    return false;
  }
}
