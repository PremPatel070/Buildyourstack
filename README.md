# BuildYourStack

Tech stack recommendations for professionals.

Answer a short guided questionnaire — or upload a project brief — and get a clear, categorized stack with reasoning.

## Setup

1. Install dependencies (already done if you followed the scaffold):

```bash
npm install
```

2. Create `.env.local` in the project root:

```env
GEMINI_API_KEY=your_google_ai_studio_key
# optional — defaults to gemini-2.5-flash
GEMINI_MODEL=gemini-2.5-flash
```

Get a free key at [Google AI Studio](https://aistudio.google.com/apikey).

3. Run the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Flows

- **Build my stack** → `/build` — animated step-by-step questions → Gemini recommendation → `/results`
- **Upload** → `/upload` — `.txt` / `.md` / `.pdf` → extract answers → shortened wizard → results

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Motion for wizard transitions
- `@google/genai` with structured JSON output
- Zod for validation

## Notes

- The API key stays server-side (`/api/recommend`, `/api/extract`).
- Free-tier Gemini Flash rate limits apply; the UI surfaces a friendly retry message on 429.
