import crypto from "crypto";
import { z } from "zod";

export const linkSchema = z.object({
  title: z.string().min(2).max(120).optional(),
  niche: z.string().min(2).max(80).optional(),
  affSub2: z.string().max(120).optional(),
  destinationUrl: z
    .string()
    .url("Destination URL invalide")
    .max(2048)
    .refine((url) => /^https?:\/\//i.test(url), {
      message: "L'URL doit commencer par http:// ou https://"
    }),
  monetizationLevel: z.enum(["EASY", "MODERATE", "BEST"]).default("EASY")
});

export const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  captchaToken: z.string().optional().default("")
});

export function generateSlug(size = 6) {
  return crypto.randomBytes(size).toString("base64url").slice(0, size + 2);
}

export function estimateRevenue(clicks) {
  const ecpm = 6.5;
  return Number(((clicks / 1000) * ecpm).toFixed(4));
}

export function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || "0.0.0.0";
}

const bucket = new Map();

export function rateLimit(key, limit = 10, windowMs = 60_000) {
  const now = Date.now();
  const entry = bucket.get(key);

  if (!entry || now > entry.resetAt) {
    bucket.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }

  if (entry.count >= limit) {
    return { allowed: false, remaining: 0 };
  }

  entry.count += 1;
  return { allowed: true, remaining: limit - entry.count };
}

export async function verifyTurnstile(token, ip) {
  if (!process.env.TURNSTILE_SECRET_KEY) {
    return true;
  }

  if (!token) {
    return false;
  }

  const body = new URLSearchParams();
  body.append("secret", process.env.TURNSTILE_SECRET_KEY);
  body.append("response", token);
  body.append("remoteip", ip);

  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body
  });

  if (!response.ok) {
    return false;
  }

  const result = await response.json();
  return Boolean(result.success);
}
