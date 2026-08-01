"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { ProgressBar } from "@/components/ProgressBar";
import { GeneratingScreen } from "@/components/GeneratingScreen";
import {
  QUESTIONS,
  isAnswerComplete,
  type Answers,
  type Question,
} from "@/lib/questions";
import {
  loadAnswers,
  loadRemainingIds,
  saveAnswers,
  saveRemainingIds,
  saveResult,
  saveSource,
} from "@/lib/store";
import {
  DECISION_HOLD_MS,
  decisionEase,
  questionPanel,
} from "@/lib/motion";
import type { Recommendation } from "@/lib/schema";

type Phase = "wizard" | "generating";

function OptionCard({
  selected,
  label,
  description,
  onClick,
  locking,
}: {
  selected: boolean;
  label: string;
  description?: string;
  onClick: () => void;
  locking?: boolean;
}) {
  const dimmed = Boolean(locking && !selected);

  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={locking}
      animate={
        selected && locking
          ? { scale: 1.04, y: -2 }
          : dimmed
            ? { scale: 0.98, opacity: 0.38 }
            : { scale: 1, opacity: 1, y: 0 }
      }
      transition={{ duration: 0.42, ease: decisionEase }}
      className={`relative flex min-h-[132px] flex-col rounded-xl border p-4 text-left transition-[border-color,background-color,box-shadow] sm:min-h-[148px] sm:p-4 ${
        selected
          ? "border-accent bg-accent-soft shadow-[0_0_0_1px_color-mix(in_srgb,var(--accent)_35%,transparent),0_12px_28px_-12px_color-mix(in_srgb,var(--accent)_45%,transparent)]"
          : "border-border bg-card hover:border-foreground/20 hover:bg-card"
      } ${locking ? "pointer-events-none" : ""}`}
    >
      {selected ? (
        <motion.span
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.28, ease: decisionEase }}
          className="absolute right-3.5 top-3.5 font-mono text-[11px] leading-none text-accent"
          aria-hidden
        >
          ✓
        </motion.span>
      ) : null}

      <span className="mt-0 block pr-5 text-[14px] font-semibold leading-snug text-foreground sm:text-[15px]">
        {label}
      </span>
      {description ? (
        <span className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-muted sm:text-[13px]">
          {description}
        </span>
      ) : (
        <span className="mt-auto" />
      )}
    </motion.button>
  );
}

function OptionChip({
  selected,
  label,
  onClick,
  locking,
}: {
  selected: boolean;
  label: string;
  onClick: () => void;
  locking?: boolean;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={locking}
      whileTap={locking ? undefined : { scale: 0.98 }}
      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors ${
        selected
          ? "border-accent bg-accent-soft text-foreground"
          : "border-border bg-card text-foreground hover:border-foreground/20"
      } ${locking ? "pointer-events-none opacity-60" : ""}`}
    >
      {selected ? (
        <span className="font-mono text-[11px] text-accent" aria-hidden>
          ✓
        </span>
      ) : null}
      {label}
    </motion.button>
  );
}

function OptionListRow({
  selected,
  label,
  description,
  onClick,
  locking,
}: {
  selected: boolean;
  label: string;
  description?: string;
  onClick: () => void;
  locking?: boolean;
}) {
  const dimmed = Boolean(locking && !selected);

  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={locking}
      animate={
        selected && locking
          ? { scale: 1.01, x: 2 }
          : dimmed
            ? { opacity: 0.38 }
            : { scale: 1, opacity: 1, x: 0 }
      }
      transition={{ duration: 0.42, ease: decisionEase }}
      className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left transition-colors ${
        selected
          ? "border-accent bg-accent-soft"
          : "border-border bg-card hover:border-foreground/20"
      } ${locking ? "pointer-events-none" : ""}`}
    >
      <span className="min-w-0">
        <span className="block text-[15px] font-medium text-foreground">{label}</span>
        {description ? (
          <span className="mt-0.5 block text-sm text-muted">{description}</span>
        ) : null}
      </span>
      {selected ? (
        <span className="shrink-0 font-mono text-[11px] text-accent" aria-hidden>
          ✓
        </span>
      ) : null}
    </motion.button>
  );
}

