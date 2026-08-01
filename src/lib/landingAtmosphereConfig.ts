/**
 * Landing atmosphere controls — single place to disable interactive cursor field.
 *
 * Kill switch: set LANDING_ATMOSPHERE_INTERACTIVE to false
 * Full remove: delete this file, useAtmospherePointer hook, bloom layers in
 * LandingAtmosphere.tsx, and the "interactive pointer field" CSS block in globals.css
 */
export const LANDING_ATMOSPHERE_INTERACTIVE = true;

export const ATMOSPHERE_POINTER = {
  /** Smoothing factor per frame (0–1). Lower = heavier / more lag follow. */
  lerp: 0.12,
  /** Rest position when pointer leaves the window (0–1). */
  restX: 0.5,
  restY: 0.4,
  /**
   * Must match `.landing-atmosphere__grid` background-size and
   * `.landing-atmosphere__bloom` width/height in globals.css.
   */
  gridCell: 56,
  /** Matches `.landing-atmosphere__grid { inset: -15% }`. */
  gridInset: 0.15,
  bloomSize: 336,
  /** How much cells open under the cursor (1 = no spread). */
  bloomSpread: 1.12,
  /** Parallax pixel ranges (layer depth). */
  parallax: {
    wash: { x: 28, y: 20 },
    grid: { x: 70, y: 50 },
    strata: { x: 90, y: 36 },
    horizon: { x: 110, y: 18 },
  },
} as const;
