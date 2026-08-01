import { NextRequest, NextResponse } from "next/server";
import { extractFromDocument, isRateLimitError } from "@/lib/gemini";
import { QUESTIONS } from "@/lib/questions";
import {
  FILE_CONTEXT_MAX_CHARS,
  MULTIPART_MAX_BYTES,
  assertApiGuard,
  badRequest,
  looksLikePdf,
  rateLimitHeaders,
  safeServerError,
  tooManyRequests,
} from "@/lib/apiSecurity";

export const runtime = "nodejs";
export const maxDuration = 60;

const ALLOWED = new Set([
  "text/plain",
  "text/markdown",
  "application/pdf",
  "application/octet-stream",
]);

const MAX_BYTES = MULTIPART_MAX_BYTES;
const MAX_TEXT_CHARS = FILE_CONTEXT_MAX_CHARS;

export async function POST(req: NextRequest) {
  const guard = assertApiGuard(req, {
    route: "extract",
    content: "multipart",
    maxBytes: MAX_BYTES + 64 * 1024, // file + multipart overhead
  });
  if (!guard.ok) return guard.response;

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "config", message: "Service is temporarily unavailable." },
      { status: 503 },
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return badRequest("invalid_form", "Expected multipart form data.");
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return badRequest("missing_file", "Please upload a file.");
  }

  if (file.size > MAX_BYTES) {
    return badRequest("too_large", "File must be under 2MB.");
  }

  const name = file.name.toLowerCase();
  const extOk =
    name.endsWith(".txt") || name.endsWith(".md") || name.endsWith(".pdf");
  if (!extOk) {
    return badRequest("bad_type", "Supported formats: .txt, .md, .pdf");
  }

  const mime =
    file.type ||
    (name.endsWith(".pdf")
      ? "application/pdf"
      : name.endsWith(".md")
        ? "text/markdown"
        : "text/plain");

  if (!ALLOWED.has(mime) && !extOk) {
    return badRequest("bad_type", "Unsupported file type.");
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const isPdf = name.endsWith(".pdf") || mime === "application/pdf";

    if (isPdf && !looksLikePdf(buffer)) {
      return badRequest(
        "bad_type",
        "File does not look like a valid PDF.",
      );
    }

    let fileText = "";
    let fileBase64: string | undefined;

    if (isPdf) {
      fileBase64 = buffer.toString("base64");
      fileText = "";
    } else {
      fileText = buffer.toString("utf-8");
      if (!fileText.trim()) {
        return badRequest("empty", "The file appears to be empty.");
      }
      if (fileText.length > MAX_TEXT_CHARS * 2) {
        // Soft cap before sending to model; still truncate context returned
        fileText = fileText.slice(0, MAX_TEXT_CHARS * 2);
      }
    }

    const result = await extractFromDocument(
      fileText,
      isPdf ? "application/pdf" : mime,
      fileBase64,
    );

    const requiredIds = QUESTIONS.filter((q) => q.required).map((q) => q.id);
    const filled = new Set(Object.keys(result.answers));
    const remaining = new Set(result.remainingQuestionIds);

    for (const id of requiredIds) {
      const val = result.answers[id];
      const empty =
        val === undefined ||
        val === "" ||
        (Array.isArray(val) && val.length === 0);
      if (empty || !filled.has(id)) remaining.add(id);
    }

    return NextResponse.json(
      {
        answers: result.answers,
        remainingQuestionIds: Array.from(remaining),
        confidenceNotes: result.confidenceNotes,
        fileContext: isPdf
          ? "[PDF uploaded — details extracted above]"
          : fileText.slice(0, FILE_CONTEXT_MAX_CHARS),
      },
      { headers: rateLimitHeaders(guard.route) },
    );
  } catch (err) {
    if (isRateLimitError(err)) {
      return tooManyRequests({
        allowed: false,
        remaining: 0,
        retryAfterSec: 60,
        limit: guard.route.limit,
      });
    }
    return safeServerError("extract", err);
  }
}
