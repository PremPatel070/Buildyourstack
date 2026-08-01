"use client";

import { useRef } from "react";
import { useAtmospherePointer } from "@/hooks/useAtmospherePointer";
import { LANDING_ATMOSPHERE_INTERACTIVE } from "@/lib/landingAtmosphereConfig";

/**
 * Decorative landing field — grid + soft depth + stack strata.
 * Interactive cursor tracking is gated by LANDING_ATMOSPHERE_INTERACTIVE.
 */
export function LandingAtmosphere() {
  const rootRef = useRef<HTMLDivElement>(null);
  const interactive = LANDING_ATMOSPHERE_INTERACTIVE;

  useAtmospherePointer(rootRef, interactive);

  return (
    <div
      ref={rootRef}
      className="landing-atmosphere"
      data-interactive={interactive ? "true" : "false"}
      aria-hidden="true"
    >
      <div
        className="landing-atmosphere__follow"
        data-atm-layer={interactive ? "wash" : undefined}
      >
        <div className="landing-atmosphere__wash" />
      </div>

      <div
        className="landing-atmosphere__follow"
        data-atm-layer={interactive ? "grid" : undefined}
      >
        <div className="landing-atmosphere__grid" />
      </div>

      <div
        className="landing-atmosphere__follow"
        data-atm-layer={interactive ? "strata" : undefined}
      >
        <div className="landing-atmosphere__strata" />
      </div>

      <div
        className="landing-atmosphere__follow"
        data-atm-layer={interactive ? "horizon" : undefined}
      >
        <div className="landing-atmosphere__horizon" />
      </div>

      <div className="landing-atmosphere__noise" />

      {interactive ? (
        <div className="landing-atmosphere__bloom" data-atm-bloom="root">
          <div className="landing-atmosphere__bloom-wash" />
          <div
            className="landing-atmosphere__bloom-cells"
            data-atm-bloom="cells"
          />
        </div>
      ) : null}
    </div>
  );
}
