"use client";

import { motion } from "motion/react";
import { LandingCTAs } from "@/components/LandingCTAs";
import { StackLogoRow } from "@/components/StackLogoRow";
import {
  fadeUp,
  fadeUpTransition,
  featureStagger,
  staggerContainer,
} from "@/lib/motion";

const FEATURES = [
  {
    step: "01",
    title: "Guided questions",
    body: "Project type, scale, skills, features, budget, and timeline — skip what you don't need.",
  },
  {
    step: "02",
    title: "Or upload a brief",
    body: "Drop a .txt, .md, or .pdf. We pre-fill answers and ask only what's still unclear.",
  },
  {
    step: "03",
    title: "Get a clear stack",
    body: "Primary picks, alternatives with when-to-choose notes, learning tips, and watch-outs.",
  },
] as const;

const STAKES = [
  {
    title: "Rewrites burn months",
    body: "A stack that fights your product usually means rebuilding under deadline — not a fun refactor.",
  },
  {
    title: "Hiring follows the stack",
    body: "Obscure choices shrink the talent pool. Common, well-fit tools make teams easier to grow.",
  },
  {
    title: "Scale exposes early calls",
    body: "What feels fine at MVP can stall auth, data, or deploy when real traffic and edge cases arrive.",
  },
] as const;

const EXAMPLES = [
  {
    title: "B2B SaaS dashboard",
    fit: "Fast iteration, strong TypeScript hiring, predictable deploy path.",
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Vercel"],
  },
  {
    title: "Consumer mobile app",
    fit: "One codebase to iOS and Android without giving up a shared backend.",
    stack: ["React Native", "Expo", "TypeScript", "Supabase", "Firebase"],
  },
  {
    title: "AI / RAG product",
    fit: "Model-friendly services without forcing the entire UI into Python.",
    stack: ["Python", "FastAPI", "PostgreSQL", "Redis", "OpenAI"],
  },
  {
    title: "Marketplace platform",
    fit: "Payments and reliability first — novelty second.",
    stack: ["Next.js", "Node.js", "PostgreSQL", "Stripe", "Redis"],
  },
] as const;

export function HomeLanding() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 pb-24 pt-16 sm:px-8 sm:pt-24">
      {/* Hero */}
      <motion.div
        className="max-w-2xl"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <motion.p
          variants={fadeUp}
          transition={fadeUpTransition}
          className="text-sm font-medium uppercase tracking-[0.14em] text-accent"
        >
          Tech stack recommender
        </motion.p>
        <motion.h1
          variants={fadeUp}
          transition={fadeUpTransition}
          className="mt-4 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl sm:leading-[1.1]"
        >
          Choose the right stack for what you&apos;re actually building.
        </motion.h1>
        <motion.p
          variants={fadeUp}
          transition={fadeUpTransition}
          className="mt-6 max-w-xl text-lg leading-relaxed text-muted"
        >
          Answer a short set of questions. Get a practical stack with reasoning —
          not a trend list.
        </motion.p>

        <motion.div variants={fadeUp} transition={fadeUpTransition}>
          <LandingCTAs />
        </motion.div>
      </motion.div>

      {/* Steps — individual cards, atmosphere shows around */}
      <motion.div
        className="mt-20 grid gap-4 sm:grid-cols-3 sm:gap-5"
        variants={featureStagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-40px" }}
      >
        {FEATURES.map((item) => (
          <motion.div
            key={item.title}
            variants={fadeUp}
            transition={fadeUpTransition}
            className="rounded-xl border border-border bg-card/90 p-5 shadow-[0_1px_0_color-mix(in_srgb,var(--foreground)_4%,transparent)] backdrop-blur-sm"
          >
            <p className="font-mono text-xs tracking-wide text-accent">{item.step}</p>
            <h2 className="mt-2 text-[15px] font-semibold text-foreground">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Why it matters */}
      <section className="mt-24">
        <p className="text-sm font-medium uppercase tracking-[0.14em] text-accent">
          Why it matters
        </p>
        <h2 className="mt-3 max-w-xl text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          The wrong stack doesn&apos;t fail on day one. It fails when it&apos;s expensive
          to change.
        </h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-3 sm:gap-5">
          {STAKES.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-border/80 bg-accent-soft/60 p-5 backdrop-blur-sm"
            >
              <h3 className="text-[15px] font-semibold text-foreground">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Example fits — one contained card, same emphasis surface (not full-bleed) */}
      <section className="mt-24">
        <div className="home-card home-card--emphasis overflow-hidden rounded-2xl border border-border p-6 sm:p-8">
          <p className="text-sm font-medium uppercase tracking-[0.14em] text-accent">
            Example fits
          </p>
          <h2 className="mt-3 max-w-xl text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Different products need different defaults.
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
            These aren&apos;t prescriptions — they&apos;re the kind of grounded starting
            points BuildYourStack reasons toward from your constraints.
          </p>

          <ul className="mt-8 overflow-hidden rounded-xl border border-border bg-card/95">
            {EXAMPLES.map((example, i) => (
              <li
                key={example.title}
                className={`flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6 ${
                  i > 0 ? "border-t border-border" : ""
                }`}
              >
                <div className="min-w-0 max-w-md">
                  <h3 className="text-[15px] font-semibold text-foreground">
                    {example.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{example.fit}</p>
                </div>
                <StackLogoRow stack={example.stack} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Closing */}
      <div className="mt-16 flex flex-col items-start gap-4 rounded-xl border border-border bg-card/90 p-6 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <p className="max-w-md text-sm leading-relaxed text-muted">
          Your constraints are the input. The stack is the output. Start with the
          questionnaire — it takes a few minutes.
        </p>
        <LandingCTAs variant="inline" />
      </div>
    </main>
  );
}
