"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { clearBuildState } from "@/lib/store";
import { easeOut } from "@/lib/motion";

export function LandingCTAs({ variant = "hero" }: { variant?: "hero" | "inline" }) {
  const router = useRouter();

  const startFresh = () => {
    clearBuildState();
    sessionStorage.removeItem("bys_file_context");
    router.push("/build");
  };

  const button = (
    <motion.button
      type="button"
      onClick={startFresh}
      whileHover={{ scale: 1.015 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.18, ease: easeOut }}
      className="group inline-flex h-12 items-center justify-center gap-2 rounded-md bg-accent px-6 text-[15px] font-medium text-white shadow-[0_0_0_4px_color-mix(in_srgb,var(--accent)_18%,transparent)] transition-[background-color,box-shadow] hover:bg-accent-hover hover:shadow-[0_0_0_5px_color-mix(in_srgb,var(--accent)_24%,transparent)]"
    >
      Build my stack
      <span
        aria-hidden
        className="translate-x-0 transition-transform duration-200 group-hover:translate-x-0.5"
      >
        →
      </span>
    </motion.button>
  );

  if (variant === "inline") {
    return button;
  }

  return (
    <div className="mt-10">
      <p className="flex items-center gap-2 text-sm font-medium text-accent">
        <span className="cta-pulse-dot" aria-hidden />
        Start here
      </p>

      <div className="mt-3 flex flex-col items-start gap-4">
        {button}
        <p className="text-sm text-muted">
          Already have a brief?{" "}
          <Link
            href="/upload"
            className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
          >
            Upload it instead
          </Link>
        </p>
      </div>
    </div>
  );
}
