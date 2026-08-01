"use client";

import { motion } from "motion/react";
import { getMilestoneCopy } from "@/lib/questions";

type Props = {
  current: number;
  total: number;
};

export function ProgressBar({ current, total }: Props) {
  const pct = Math.round(((current + 1) / total) * 100);
  const copy = getMilestoneCopy(current, total);

  return (
    <div className="w-full">
      <div className="mb-2 flex items-center justify-between text-xs text-muted">
        <span>{copy}</span>
        <span className="tabular-nums">
          {current + 1} / {total}
        </span>
      </div>
      <div className="h-[3px] w-full overflow-hidden rounded-full bg-border">
        <motion.div
          className="h-full origin-left rounded-full bg-accent"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </div>
    </div>
  );
}
