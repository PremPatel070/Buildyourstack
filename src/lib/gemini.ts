import { GoogleGenAI } from "@google/genai";
import { QUESTIONS } from "@/lib/questions";
import type { AnswersPayload } from "@/lib/schema";
import {
  EXTRACT_JSON_SCHEMA,
  RECOMMENDATION_JSON_SCHEMA,
  extractResponseSchema,
  recommendationSchema,
  type ExtractResponse,
  type Recommendation,
} from "@/lib/schema";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  return new GoogleGenAI({ apiKey });
}

function formatAnswers(answers: AnswersPayload): string {
  return QUESTIONS.map((q) => {
    const raw = answers[q.id];
    let display: string;
    if (raw === undefined || raw === null || raw === "" || (Array.isArray(raw) && raw.length === 0)) {
      display = "no preference / skipped";
    } else if (Array.isArray(raw)) {
      display = raw
        .map((id) => q.options?.find((o) => o.id === id)?.label ?? id)
        .join(", ");
    } else if (q.type === "single") {
      display = q.options?.find((o) => o.id === raw)?.label ?? raw;
    } else {
      display = raw;
    }
    return `- ${q.title} (${q.id}): ${display}`;
  }).join("\n");
}

const SYSTEM_RECOMMEND = `You are a senior staff engineer advising professionals on technology choices.
Recommend a practical, modern tech stack based on the project answers.
Rules:
- Prefer proven, well-documented tools over trendy or niche ones unless justified.
- Respect existing skills when stated; only diverge with a clear reason.
- Include only relevant categories (Frontend, Backend, Database, Hosting/Deploy, Auth, Storage, Other services).
- For each category: one primary pick with a concise reason and 1-2 alternatives with when-to-choose notes.
- Include real official documentation URLs when possible.
- Be specific (e.g. "Next.js 15 App Router" not just "React").
- Match budget and timeline constraints.
- Do not pad with fluff. Professional tone.`;

export async function generateRecommendation(
  answers: AnswersPayload,
  fileContext?: string,
): Promise<Recommendation> {
  const ai = getClient();
  const userPrompt = [
    "Project answers:",
    formatAnswers(answers),
    fileContext
      ? `\nAdditional project description from uploaded file:\n${fileContext.slice(0, 12000)}`
      : "",
    "\nProduce a structured tech stack recommendation.",
  ]
    .filter(Boolean)
    .join("\n");

  const response = await callWithRetry(() =>
    ai.models.generateContent({
      model: MODEL,
      contents: userPrompt,
      config: {
        systemInstruction: SYSTEM_RECOMMEND,
        responseMimeType: "application/json",
        responseJsonSchema: RECOMMENDATION_JSON_SCHEMA,
        temperature: 0.4,
      },
    }),
  );

  const text = response.text;
  if (!text) throw new Error("Empty response from Gemini");
  const parsed = JSON.parse(text);
  return recommendationSchema.parse(parsed);
}

function questionCatalogForExtract(): string {
  return QUESTIONS.map((q) => {
    const opts =
      q.options?.map((o) => `    - ${o.id}: ${o.label}`).join("\n") ?? "    (free text)";
    return `- id: ${q.id}\n  title: ${q.title}\n  type: ${q.type}\n  required: ${q.required}\n  options:\n${opts}`;
  }).join("\n");
}

const SYSTEM_EXTRACT = `You extract structured project answers from a document for a tech-stack recommendation wizard.
Only fill answers you can confidently infer. Use option ids exactly as listed for single/multi questions.
For multi-select, return arrays of option ids.
Put every required question you cannot confidently answer into remainingQuestionIds.
Also include optional question ids that would still help if unclear.
Do not invent details that are not supported by the document.`;

export async function extractFromDocument(
  fileText: string,
  mimeType: string,
  fileBase64?: string,
): Promise<ExtractResponse> {
  const ai = getClient();

  const textPrompt = [
    "Question catalog:",
    questionCatalogForExtract(),
    "",
    "Extract answers from the following project description.",
    "Return structured JSON matching the schema.",
  ].join("\n");

  // PDF: send as inline binary part; text/md: include in prompt
  const isPdf = mimeType === "application/pdf" && fileBase64;

  const contents = isPdf
    ? [
        {
          role: "user" as const,
          parts: [
            { text: textPrompt },
            {
              inlineData: {
                mimeType: "application/pdf",
                data: fileBase64,
              },
            },
          ],
        },
      ]
    : `${textPrompt}\n\n--- DOCUMENT ---\n${fileText.slice(0, 40000)}`;

  const response = await callWithRetry(() =>
    ai.models.generateContent({
      model: MODEL,
      contents,
      config: {
        systemInstruction: SYSTEM_EXTRACT,
        responseMimeType: "application/json",
        responseJsonSchema: EXTRACT_JSON_SCHEMA,
        temperature: 0.2,
      },
    }),
  );

  const text = response.text;
  if (!text) throw new Error("Empty response from Gemini");
  const parsed = JSON.parse(text);
  return extractResponseSchema.parse(parsed);
}

async function callWithRetry<T>(fn: () => Promise<T>, attempts = 3): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const message = err instanceof Error ? err.message : String(err);
      const isRateLimit =
        message.includes("429") ||
        message.toLowerCase().includes("rate") ||
        message.toLowerCase().includes("quota") ||
        message.toLowerCase().includes("resource_exhausted");
      if (!isRateLimit || i === attempts - 1) throw err;
      await sleep(800 * Math.pow(2, i));
    }
  }
  throw lastError;
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export function isRateLimitError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  return (
    message.includes("429") ||
    message.toLowerCase().includes("rate") ||
    message.toLowerCase().includes("quota") ||
    message.toLowerCase().includes("resource_exhausted")
  );
}
