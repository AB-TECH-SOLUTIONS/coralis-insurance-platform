
import "server-only";

import { createHmac } from "node:crypto";
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;
const hashSecret = process.env.RATE_LIMIT_HASH_SECRET;

if (!url || !token || !hashSecret) {
  throw new Error("Configuration du Rate Limiting incomplète.");
}

const redis = new Redis({ url, token });

const limiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "15 m"),
  prefix: "coralis:public-requests",
  analytics: false,
});

export async function checkPublicRequestLimit(ip: string) {
  const identifier = createHmac("sha256", hashSecret!)
    .update(ip)
    .digest("hex");

  return limiter.limit(identifier);
}
