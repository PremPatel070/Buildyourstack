import { z } from "zod";

const answerValueSchema = z.union([
  z.string().max(2000),
  z.array(z.string().max(120)).max(40),
]);

/** Wizard answers — capped to block oversized / abusive payloads */
export const answersSchema = z
  .record(z.string().max(64), answerValueSchema)
  .superRefine((obj, ctx) => {
    if (Object.keys(obj).length > 40) {
      ctx.addIssue({
        code: "custom",
        message: "Too many answer keys.",
      });
    }
  });

export const techPickSchema = z.object({
  name: z.string(),
  url: z.string().optional().default(""),
  reason: z.string(),
});

export const categorySchema = z.object({
  name: z.string(),
  pick: techPickSchema,
  alternatives: z
    .array(
      z.object({
        name: z.string(),
        url: z.string().optional().default(""),
        whenToChoose: z.string(),
      }),
    )
    .default([]),
});

export const recommendationSchema = z.object({
  summary: z.string(),
  categories: z.array(categorySchema).min(1),
  learningNotes: z.array(z.string()).default([]),
  watchOuts: z.array(z.string()).default([]),
});

export type Recommendation = z.infer<typeof recommendationSchema>;
export type AnswersPayload = z.infer<typeof answersSchema>;

export const extractResponseSchema = z.object({
  answers: answersSchema,
  remainingQuestionIds: z.array(z.string()),
  confidenceNotes: z.string().optional().default(""),
});

export type ExtractResponse = z.infer<typeof extractResponseSchema>;

/** JSON Schema for Gemini structured output (recommend) */
export const RECOMMENDATION_JSON_SCHEMA = {
  type: "object",
  properties: {
    summary: {
      type: "string",
      description: "2-3 sentence overview of the recommended stack and why it fits.",
    },
    categories: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: {
            type: "string",
            description:
              "Category label e.g. Frontend, Backend, Database, Hosting, Auth, Storage, Other",
          },
          pick: {
            type: "object",
            properties: {
              name: { type: "string" },
              url: { type: "string", description: "Official docs or homepage URL" },
              reason: { type: "string", description: "One concise sentence why this pick" },
            },
            required: ["name", "url", "reason"],
          },
          alternatives: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: { type: "string" },
                url: { type: "string" },
                whenToChoose: {
                  type: "string",
                  description: "When someone should pick this instead",
                },
              },
              required: ["name", "url", "whenToChoose"],
            },
          },
        },
        required: ["name", "pick", "alternatives"],
      },
    },
    learningNotes: {
      type: "array",
      items: { type: "string" },
      description: "2-4 practical tips for getting started with this stack",
    },
    watchOuts: {
      type: "array",
      items: { type: "string" },
      description: "2-4 risks, costs, or traps to watch for",
    },
  },
  required: ["summary", "categories", "learningNotes", "watchOuts"],
} as const;

export const EXTRACT_JSON_SCHEMA = {
  type: "object",
  properties: {
    answers: {
      type: "object",
      description:
        "Map of question id to answer. Single-select: option id string. Multi-select: array of option ids. Text: free string. Only include ids you can confidently fill.",
      additionalProperties: {
        anyOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
      },
    },
    remainingQuestionIds: {
      type: "array",
      items: { type: "string" },
      description: "Question ids that still need user input (required unanswered + uncertain optional)",
    },
    confidenceNotes: {
      type: "string",
      description: "Brief note on what was inferred from the document",
    },
  },
  required: ["answers", "remainingQuestionIds", "confidenceNotes"],
} as const;
