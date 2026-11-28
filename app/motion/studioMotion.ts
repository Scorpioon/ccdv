/* Studio motion grammar (R3, kept by OPUS CORR01). One place for the timing
   presets that JS needs and for the one reveal observer every Studio scene
   shares. The matching CSS presets are the `--sm-*` custom properties on
   `.r11--studio` (global.css, "STUDIO R3 OPUS CORR01"); the numbers here and
   there must agree.

   Grammar, the info-panel animation's order generalised: frame (hairlines and
   connectors draw, pathLength 1) -> block (panels rise, staggered by --i) ->
   text (the keyed Approach copy replays) -> detail (toollets, graph nodes in
   CCOS_GRAPH_ORDER) -> impulse (feedback on interaction). Nothing locks the
   viewport; scenes are reached by native scrolling. Reduced motion: nothing is
   hidden or moved, loops stop, drag still works one step per event. */
import { useEffect, useLayoutEffect } from "react";
import type { CSSProperties, RefObject } from "react";
import { onCoverChange } from "./routeNav";

/* N4 P-I C-09: only the impulse has a JS reader; the durations and steps live
   in the CSS presets alone, and the idle timer went with A9 (summon-only bar) */
export const STUDIO_MOTION = {
  /** sphere impulse on a slot switch, rad/s about screen x and y */
  impulse: { x: 0.9, y: 1.6 },
} as const;

/** fixed reveal order of the CC.OS graph card (E16): centre first, then clockwise */
export const CCOS_GRAPH_ORDER = ["CCOS", "WRK", "INT", "ARC", "TME", "SEC", "BIZ"] as const;
/** seconds between two graph steps */
export const CCOS_GRAPH_STEP = 0.32;

/** `--i` stagger index used by graph nodes, dots and spawn children */
export const index = (i: number) => ({ "--i": i }) as CSSProperties;

/* NAV-T4: armed in a layout effect, before the incoming page's first paint;
   armed after it, the cover painted whole for a frame, vanished, then spawned
   (the flash on a swap). */
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* R4 G2: two-way, module-level reveal. A "module" is the nearest boxed ancestor
   marked `[data-module]` (an ancestor whose computed display is `contents` has no
   box and is skipped; re-checked on resize). A target with no module ancestor is
   its own module. One IntersectionObserver watches the modules: a module is
   marked seen when 20% of it, or 20% of the viewport height of it, is on screen;
   the mark is cleared only when the module is fully out of view or a curtain
   covers it (`data-covered`, routeNav onCoverChange). `data-seen` is set and
   removed on the module and on every `[data-spawn]` / `[data-scene]` inside it,
   so the same reveal plays scrolling down and up, on phone snap too (the CSS in
   global.css, "motion grammar", draws the two soft tiers). Armed with
   `data-motion="on"` BEFORE any computed style is read, so arming never
   animates anything away. Reduced motion: nothing is armed or hidden. */
const REVEAL_SELECTOR = "[data-spawn], [data-scene]";

function resolveModule(node: Element): Element {
  let module = node.closest("[data-module]");
  while (module && getComputedStyle(module).display === "contents") {
    module = module.parentElement ? module.parentElement.closest("[data-module]") : null;
  }
  return module ?? node;
}

export function useSceneReveal(rootRef: RefObject<HTMLElement | null>, reduced: boolean) {
  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || reduced || typeof IntersectionObserver === "undefined") return;
    root.setAttribute("data-motion", "on");
    /* module -> last known "in view" flag (the curtain is checked separately) */
    const modules = new Map<Element, boolean>();
    const apply = (module: Element) => {
      const on = modules.get(module) === true && !module.closest("[data-covered]");
      const targets = [module, ...Array.from(module.querySelectorAll(REVEAL_SELECTOR))];
      for (const node of targets) {
        if (on) node.setAttribute("data-seen", "true");
        else node.removeAttribute("data-seen");
      }
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const module = entry.target;
          if (!modules.has(module)) continue;
          const height = entry.intersectionRect.height;
          if (!entry.isIntersecting || height === 0) modules.set(module, false);
          else if (entry.intersectionRatio >= 0.2 || height >= 0.2 * window.innerHeight) modules.set(module, true);
          else continue; /* in between: keep the last state */
          apply(module);
        }
      },
      { threshold: Array.from({ length: 51 }, (_, i) => i / 50) },
    );
    const collect = () => {
      const next = new Set<Element>();
      root.querySelectorAll(REVEAL_SELECTOR).forEach((node) => next.add(resolveModule(node)));
      for (const module of Array.from(modules.keys())) {
        if (!next.has(module)) {
          observer.unobserve(module);
          modules.delete(module);
        }
      }
      next.forEach((module) => {
        if (modules.has(module)) apply(module);
        else {
          modules.set(module, false);
          observer.observe(module);
        }
      });
    };
    collect();
    let frame = 0;
    const onResize = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        collect();
      });
    };
    window.addEventListener("resize", onResize);
    const offCover = onCoverChange(() => modules.forEach((_, module) => apply(module)));
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      offCover();
      if (frame) cancelAnimationFrame(frame);
      root.removeAttribute("data-motion");
      root.querySelectorAll("[data-seen]").forEach((node) => node.removeAttribute("data-seen"));
    };
  }, [rootRef, reduced]);
}

/* N4 P-M: staged cover text on desktop. `data-stage2="true"` is set on the root
   once the page has scrolled past a threshold on the cover (40% of the cover's
   overscroll distance, or 25% of the viewport when the cover is not taller than
   the screen) and removed again on the way back up, so the second and third
   Whois / Whatis paragraphs hide again when the reader returns to the top.
   Only armed when motion is on and the viewport is >= 1024px; otherwise the
   attribute is never set and every paragraph shows. Checked once on mount (a
   restored scroll position), then on scroll and resize, one check per frame. */
export function useCoverStage(rootRef: RefObject<HTMLElement | null>, coverSelector: string, reduced: boolean) {
  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || reduced) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!window.matchMedia("(min-width: 1024px)").matches) {
        root.removeAttribute("data-stage2");
        return;
      }
      const cover = root.querySelector<HTMLElement>(coverSelector);
      const dist = Math.max(0, (cover?.offsetHeight ?? 0) - window.innerHeight);
      const threshold = dist > 0 ? dist * 0.4 : window.innerHeight * 0.25;
      if (window.scrollY > threshold) root.setAttribute("data-stage2", "true");
      else root.removeAttribute("data-stage2");
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
      root.removeAttribute("data-stage2");
    };
  }, [rootRef, coverSelector, reduced]);
}
