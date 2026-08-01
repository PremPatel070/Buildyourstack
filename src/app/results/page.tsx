"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { TechLogo } from "@/components/TechLogo";
import {
  clearBuildState,
  loadResult,
  recommendationToMarkdown,
} from "@/lib/store";
import type { Recommendation } from "@/lib/schema";

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden
      className={`h-5 w-5 shrink-0 text-muted transition-transform duration-200 ${
        open ? "rotate-180" : ""
      }`}
    >
      <path
        d="M5 7.5 10 12.5 15 7.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CategoryDetails({
  cat,
  open,
  onToggle,
}: {
  cat: Recommendation["categories"][number];
  open: boolean;
  onToggle: () => void;
}) {
  const panelId = useId();

  return (
    <article className="overflow-hidden rounded-xl border border-border bg-card">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-accent-soft/50 sm:px-5"
      >
        <TechLogo name={cat.pick.name} url={cat.pick.url} size="sm" />
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-medium uppercase tracking-[0.12em] text-muted">
            {cat.name}
          </span>
          <span className="mt-0.5 block truncate text-[15px] font-semibold tracking-tight text-foreground">
            {cat.pick.name}
          </span>
        </span>
        <Chevron open={open} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-border px-4 pb-5 pt-4 sm:px-5">
              <p className="text-[15px] leading-relaxed text-muted">{cat.pick.reason}</p>

              {cat.pick.url && (
                <a
                  href={cat.pick.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-accent underline-offset-2 hover:underline"
                >
                  Official docs
                  <span aria-hidden>↗</span>
                </a>
              )}

              {cat.alternatives.length > 0 && (
                <div className="mt-5 border-t border-border pt-4">
                  <p className="text-xs font-medium uppercase tracking-[0.1em] text-muted">
                    Alternatives
                  </p>
                  <ul className="mt-3 space-y-3">
                    {cat.alternatives.map((alt) => (
                      <li key={alt.name} className="flex gap-3">
                        <TechLogo name={alt.name} url={alt.url} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-x-2">
                            <span className="text-sm font-medium text-foreground">
                              {alt.name}
                            </span>
                            {alt.url && (
                              <a
                                href={alt.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-accent underline-offset-2 hover:underline"
                              >
                                Docs
                              </a>
                            )}
                          </div>
                          <p className="mt-0.5 text-sm leading-relaxed text-muted">
                            {alt.whenToChoose}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}

export default function ResultsPage() {
  const router = useRouter();
  const [result, setResult] = useState<Recommendation | null>(null);
  const [copied, setCopied] = useState(false);
  const [ready, setReady] = useState(false);
  const [openKey, setOpenKey] = useState<string | null>(null);

  useEffect(() => {
    const r = loadResult();
    setResult(r);
    setReady(true);
  }, []);

  const copyMarkdown = async () => {
    if (!result) return;
    const md = recommendationToMarkdown(result);
    await navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadMarkdown = () => {
    if (!result) return;
    const md = recommendationToMarkdown(result);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "buildyourstack.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  const startOver = () => {
    clearBuildState();
    sessionStorage.removeItem("bys_file_context");
    router.push("/");
  };

  const toggleCategory = (key: string) => {
    setOpenKey((prev) => (prev === key ? null : key));
  };

  if (!ready) {
    return (
      <div className="flex min-h-full items-center justify-center text-sm text-muted">
        Loading…
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex min-h-full flex-col">
        <SiteHeader solid />
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-5 py-20 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">No stack yet</h1>
          <p className="mt-3 text-muted">Complete the questionnaire to get a recommendation.</p>
          <Link
            href="/build"
            className="mt-8 rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-hover"
          >
            Build my stack
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col">
      <SiteHeader solid />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-sm font-medium uppercase tracking-[0.14em] text-accent">
            Your stack
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Recommendation
          </h1>
          <p className="mt-5 text-[16px] leading-relaxed text-muted">{result.summary}</p>

          <div className="mt-8 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void copyMarkdown()}
              className="rounded-md border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent-soft"
            >
              {copied ? "Copied" : "Copy as Markdown"}
            </button>
            <button
              type="button"
              onClick={downloadMarkdown}
              className="rounded-md border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent-soft"
            >
              Download .md
            </button>
            <Link
              href="/build"
              className="rounded-md border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent-soft"
            >
              Tweak answers
            </Link>
            <button
              type="button"
              onClick={startOver}
              className="rounded-md px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
            >
              Start over
            </button>
          </div>
        </motion.div>

        {/* Compact stack overview */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12"
          aria-label="Stack overview"
        >
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-sm font-semibold text-foreground">Stack at a glance</h2>
            <p className="text-xs text-muted">Tap a tech for details</p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {result.categories.map((cat, i) => {
              const key = cat.name;
              const active = openKey === key;
              return (
                <motion.button
                  key={key}
                  type="button"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 + i * 0.04 }}
                  onClick={() => {
                    toggleCategory(key);
                    requestAnimationFrame(() => {
                      document
                        .getElementById(`detail-${i}`)
                        ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
                    });
                  }}
                  className={`flex items-center gap-3 rounded-xl border px-3 py-3 text-left transition-colors ${
                    active
                      ? "border-accent bg-accent-soft"
                      : "border-border bg-card hover:border-foreground/20"
                  }`}
                >
                  <TechLogo name={cat.pick.name} url={cat.pick.url} size="md" />
                  <span className="min-w-0">
                    <span className="block truncate text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
                      {cat.name}
                    </span>
                    <span className="mt-0.5 block truncate text-sm font-semibold text-foreground">
                      {cat.pick.name}
                    </span>
                  </span>
                </motion.button>
              );
            })}
          </div>
        </motion.section>

        {/* Expandable documentation */}
        <section className="mt-10" aria-label="Stack details">
          <h2 className="text-sm font-semibold text-foreground">Details & docs</h2>
          <p className="mt-1 text-sm text-muted">
            Expand any category to see why it was picked, docs, and alternatives.
          </p>

          <div className="mt-4 flex flex-col gap-2.5">
            {result.categories.map((cat, i) => {
              const key = cat.name;
              return (
                <div key={key} id={`detail-${i}`}>
                  <CategoryDetails
                    cat={cat}
                    open={openKey === key}
                    onToggle={() => toggleCategory(key)}
                  />
                </div>
              );
            })}
          </div>
        </section>

        {(result.learningNotes.length > 0 || result.watchOuts.length > 0) && (
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {result.learningNotes.length > 0 && (
              <section className="rounded-xl border border-border bg-card p-5">
                <h2 className="text-sm font-semibold text-foreground">Getting started</h2>
                <ul className="mt-3 list-disc space-y-2 pl-4">
                  {result.learningNotes.map((n) => (
                    <li key={n} className="text-sm leading-relaxed text-muted">
                      {n}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {result.watchOuts.length > 0 && (
              <section className="rounded-xl border border-border bg-card p-5">
                <h2 className="text-sm font-semibold text-foreground">Watch outs</h2>
                <ul className="mt-3 list-disc space-y-2 pl-4">
                  {result.watchOuts.map((n) => (
                    <li key={n} className="text-sm leading-relaxed text-muted">
                      {n}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
