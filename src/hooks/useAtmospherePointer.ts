"use client";

import { useEffect, type RefObject } from "react";
import { ATMOSPHERE_POINTER } from "@/lib/landingAtmosphereConfig";

type LayerName = keyof typeof ATMOSPHERE_POINTER.parallax;

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

/**
 * Smooth pointer tracking.
 * - Parallax on [data-atm-layer] (document / root space)
 * - Bloom is position:fixed in viewport space so scroll never separates it from the cursor
 * - Cell grid is phase-locked to the page grid (accounts for scroll + parallax)
 */
export function useAtmospherePointer(
  rootRef: RefObject<HTMLElement | null>,
  enabled: boolean,
) {
  useEffect(() => {
    if (!enabled) return;

    const root = rootRef.current;
    if (!root) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduced = () => motionQuery.matches;

    const {
      lerp,
      restX,
      restY,
      parallax,
      bloomSize,
      bloomSpread,
      gridCell,
      gridInset,
    } = ATMOSPHERE_POINTER;
    const bloomHalf = bloomSize / 2;
    const spread = reduced() ? 1.04 : bloomSpread;

    let rootWidth = 1;
    let rootHeight = 1;
    let rootLeft = 0;
    let rootTop = 0;

    const measure = () => {
      const rect = root.getBoundingClientRect();
      rootWidth = rect.width || window.innerWidth || 1;
      rootHeight = rect.height || window.innerHeight || 1;
      rootLeft = rect.left;
      rootTop = rect.top;
    };
    measure();

    // Viewport (client) coords — bloom follows these so scroll can't create a gap
    let targetClientX = rootLeft + restX * rootWidth;
    let targetClientY = rootTop + restY * rootHeight;
    let currentClientX = targetClientX;
    let currentClientY = targetClientY;

    // Normalized root coords — parallax layers
    let targetX: number = restX;
    let targetY: number = restY;
    let currentX: number = restX;
    let currentY: number = restY;

    let rafId = 0;
    let alive = true;
    let looping = false;
    let active = false;

    const layers = Array.from(
      root.querySelectorAll<HTMLElement>("[data-atm-layer]"),
    );
    const bloom = root.querySelector<HTMLElement>("[data-atm-bloom='root']");
    const cells = root.querySelector<HTMLElement>("[data-atm-bloom='cells']");

    const syncNormalizedFromClient = () => {
      targetX = Math.min(1, Math.max(0, (targetClientX - rootLeft) / rootWidth));
      targetY = Math.min(1, Math.max(0, (targetClientY - rootTop) / rootHeight));
      currentX = Math.min(1, Math.max(0, (currentClientX - rootLeft) / rootWidth));
      currentY = Math.min(1, Math.max(0, (currentClientY - rootTop) / rootHeight));
    };

    const write = () => {
      const nx = currentX - 0.5;
      const ny = currentY - 0.5;
      const strength = reduced() ? 0.4 : 1;

      let gridParallaxX = 0;
      let gridParallaxY = 0;

      for (const el of layers) {
        const name = el.dataset.atmLayer as LayerName | undefined;
        if (!name || !(name in parallax)) continue;
        const range = parallax[name];
        const tx = nx * range.x * 2 * strength;
        const ty = ny * range.y * 2 * strength;
        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
        if (name === "grid") {
          gridParallaxX = tx;
          gridParallaxY = ty;
        }
      }

      if (bloom) {
        const left = currentClientX - bloomHalf;
        const top = currentClientY - bloomHalf;
        bloom.style.transform = `translate3d(${left.toFixed(2)}px, ${top.toFixed(2)}px, 0) scale(${spread})`;
        bloom.style.opacity = active ? "1" : "0";

        if (cells) {
          // Map viewport bloom corner → root/grid tile space (scroll-aware via rootLeft/Top)
          const rootLocalX = left - rootLeft;
          const rootLocalY = top - rootTop;
          const insetX = rootWidth * gridInset;
          const insetY = rootHeight * gridInset;
          const phaseX = mod(rootLocalX - gridParallaxX + insetX, gridCell);
          const phaseY = mod(rootLocalY - gridParallaxY + insetY, gridCell);
          cells.style.backgroundPosition = `${-phaseX}px ${-phaseY}px`;
        }
      }
    };

    write();

    const tick = () => {
      if (!alive) return;

      currentClientX += (targetClientX - currentClientX) * lerp;
      currentClientY += (targetClientY - currentClientY) * lerp;
      currentX += (targetX - currentX) * lerp;
      currentY += (targetY - currentY) * lerp;

      const settledClient =
        Math.abs(targetClientX - currentClientX) < 0.15 &&
        Math.abs(targetClientY - currentClientY) < 0.15;
      const settledNorm =
        Math.abs(targetX - currentX) < 0.0005 &&
        Math.abs(targetY - currentY) < 0.0005;

      if (settledClient) {
        currentClientX = targetClientX;
        currentClientY = targetClientY;
      }
      if (settledNorm) {
        currentX = targetX;
        currentY = targetY;
      }

      write();

      if (settledClient && settledNorm) {
        looping = false;
        rafId = 0;
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (!alive || looping) return;
      looping = true;
      rafId = requestAnimationFrame(tick);
    };

    const readPoint = (clientX: number, clientY: number) => {
      measure();
      targetClientX = clientX;
      targetClientY = clientY;
      targetX = Math.min(1, Math.max(0, (clientX - rootLeft) / rootWidth));
      targetY = Math.min(1, Math.max(0, (clientY - rootTop) / rootHeight));
      if (!active) {
        active = true;
        root.setAttribute("data-pointer-active", "true");
      }
      ensureLoop();
    };

    const onPointerMove = (event: PointerEvent) => {
      readPoint(event.clientX, event.clientY);
    };

    const onMouseMove = (event: MouseEvent) => {
      readPoint(event.clientX, event.clientY);
    };

    const onScrollOrResize = () => {
      measure();
      // Cursor may be still while the page moves — keep normalized targets in sync
      syncNormalizedFromClient();
      write();
      ensureLoop();
    };

    const onLeave = () => {
      measure();
      targetClientX = rootLeft + restX * rootWidth;
      targetClientY = rootTop + restY * rootHeight;
      targetX = restX;
      targetY = restY;
      ensureLoop();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("scroll", onScrollOrResize, {
      passive: true,
      capture: true,
    });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    window.addEventListener("blur", onLeave);
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      alive = false;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("blur", onLeave);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      root.removeAttribute("data-pointer-active");
      for (const el of layers) el.style.removeProperty("transform");
      if (bloom) {
        bloom.style.removeProperty("transform");
        bloom.style.removeProperty("opacity");
      }
      if (cells) cells.style.removeProperty("background-position");
    };
  }, [enabled, rootRef]);
}