function resolvePresentation(question: Question): "cards" | "chips" | "list" {
  if (
    question.presentation === "cards" ||
    question.presentation === "chips" ||
    question.presentation === "list"
  ) {
    return question.presentation;
  }
  const count = question.options?.length ?? 0;
  const hasDescriptions = question.options?.some((o) => o.description);

  if (question.type === "multi" && count > 8) return "chips";
  if (count > 9) return "chips";
  // Short labels with no descriptions → compact vertical list, not empty squares
  if (!hasDescriptions && count <= 6) return "list";
  return "cards";
}

function QuestionStep({
  question,
  value,
  onChange,
  locking,
}: {
  question: Question;
  value: string | string[] | undefined;
  onChange: (v: string | string[]) => void;
  locking?: boolean;
}) {
  if (question.type === "text") {
    const text = typeof value === "string" ? value : "";
    return (
      <div>
        <textarea
          value={text}
          onChange={(e) => onChange(e.target.value)}
          placeholder={question.placeholder}
          maxLength={question.maxLength ?? 800}
          rows={4}
          className="w-full resize-none rounded-lg border border-border bg-card px-4 py-3 text-[15px] leading-relaxed text-foreground outline-none transition-shadow placeholder:text-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/15"
          autoFocus
        />
        <p className="mt-2 text-xs text-muted tabular-nums">
          {text.length}/{question.maxLength ?? 800}
        </p>
      </div>
    );
  }

  const selected = Array.isArray(value) ? value : value ? [value] : [];
  const count = question.options?.length ?? 0;
  const presentation = resolvePresentation(question);

  const toggle = (optId: string) => {
    if (locking) return;
    if (question.type === "single") {
      onChange(optId);
      return;
    }
    if (optId === "none") {
      onChange(["none"]);
      return;
    }
    const isSelected = selected.includes(optId);
    let next = selected.filter((id) => id !== "none");
    if (isSelected) next = next.filter((id) => id !== optId);
    else next = [...next, optId];
    onChange(next);
  };

  if (presentation === "chips") {
    return (
      <div className="flex flex-wrap gap-2">
        {question.options?.map((opt) => (
          <OptionChip
            key={opt.id}
            label={opt.label}
            selected={selected.includes(opt.id)}
            locking={locking}
            onClick={() => toggle(opt.id)}
          />
        ))}
      </div>
    );
  }

  if (presentation === "list") {
    return (
      <div className="flex max-w-md flex-col gap-2">
        {question.options?.map((opt) => (
          <OptionListRow
            key={opt.id}
            label={opt.label}
            description={opt.description}
            selected={selected.includes(opt.id)}
            locking={locking}
            onClick={() => toggle(opt.id)}
          />
        ))}
      </div>
    );
  }

  const cols =
    count <= 3
      ? "grid-cols-1 sm:grid-cols-3"
      : count <= 4
        ? "grid-cols-2"
        : "grid-cols-2 sm:grid-cols-3";

  return (
    <div className={`grid gap-3 ${cols}`}>
      {question.options?.map((opt) => (
        <OptionCard
          key={opt.id}
          label={opt.label}
          description={opt.description}
          selected={selected.includes(opt.id)}
          locking={locking}
          onClick={() => toggle(opt.id)}
        />
      ))}
    </div>
  );
}

