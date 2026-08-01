"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const MESSAGES = [
  "Reading your constraints",
  "Weighing trade-offs",
  "Checking ecosystem fit",
  "Drafting recommendations",
  "Almost ready",
];

export function GeneratingScreen({ error, onRetry }: { error?: string | null; onRetry?: () => void }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (error) return;
    const t = setInterval(() => {
      setIdx((i) => (i + 1) % MESSAGES.length);
    }, 2200);
    return () => clearInterval(t);
  }, [error]);

  if (error) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-5 py-20 text-center">
        <p className="text-sm font-medium uppercase tracking-[0.12em] text-muted">Something went wrong</p>
        <h1 className="mt-3 max-w-md text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {error}
        </h1>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-8 rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
          >
            Try again
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-5 py-20 text-center">
      <div className="mb-8 h-[3px] w-40 overflow-hidden rounded-full bg-border">
        <div className="animate-pulse-bar h-full w-2/3 rounded-full bg-accent" />
      </div>
      <p className="text-sm font-medium uppercase tracking-[0.12em] text-muted">Generating</p>
      <div className="relative mt-3 h-10 w-full max-w-sm overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.p
            key={MESSAGES[idx]}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
            className="absolute inset-0 text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
          >
            {MESSAGES[idx]}
          </motion.p>
        </AnimatePresence>
      </div>
      <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">
        Building a stack that fits your constraints — not a generic list.
      </p>
    </div>
  );
}
