export type QuestionType = "single" | "multi" | "text";

export type QuestionOption = {
  id: string;
  label: string;
  description?: string;
};

export type Question = {
  id: string;
  title: string;
  subtitle?: string;
  type: QuestionType;
  required: boolean;
  placeholder?: string;
  options?: QuestionOption[];
  maxLength?: number;
  /**
   * cards = square chooser (few descriptive choices)
   * chips = compact wrap (many multi-select signals)
   * list = tight vertical rows (short labels, little copy)
   * auto = pick from the above by option shape
   */
  presentation?: "cards" | "chips" | "list" | "auto";
};

export const QUESTIONS: Question[] = [
  {
    id: "projectType",
    title: "What are you building?",
    subtitle: "Pick the closest match. This shapes the whole recommendation.",
    type: "single",
    required: true,
    options: [
      { id: "webapp", label: "Web application", description: "Interactive product in the browser" },
      { id: "website", label: "Website / landing page", description: "Marketing site, portfolio, brochure" },
      { id: "mobile", label: "Mobile app", description: "iOS, Android, or both" },
      { id: "api", label: "API / backend service", description: "Services, workers, microservices" },
      { id: "desktop", label: "Desktop application", description: "Native or cross-platform desktop" },
      { id: "cli", label: "CLI / developer tool", description: "Command-line utilities and tooling" },
      { id: "game", label: "Game", description: "Browser, mobile, or desktop game" },
      { id: "other", label: "Something else", description: "We'll adapt from your description" },
    ],
  },
  {
    id: "description",
    title: "Describe it in a sentence",
    subtitle: "What problem does it solve, and who uses it?",
    type: "text",
    required: true,
    placeholder: "e.g. A booking platform for independent fitness trainers and their clients",
    maxLength: 500,
  },
  {
    id: "scale",
    title: "Who is it for, and at what scale?",
    subtitle: "Honesty here beats optimism. It changes architecture choices.",
    type: "single",
    required: true,
    options: [
      { id: "side", label: "Personal / side project", description: "Learning, portfolio, hobby" },
      { id: "mvp", label: "Startup MVP", description: "Validate quickly, iterate often" },
      { id: "internal", label: "Internal tool", description: "Team or company use" },
      { id: "production", label: "High-scale production", description: "Reliability and growth matter now" },
    ],
  },
  {
    id: "team",
    title: "Team size and experience",
    subtitle: "We'll bias toward stacks your team can ship and maintain.",
    type: "single",
    required: true,
    options: [
      { id: "solo-beginner", label: "Solo · beginner", description: "Learning as you build" },
      { id: "solo-experienced", label: "Solo · experienced", description: "Comfortable shipping alone" },
      { id: "small-mixed", label: "Small team · mixed levels", description: "2–5 people, varied experience" },
      { id: "small-senior", label: "Small team · senior", description: "2–5 people, strong skills" },
      { id: "larger", label: "Larger team", description: "6+ people or multiple squads" },
    ],
  },
  {
    id: "knownStack",
    title: "What do you already know?",
    subtitle:
      "Pick the ecosystems you’re fluent in. Fewer clear signals beat a long checklist — we’ll bias toward what you can ship.",
    type: "multi",
    required: false,
    presentation: "cards",
    options: [
      {
        id: "javascript",
        label: "JavaScript / TypeScript",
        description: "Node, React, Next.js, and the wider JS stack",
      },
      {
        id: "python",
        label: "Python",
        description: "APIs, scripting, data, and AI tooling",
      },
      {
        id: "java",
        label: "Java / Kotlin",
        description: "JVM backends and Android",
      },
      {
        id: "csharp",
        label: "C# / .NET",
        description: "Microsoft and cross-platform .NET",
      },
      {
        id: "go",
        label: "Go",
        description: "APIs, CLIs, cloud-native services",
      },
      {
        id: "rust",
        label: "Rust",
        description: "Systems and performance-critical work",
      },
      {
        id: "mobile",
        label: "Mobile (Flutter / RN)",
        description: "Cross-platform app experience",
      },
      {
        id: "none",
        label: "No strong preference",
        description: "Recommend the best fit for the project",
      },
    ],
  },
  {
    id: "features",
    title: "Which capabilities matter?",
    subtitle: "Select everything you expect to need. Skip if unsure.",
    type: "multi",
    required: false,
    presentation: "chips",
    options: [
      { id: "auth", label: "Authentication / users" },
      { id: "realtime", label: "Realtime / chat / live updates" },
      { id: "payments", label: "Payments / billing" },
      { id: "storage", label: "File / media storage" },
      { id: "ai", label: "AI / LLM features" },
      { id: "search", label: "Full-text search" },
      { id: "offline", label: "Offline support" },
      { id: "admin", label: "Admin panel / CMS" },
      { id: "email", label: "Transactional email" },
      { id: "analytics", label: "Analytics / events" },
    ],
  },
  {
    id: "dataShape",
    title: "What does your data look like?",
    subtitle: "Optional. Helps choose databases and storage.",
    type: "single",
    required: false,
    options: [
      { id: "relational", label: "Relational / structured", description: "Tables, joins, clear entities" },
      { id: "documents", label: "Documents / flexible", description: "JSON-like, evolving schemas" },
      { id: "static", label: "Mostly static content", description: "Pages, markdown, little mutable state" },
      { id: "media", label: "Heavy media", description: "Images, video, large files" },
      { id: "unsure", label: "Not sure yet" },
    ],
  },
  {
    id: "budget",
    title: "What's the budget for services?",
    subtitle: "Hosting, databases, third-party APIs.",
    type: "single",
    required: false,
    options: [
      { id: "free", label: "Free tier only", description: "Minimize paid services" },
      { id: "low", label: "Low monthly spend", description: "Comfortable under ~$50–100/mo" },
      { id: "flexible", label: "Flexible", description: "Pay for the right tools" },
    ],
  },
  {
    id: "timeline",
    title: "What's the timeline?",
    subtitle: "Faster timelines favor mature, well-documented stacks.",
    type: "single",
    required: false,
    presentation: "list",
    options: [
      { id: "weekend", label: "Weekend / few days" },
      { id: "weeks", label: "A few weeks" },
      { id: "months", label: "A few months" },
      { id: "ongoing", label: "Ongoing product" },
    ],
  },
  {
    id: "hosting",
    title: "Hosting preference?",
    subtitle: "Optional. Skip if you don't care yet.",
    type: "single",
    required: false,
    options: [
      { id: "managed", label: "Managed / serverless", description: "Vercel, Railway, Fly, cloud PaaS" },
      { id: "vps", label: "Own VPS / containers", description: "Docker, Kubernetes, bare metal" },
      { id: "none", label: "No preference" },
    ],
  },
  {
    id: "extra",
    title: "Anything else that matters?",
    subtitle: "Constraints, compliance, must-use tools, or deal-breakers.",
    type: "text",
    required: false,
    placeholder: "e.g. Must run on AWS, need SOC2-friendly vendors, avoid vendor lock-in…",
    maxLength: 800,
  },
];

export const MILESTONE_COPY: Record<number, string> = {
  0: "Let's get the basics right",
  2: "Building a clear picture",
  4: "Your stack is taking shape",
  6: "Narrowing the options",
  8: "Almost there",
  10: "Your stack is almost ready",
};

export function getMilestoneCopy(stepIndex: number, total: number): string {
  const ratio = stepIndex / Math.max(total - 1, 1);
  if (ratio >= 0.85) return "Your stack is almost ready";
  if (ratio >= 0.7) return "Almost there";
  if (ratio >= 0.5) return "Narrowing the options";
  if (ratio >= 0.35) return "Your stack is taking shape";
  if (ratio >= 0.15) return "Building a clear picture";
  return "Let's get the basics right";
}

export type Answers = Record<string, string | string[]>;

export function isAnswerComplete(question: Question, value: string | string[] | undefined): boolean {
  if (!question.required) return true;
  if (value === undefined || value === null) return false;
  if (Array.isArray(value)) return value.length > 0;
  return value.trim().length > 0;
}
