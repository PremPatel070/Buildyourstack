import { NextRequest, NextResponse } from "next/server";
import { generateRecommendation, isRateLimitError } from "@/lib/gemini";
import { answersSchema } from "@/lib/schema";
import {
  JSON_BODY_MAX_BYTES,
  assertApiGuard,
  badRequest,
  clampFileContext,
  rateLimitHeaders,
  safeServerError,
  tooManyRequests,
} from "@/lib/apiSecurity";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const guard = assertApiGuard(req, {
    route: "recommend",
    content: "json",
    maxBytes: JSON_BODY_MAX_BYTES,
  });
  if (!guard.ok) return guard.response;

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "config", message: "Service is temporarily unavailable." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return badRequest("invalid_json", "Invalid JSON body.");
  }

  const answersRaw =
    typeof body === "object" && body && "answers" in body
      ? (body as { answers: unknown }).answers
      : body;

  const parsed = answersSchema.safeParse(answersRaw);
  if (!parsed.success) {
    return badRequest("validation", "Invalid answers payload.", {
      details: parsed.error.flatten(),
    });
  }

  let fileContext = clampFileContext(
    typeof body === "object" && body && "fileContext" in body
      ? (body as { fileContext?: unknown }).fileContext
      : undefined,
  );

  try {
    const result = await generateRecommendation(parsed.data, fileContext);
    return NextResponse.json(result, {
      headers: rateLimitHeaders(guard.route),
    });
  } catch (err) {
    if (isRateLimitError(err)) {
      return tooManyRequests({
        allowed: false,
        remaining: 0,
        retryAfterSec: 60,
        limit: guard.route.limit,
      });
    }
    return safeServerError("recommend", err);
  }
}
