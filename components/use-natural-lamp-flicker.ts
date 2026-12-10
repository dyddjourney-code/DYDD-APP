"use client";

import { useEffect, type RefObject } from "react";

/** Fixture-local intensity only; never animate the whole lighting layer.
 * A stable per-scene seed gives every light its own uneven timing and amplitude.
 * Glass and halo share their fixture's character, including genuinely steady lamps. */
export function useNaturalLampFlicker(root: RefObject<HTMLElement | null>, scene: string, enabled = true, subtleEveryFixture = false) {
  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const active = new Set<Animation>();
    let stopped = false;
    const clear = () => { for (const animation of active) animation.cancel(); active.clear(); };
    const start = () => {
      clear();
      if (media.matches || stopped || !enabled) return;
      const owned = (selector: string) => [...host.querySelectorAll<HTMLElement>(selector)].filter(e => !e.closest("[data-travel-ghost]"));
      const lamps = owned("[data-candlelight], [data-room-lamp]");
      const glass = owned("[data-lamp-emission] img, [data-room-emission] img");
      for (let index = 0; index < Math.max(lamps.length, glass.length); index++) {
        // No common beat: unequal segment lengths, full independent phase,
        // period, and light-to-light amplitude. First fixture remains steady.
        let seed = 2166136261;
        for (const char of `${scene}:${index}`) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619) >>> 0;
        const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
        const strength = subtleEveryFixture ? .045 + random() * .025 : index % 4 === 0 ? 0 : [.07, .19, .36][(index - 1) % 4];
        if (!strength) continue;
        const duration = (67 + random() * 79) * 1000;
        const delay = -random() * duration;
        const points = [{ time: 0, value: random() * 2 - 1 }];
        for (let i = 0; i < 59; i++) points.push({ time: points.at(-1)!.time + .35 + random() * 2.8, value: random() * 2 - 1 });
        const end = points.at(-1)!.time + .8 + random() * 2;
        points.push({ time: end, value: points[0].value });
        for (const [element, emission] of [[lamps[index], false], [glass[index], true]] as const) {
          if (!element) continue;
          const keyframes = points.map(({time, value}) => ({
            ...(emission ? { filter: `brightness(${1 + value * strength * 1.3})` } : { opacity: .65 + value * strength }),
            offset: time / end, easing: "ease-in-out",
          }));
          active.add(element.animate(keyframes, { duration, delay, iterations: Infinity }));
        }
      }
    };
    start(); media.addEventListener("change", start);
    return () => { stopped = true; media.removeEventListener("change", start); clear(); };
  }, [root, scene, enabled, subtleEveryFixture]);
}