export default function BuildPage() {
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<Phase>("wizard");
  const [error, setError] = useState<string | null>(null);
  const [activeQuestions, setActiveQuestions] = useState<Question[]>(QUESTIONS);
  const [fileContext, setFileContext] = useState<string | undefined>();
  const [shouldAutoGenerate, setShouldAutoGenerate] = useState(false);
  const [locking, setLocking] = useState(false);
  const lockTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const loaded = loadAnswers();
    const remaining = loadRemainingIds();
    setAnswers(loaded);

    if (remaining !== null) {
      const ids = new Set(remaining);
      QUESTIONS.filter((q) => q.required).forEach((q) => {
        if (!isAnswerComplete(q, loaded[q.id])) ids.add(q.id);
      });
      const qs = QUESTIONS.filter((q) => ids.has(q.id));
      setActiveQuestions(qs);
      if (qs.length === 0) {
        setPhase("generating");
        setShouldAutoGenerate(true);
      }
    } else {
      setActiveQuestions(QUESTIONS);
    }

    const ctx = sessionStorage.getItem("bys_file_context");
    if (ctx) setFileContext(ctx);

    setHydrated(true);
  }, []);

  useEffect(() => {
    return () => {
      if (lockTimer.current) clearTimeout(lockTimer.current);
    };
  }, []);

  const question = activeQuestions[step];
  const total = activeQuestions.length;
  const currentValue = question ? answers[question.id] : undefined;
  const canContinue = question ? isAnswerComplete(question, currentValue) : false;
  const needsContinue = question?.type === "multi" || question?.type === "text";

  const setValue = useCallback(
    (v: string | string[]) => {
      if (!question) return;
      setAnswers((prev) => {
        const next = { ...prev, [question.id]: v };
        saveAnswers(next);
        return next;
      });
    },
    [question],
  );

  const generate = useCallback(
    async (answersToSend: Answers, context?: string) => {
      setPhase("generating");
      setError(null);
      saveSource("wizard");
      saveRemainingIds(null);

      try {
        const res = await fetch("/api/recommend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers: answersToSend, fileContext: context }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "Failed to generate recommendation.");
        }
        saveResult(data as Recommendation);
        router.push("/results");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    },
    [router],
  );

  useEffect(() => {
    if (!hydrated || !shouldAutoGenerate) return;
    setShouldAutoGenerate(false);
    void generate(answers, fileContext);
  }, [hydrated, shouldAutoGenerate, answers, fileContext, generate]);

  const goNext = useCallback(async () => {
    if (!question || locking) return;
    if (question.required && !isAnswerComplete(question, answers[question.id])) return;

    if (step < total - 1) {
      setStep((s) => s + 1);
      return;
    }

    await generate(answers, fileContext);
  }, [question, answers, step, total, fileContext, generate, locking]);

  const goBack = useCallback(() => {
    if (locking || step === 0) return;
    setStep((s) => s - 1);
  }, [step, locking]);

  const skip = useCallback(() => {
    if (!question || question.required || locking) return;
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[question.id];
      saveAnswers(next);
      return next;
    });
    if (step < total - 1) setStep((s) => s + 1);
    else void generate(answers, fileContext);
  }, [question, step, total, answers, fileContext, generate, locking]);

  const commitSingle = useCallback(
    (optionId: string) => {
      if (!question || question.type !== "single" || locking) return;

      setValue(optionId);
      setLocking(true);

      if (lockTimer.current) clearTimeout(lockTimer.current);
      lockTimer.current = setTimeout(() => {
        const nextAnswers = { ...answers, [question.id]: optionId };
        if (step < total - 1) {
          setStep((s) => s + 1);
          setLocking(false);
        } else {
          setLocking(false);
          void generate(nextAnswers, fileContext);
        }
      }, DECISION_HOLD_MS);
    },
    [question, locking, setValue, answers, step, total, fileContext, generate],
  );

  // Keyboard navigation
  useEffect(() => {
    if (phase !== "wizard" || !question) return;

    const onKey = (e: KeyboardEvent) => {
      if (locking) return;

      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "TEXTAREA" || tag === "INPUT") {
        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
          e.preventDefault();
          void goNext();
        }
        return;
      }

      if (e.key === "Enter") {
        // Single-select auto-advances on choose — Enter only for multi/text
        if (question.type === "single") return;
        e.preventDefault();
        void goNext();
        return;
      }

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goBack();
        return;
      }

      const num = parseInt(e.key, 10);
      if (!Number.isNaN(num) && num >= 1 && question.options && question.options[num - 1]) {
        e.preventDefault();
        const opt = question.options[num - 1];
        if (question.type === "single") {
          commitSingle(opt.id);
        } else {
          const selected = Array.isArray(currentValue) ? currentValue : [];
          const isSelected = selected.includes(opt.id);
          if (opt.id === "none") setValue(["none"]);
          else {
            let next = selected.filter((id) => id !== "none");
            if (isSelected) next = next.filter((id) => id !== opt.id);
            else next = [...next, opt.id];
            setValue(next);
          }
        }
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    phase,
    question,
    goNext,
    goBack,
    setValue,
    currentValue,
    locking,
    commitSingle,
  ]);

  const onSingleSelect = useCallback(
    (v: string | string[]) => {
      if (typeof v === "string") commitSingle(v);
    },
    [commitSingle],
  );

  const isLast = step === total - 1;

  const directionHint = useMemo(() => {
    if (question?.type === "text") return "Ctrl/⌘ + Enter to continue";
    if (question?.type === "multi") return "Select all that apply · Enter to continue";
    return "Select an option to continue";
  }, [question]);

  if (!hydrated) {
    return (
      <div className="flex min-h-full flex-1 items-center justify-center text-sm text-muted">
        Loading…
      </div>
    );
  }

  if (phase === "generating") {
    return (
      <div className="flex min-h-full flex-col">
        <div className="border-b border-border bg-card">
          <div className="mx-auto flex h-14 max-w-3xl items-center px-5 sm:px-8">
            <Link href="/" className="text-[15px] font-semibold tracking-tight">
              BuildYourStack
            </Link>
          </div>
        </div>
        <GeneratingScreen
          error={error}
          onRetry={() => {
            setError(null);
            void generate(answers, fileContext);
          }}
        />
      </div>
    );
  }

  if (!question) {
    return null;
  }

  return (
    <div className="flex min-h-full flex-col">
      <div className="border-b border-border bg-card">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="text-[15px] font-semibold tracking-tight">
            BuildYourStack
          </Link>
          <Link href="/" className="text-sm text-muted transition-colors hover:text-foreground">
            Exit
          </Link>
        </div>
      </div>

      <div className="mx-auto w-full max-w-3xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
        <ProgressBar current={step} total={total} />

        <div className="mt-10 min-h-[280px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={question.id}
              variants={questionPanel}
              initial="enter"
              animate="center"
              exit="exit"
            >
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {question.title}
              </h1>
              {question.subtitle && (
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{question.subtitle}</p>
              )}
              <div className="mt-8">
                <QuestionStep
                  question={question}
                  value={currentValue}
                  locking={locking}
                  onChange={question.type === "single" ? onSingleSelect : setValue}
                />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-10 flex items-center justify-between gap-3 border-t border-border pt-6">
          <button
            type="button"
            onClick={goBack}
            disabled={step === 0 || locking}
            className="rounded-md px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-foreground disabled:opacity-30"
          >
            Back
          </button>

          <div className="flex items-center gap-2">
            {!question.required && (
              <button
                type="button"
                onClick={skip}
                disabled={locking}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-foreground disabled:opacity-30"
              >
                Skip
              </button>
            )}
            {needsContinue ? (
              <button
                type="button"
                onClick={() => void goNext()}
                disabled={(question.required && !canContinue) || locking}
                className="rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-40"
              >
                {isLast ? "Get my stack" : "Continue"}
              </button>
            ) : null}
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-muted">{directionHint}</p>
      </div>
    </div>
  );
}
