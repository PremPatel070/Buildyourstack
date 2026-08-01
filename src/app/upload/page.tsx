"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import {
  saveAnswers,
  saveRemainingIds,
  saveSource,
} from "@/lib/store";
import type { Answers } from "@/lib/questions";

export default function UploadPage() {
  const router = useRouter();
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notes, setNotes] = useState<string | null>(null);

  const onFile = useCallback((f: File | null) => {
    setError(null);
    setNotes(null);
    if (!f) {
      setFile(null);
      return;
    }
    const name = f.name.toLowerCase();
    if (!name.endsWith(".txt") && !name.endsWith(".md") && !name.endsWith(".pdf")) {
      setError("Supported formats: .txt, .md, .pdf");
      setFile(null);
      return;
    }
    if (f.size > 2 * 1024 * 1024) {
      setError("File must be under 2MB.");
      setFile(null);
      return;
    }
    setFile(f);
  }, []);

  const submit = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/extract", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to process file.");
      }

      const answers = (data.answers ?? {}) as Answers;
      saveAnswers(answers);
      saveRemainingIds(data.remainingQuestionIds ?? []);
      saveSource("upload");
      if (data.fileContext) {
        sessionStorage.setItem("bys_file_context", data.fileContext);
      }
      if (data.confidenceNotes) {
        setNotes(data.confidenceNotes);
        // Short beat so the user sees what was inferred
        await new Promise((r) => setTimeout(r, 700));
      }

      router.push("/build");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-full flex-col">
      <SiteHeader solid />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-14 sm:px-8">
        <p className="text-sm font-medium uppercase tracking-[0.14em] text-accent">Upload</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Start from a project description
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-muted">
          Upload a brief, PRD, or notes (.txt, .md, or .pdf). We&apos;ll pre-fill what we can
          and only ask the questions that are still unclear.
        </p>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const f = e.dataTransfer.files?.[0] ?? null;
            onFile(f);
          }}
          className={`mt-10 rounded-xl border-2 border-dashed px-6 py-14 text-center transition-colors ${
            dragOver
              ? "border-accent bg-accent-soft"
              : "border-border bg-card hover:border-foreground/20"
          }`}
        >
          <p className="text-[15px] font-medium text-foreground">
            {file ? file.name : "Drop a file here"}
          </p>
          <p className="mt-1 text-sm text-muted">
            {file
              ? `${(file.size / 1024).toFixed(1)} KB`
              : "or click to browse · max 2MB"}
          </p>
          <label className="mt-6 inline-flex cursor-pointer rounded-md border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent-soft">
            Choose file
            <input
              type="file"
              accept=".txt,.md,.pdf,text/plain,text/markdown,application/pdf"
              className="hidden"
              onChange={(e) => onFile(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>

        {error && (
          <p className="mt-4 text-sm text-danger" role="alert">
            {error}
          </p>
        )}
        {notes && (
          <p className="mt-4 rounded-lg border border-border bg-accent-soft px-4 py-3 text-sm text-foreground">
            {notes}
          </p>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => void submit()}
            disabled={!file || loading}
            className="inline-flex h-11 items-center justify-center rounded-md bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-40"
          >
            {loading ? "Analyzing…" : "Continue with this file"}
          </button>
          <Link
            href="/build"
            className="inline-flex h-11 items-center justify-center rounded-md px-4 text-sm font-medium text-muted transition-colors hover:text-foreground"
          >
            Prefer the full questionnaire
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
