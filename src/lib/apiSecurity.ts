import { NextRequest, NextResponse } from "next/server";
import {
  RATE_LIMITS,
  checkRateLimit,
  getClientIp,
  type ThrottleResult,
} from "@/lib/throttle";

export const FILE_CONTEXT_MAX_CHARS = 12_000;
export const JSON_BODY_MAX_BYTES = 256 * 1024; // 256KB
export const MULTIPART_MAX_BYTES = 2 * 1024 * 1024; // 2MB (matches extract)

type ContentKind = "json" | "multipart";

function parseOrigin(value: string | null): string | null {
  if (!value) return null;
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

function allowedOrigins(req: NextRequest): Set<string> {
  const origins = new Set<string>();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (appUrl) {
    const o = parseOrigin(appUrl);
    if (o) origins.add(o);
  }
  // Same deployment host
  origins.add(req.nextUrl.origin);

  if (process.env.NODE_ENV !== "production") {
    origins.add("http://localhost:3000");
    origins.add("http://127.0.0.1:3000");
    origins.add("http://localhost:3001");
    origins.add("http://127.0.0.1:3001");
  }
  return origins;
}

/**
 * Browser requests send Origin. Non-browser clients often omit it.
 * Reject cross-site browser posts; allow same-origin and missing Origin
 * (server-to-server / curl) so local tooling still works.
 */
export function isOriginAllowed(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const parsed = parseOrigin(origin);
  if (!parsed) return false;
  return allowedOrigins(req).has(parsed);
}

export function contentTypeMatches(
  req: NextRequest,
  kind: ContentKind,
): boolean {
  const raw = req.headers.get("content-type") || "";
  if (kind === "json") return raw.toLowerCase().includes("application/json");
  if (kind === "multipart") return raw.toLowerCase().includes("multipart/form-data");
  return false;
}

export function contentLengthOk(req: NextRequest, maxBytes: number): boolean {
  const raw = req.headers.get("content-length");
  if (!raw) return true; // chunked / unknown — validate after read
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return false;
  return n <= maxBytes;
}

export function clampFileContext(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, FILE_CONTEXT_MAX_CHARS);
}

export function rateLimitHeaders(result: ThrottleResult): HeadersInit {
  const headers: Record<string, string> = {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
  };
  if (!result.allowed && result.retryAfterSec > 0) {
    headers["Retry-After"] = String(result.retryAfterSec);
  }
  return headers;
}

export function tooManyRequests(result: ThrottleResult) {
  return NextResponse.json(
    {
      error: "high_demand",
      message: "High demand right now. Please try again in a minute.",
    },
    { status: 429, headers: rateLimitHeaders(result) },
  );
}

export function forbidden(message = "Request not allowed from this origin.") {
  return NextResponse.json({ error: "forbidden", message }, { status: 403 });
}

export function badRequest(error: string, message: string, extra?: object) {
  return NextResponse.json({ error, message, ...extra }, { status: 400 });
}

export function safeServerError(route: string, err: unknown) {
  console.error(`[${route}]`, err);
  return NextResponse.json(
    {
      error: "server_error",
      message: "Something went wrong. Please try again.",
    },
    { status: 500 },
  );
}

export type ApiGuardOk = {
  ok: true;
  ip: string;
  global: ThrottleResult;
  route: ThrottleResult;
};

export type ApiGuardFail = {
  ok: false;
  response: NextResponse;
};

/**
 * Shared front-door checks for costly API routes.
 */
export function assertApiGuard(
  req: NextRequest,
  opts: {
    route: "recommend" | "extract";
    content: ContentKind;
    maxBytes: number;
  },
): ApiGuardOk | ApiGuardFail {
  if (!isOriginAllowed(req)) {
    return { ok: false, response: forbidden() };
  }

  if (!contentTypeMatches(req, opts.content)) {
    return {
      ok: false,
      response: badRequest(
        "bad_content_type",
        opts.content === "json"
          ? "Expected Content-Type: application/json"
          : "Expected Content-Type: multipart/form-data",
      ),
    };
  }

  if (!contentLengthOk(req, opts.maxBytes)) {
    return {
      ok: false,
      response: badRequest("too_large", "Request body is too large."),
    };
  }

  const ip = getClientIp(req.headers);
  const global = checkRateLimit(
    `api:${ip}`,
    RATE_LIMITS.apiGlobal.limit,
    RATE_LIMITS.apiGlobal.windowMs,
  );
  if (!global.allowed) {
    return { ok: false, response: tooManyRequests(global) };
  }

  const preset = RATE_LIMITS[opts.route];
  const route = checkRateLimit(
    `${opts.route}:${ip}`,
    preset.limit,
    preset.windowMs,
  );
  if (!route.allowed) {
    return { ok: false, response: tooManyRequests(route) };
  }

  return { ok: true, ip, global, route };
}

/** PDF magic bytes */
export function looksLikePdf(buffer: Buffer): boolean {
  if (buffer.length < 5) return false;
  return buffer.subarray(0, 5).toString("utf-8") === "%PDF-";
}
