"use client";

import { useEffect, type RefObject } from "react";

/** Independent bounded intensity wander, not a repeating pulse or moving flame.
 * Long, independently phased native loops stay continuous; reduced motion cancels
 * every owned animation and restores the static source-backed lighting. */
export function useNaturalLampFlicker(root: RefObject<HTMLElement | null>, scene: string, enabled = true) {
  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const active = new Set<Animation>();
    let stopped = false;
    const clear = () => { for (const animation of active) { animation.onfinish = null; animation.cancel(); } active.clear(); };
    const start = () => {
      clear();
      if (media.matches || stopped || !enabled) return;
      const lamps = [...host.querySelectorAll<HTMLElement>("[data-candlelight], [data-room-lamp]")].filter(e => !e.closest("[data-travel-ghost]"));
      const glass = [...host.querySelectorAll<HTMLElement>("[data-lamp-emission] img, [data-room-emission] img")].filter(e => !e.closest("[data-travel-ghost]"));
      // One precomputed, independently phased long track per fixture.
      // A minimum intensity difference avoids the old near-identical random
      // targets (and invisible seconds); native infinite playback never waits
      // on an onfinish callback/main-thread work to schedule its next segment.
      const wander = (element: HTMLElement, emission: boolean, index: number) => {
        const keyframes: Keyframe[] = [];
        const low = emission ? .65 : .25, high = emission ? 1.55 : 1;
        const difference = emission ? .22 : .27;
        let previous = emission ? 1 : .65;
        for (let i = 0; i < 49; i++) {
          const choices = Array.from({ length: 17 }, (_, n) => low + (high - low) * n / 16)
            .filter(value => Math.abs(value - previous) >= difference);
          const value = choices[Math.floor(Math.random() * choices.length)];
          previous = value;
          keyframes.push({ ...(emission ? { filter: `brightness(${value})` } : { opacity: value }),
            offset: i / 49, easing: "ease-in-out" });
        }
        keyframes.push({ ...keyframes[0], offset: 1 });
        active.add(element.animate(keyframes, { duration: (83.9 + index * 9.173 + (emission ? 13.41 : 0)) * 1000,
          delay: -(index * 11.37 + (emission ? 1.6 : 0)) * 1000, iterations: Infinity }));
      };
      lamps.forEach((element, index) => wander(element, false, index));
      glass.forEach((element, index) => wander(element, true, index));
    };
    start(); media.addEventListener("change", start);
    return () => { stopped = true; media.removeEventListener("change", start); clear(); };
  }, [root, scene, enabled]);
}
