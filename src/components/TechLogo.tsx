"use client";

import { useState } from "react";
import { techInitials, techLogoCandidates } from "@/lib/techLogo";

type Size = "sm" | "md" | "lg";

const SIZE_CLASS: Record<Size, string> = {
  sm: "h-7 w-7 text-[10px]",
  md: "h-10 w-10 text-xs",
  lg: "h-12 w-12 text-sm",
};

const IMG_PAD: Record<Size, string> = {
  sm: "p-1.5",
  md: "p-2",
  lg: "p-2.5",
};

export function TechLogo({
  name,
  url,
  size = "md",
}: {
  name: string;
  url?: string;
  size?: Size;
}) {
  const candidates = techLogoCandidates(name, url);
  const [idx, setIdx] = useState(0);
  const failed = idx >= candidates.length;
  const src = candidates[idx];

  if (failed || !src) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-lg border border-border bg-accent-soft font-semibold text-accent ${SIZE_CLASS[size]}`}
        aria-hidden
      >
        {techInitials(name)}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={48}
      height={48}
      className={`inline-block shrink-0 rounded-lg border border-border bg-white object-contain ${SIZE_CLASS[size]} ${IMG_PAD[size]}`}
      onError={() => setIdx((i) => i + 1)}
    />
  );
}
