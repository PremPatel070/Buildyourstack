/** Map common tech display names → Simple Icons slugs (cdn.simpleicons.org). */
const SLUG_BY_KEY: Record<string, string> = {
  "next.js": "nextdotjs",
  nextjs: "nextdotjs",
  next: "nextdotjs",
  react: "react",
  "react.js": "react",
  "vue.js": "vuedotjs",
  vue: "vuedotjs",
  nuxt: "nuxtdotjs",
  "nuxt.js": "nuxtdotjs",
  angular: "angular",
  svelte: "svelte",
  "sveltekit": "svelte",
  solid: "solid",
  "solid.js": "solid",
  remix: "remix",
  astro: "astro",
  gatsby: "gatsby",
  typescript: "typescript",
  javascript: "javascript",
  node: "nodedotjs",
  "node.js": "nodedotjs",
  express: "express",
  "express.js": "express",
  nestjs: "nestjs",
  nest: "nestjs",
  fastapi: "fastapi",
  django: "django",
  flask: "flask",
  rails: "rubyonrails",
  "ruby on rails": "rubyonrails",
  laravel: "laravel",
  spring: "spring",
  "spring boot": "springboot",
  go: "go",
  golang: "go",
  rust: "rust",
  python: "python",
  java: "openjdk",
  kotlin: "kotlin",
  "c#": "csharp",
  csharp: "csharp",
  ".net": "dotnet",
  dotnet: "dotnet",
  php: "php",
  ruby: "ruby",
  postgresql: "postgresql",
  postgres: "postgresql",
  mysql: "mysql",
  mariadb: "mariadb",
  mongodb: "mongodb",
  redis: "redis",
  sqlite: "sqlite",
  supabase: "supabase",
  firebase: "firebase",
  planetscale: "planetscale",
  neon: "neon",
  prisma: "prisma",
  drizzle: "drizzle",
  graphql: "graphql",
  apollo: "apollographql",
  trpc: "trpc",
  vercel: "vercel",
  netlify: "netlify",
  railway: "railway",
  render: "render",
  fly: "flydotio",
  "fly.io": "flydotio",
  aws: "amazonwebservices",
  "amazon web services": "amazonwebservices",
  gcp: "googlecloud",
  "google cloud": "googlecloud",
  azure: "microsoftazure",
  docker: "docker",
  kubernetes: "kubernetes",
  terraform: "terraform",
  clerk: "clerk",
  auth0: "auth0",
  "nextauth": "auth0",
  "next-auth": "auth0",
  lucia: "lucia",
  stripe: "stripe",
  paypal: "paypal",
  tailwind: "tailwindcss",
  "tailwind css": "tailwindcss",
  "shadcn/ui": "shadcnui",
  shadcn: "shadcnui",
  "framer motion": "framer",
  motion: "framer",
  zustand: "react",
  redux: "redux",
  vitest: "vitest",
  jest: "jest",
  playwright: "playwright",
  cypress: "cypress",
  openai: "openai",
  anthropic: "anthropic",
  gemini: "googlegemini",
  "google gemini": "googlegemini",
  pinecone: "pinecone",
  elasticsearch: "elasticsearch",
  meilisearch: "meilisearch",
  algolia: "algolia",
  cloudinary: "cloudinary",
  "aws s3": "amazons3",
  s3: "amazons3",
  resend: "resend",
  sendgrid: "sendgrid",
  posthog: "posthog",
  mixpanel: "mixpanel",
  sentry: "sentry",
  flutter: "flutter",
  "react native": "react",
  expo: "expo",
  electron: "electron",
  tauri: "tauri",
  vite: "vite",
  webpack: "webpack",
  bun: "bun",
  deno: "deno",
  hono: "hono",
  t3: "t3",
  "t3 stack": "t3",
};

function normalizeKey(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[™®]/g, "")
    .replace(/\s+/g, " ");
}

export function resolveSimpleIconSlug(name: string): string | null {
  const key = normalizeKey(name);
  if (SLUG_BY_KEY[key]) return SLUG_BY_KEY[key];

  // Try without parenthetical suffixes: "PostgreSQL (Neon)" → "postgresql"
  const bare = key.replace(/\s*[([].*$/, "").trim();
  if (bare && SLUG_BY_KEY[bare]) return SLUG_BY_KEY[bare];

  // Partial contains match for longer names
  for (const [k, slug] of Object.entries(SLUG_BY_KEY)) {
    if (k.length >= 3 && (key.includes(k) || bare.includes(k))) return slug;
  }
  return null;
}

export function domainFromUrl(url?: string): string | null {
  if (!url) return null;
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    return host || null;
  } catch {
    return null;
  }
}

export function techLogoCandidates(name: string, docsUrl?: string): string[] {
  const urls: string[] = [];
  const slug = resolveSimpleIconSlug(name);
  if (slug) urls.push(`https://cdn.simpleicons.org/${slug}`);

  const domain = domainFromUrl(docsUrl);
  if (domain) {
    urls.push(`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`);
  }
  return urls;
}

export function techInitials(name: string): string {
  const cleaned = name.replace(/[([].*$/, "").trim();
  const parts = cleaned.split(/[\s./+-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase() || "?";
}
