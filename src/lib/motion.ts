import type { Transition, Variants } from "motion/react";

/** Shared ease used across build/results/landing — tune timing here. */
export const easeOut = [0.22, 1, 0.36, 1] as const;

/** Heavier settle for “decision committed” moments in the wizard. */
export const decisionEase = [0.16, 1, 0.3, 1] as const;

/** Hold on the selected option before advancing (single-select). */
export const DECISION_HOLD_MS = 780;

export const fadeUpTransition: Transition = {
  duration: 0.35,
  ease: easeOut,
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0 },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.04,
    },
  },
};

export const featureStagger: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.22,
    },
  },
};

export const questionPanel: Variants = {
  enter: {
    opacity: 0,
    y: 22,
    filter: "blur(6px)",
  },
  center: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.48, ease: decisionEase },
  },
  exit: {
    opacity: 0,
    y: -18,
    filter: "blur(5px)",
    transition: { duration: 0.36, ease: decisionEase },
  },
};
