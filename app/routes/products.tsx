import { useCallback, useEffect, useRef, useState } from "react";
import { SiteFooter } from "../components/SiteFooter";
import { ProductsCover } from "../components/products/ProductsCover";
import { ProductsSoftwareCode } from "../components/products/ProductsSoftwareCode";
import { ProductsRail } from "../components/products/ProductsRail";
import { DEFAULT_LIT, randomLit } from "../components/products/LitCube";
import { FloatingCube, tiltFloatingCube } from "../components/products/FloatingCube";
import { useMotionPolicy } from "../motion/reducedMotion";
import { useCoverStage, useSceneReveal } from "../motion/studioMotion";
import { useBoundaryNav, useNavIdle } from "../motion/routeNav";
import { useStepScroll } from "../motion/stepScroll";

export function meta() {
  return [
    { title: "CCDV — Products" },
    { name: "description", content: "Software and tools built by CCDV, including CC.OS." },
  ];
}

/* Products V2 (t_20261117_products20). Desktop follows PRODUCTS_v2.svg
   (1536 x 3354) with \\Our Software Code from
   PRODUCTS_v2_singlemidpanel_variant.svg (P1b, OPERATOR: replaces D1's four
   columns), phones PRODUCTS_responsive_v2.svg (390 x 3430, D2); tablets take
   the phone composition. Cover, \\Our Software Code, the Products rail with
   its drop-down panels, then the shared footer.

   P1b CORR03 (OPERATOR): the Studio / Services scene flow, with the page's
   own ink + grid ground instead of a black container (desktop, global.css):
     cover      fits the screen and sticks once its lower edge meets the
                screen's (NAV-T3 curtain)
     module     \\Our Software Code rises over it, fits the screen and pins,
                one screen tall (PIN-T1, usePinTop)
     next       the Products rail rises over the pinned module
   with the page stepped by motion/stepScroll.ts (A3: one gesture, one rise;
   N4 P-M: the cover rests on a second page as Studio / Services, with its
   text staged over the two, then rises into the module). Phones scroll as one
   column, as on Studio.

   Navigation follows the global V2 routes: the thin masthead appears once the
   cover lockup has scrolled past and, A9, only on a step up (motion/routeNav.ts); phones
   get the M1 bar and menu instead. P1b: Products is a scene route (it rises
   out of Home, falls back on `collapse`) and its cover spawns like Studio's
   (useSceneReveal, armed before the first paint).

   The lit pattern lives here: one cube shows it — the hero cube on desktop,
   the cube behind the topic rows on phones (where the cover is not shown).
   The server renders DEFAULT_LIT; the client rolls a random one once mounted
   and a new one on every topic selection.

   A5 (OPERATOR): on desktop the hero cube is one persistent cube, fixed on
   the screen, smaller, above the grid and behind the panels. Each scene
   (cover, module, rail) carries its own copy (`pv-float`), clipped to the
   scene, so as a scene rises its copy covers the last one exactly and the
   cube seems to stay. A6.1 (OPERATOR): the copies are FloatingCube, the
   phone cube in 3D on the Studio sphere system, and share the one lit
   pattern; every step landing (useStepScroll `onArrive`, desktop only) rolls
   a new one and kicks the cube — the phone's per-selection lighting change,
   applied to the steps. Phones are unchanged.

   R4 P2 (OPERATOR, supersedes the P1b CORR03 curtain above): desktop is plain
   stepping. The cover, the module and the rail are ordinary blocks in flow (no
   sticky cover, no pinned module, no rising rail, no usePinTop); the cover's
   Whois rides down it in a sticky column (.pv-cover__whois-col, as Studio's
   .cv__whois-col) and useStepScroll walks the page one screen at a time.
   A10 (OPERATOR): no kick on
   landing; the cube tilts during the step (`onStep`) and the faces change
   half-way. */
export default function Products() {
  const { reduced } = useMotionPolicy();
  const rootRef = useRef<HTMLDivElement>(null);
  const moduleRef = useRef<HTMLDivElement>(null);
  const [pattern, setPattern] = useState(DEFAULT_LIT);
  const reroll = useCallback(() => setPattern((current) => randomLit(current)), []);
  // A10: the cube tilts during the step and its faces change half-way
  const onStep = useCallback(
    (direction: 1 | -1, durationMs: number) => tiltFloatingCube(direction, durationMs, reroll),
    [reroll],
  );

  useSceneReveal(rootRef, reduced);
  useCoverStage(rootRef, ".pv-cover", reduced); // N4 P-M: the cover's second page (data-stage2)
  useBoundaryNav(rootRef, moduleRef, ".masthead--products", ".cmh"); // A8: the V3 card
  useNavIdle(rootRef);
  // A3: one gesture, one rise; N4 P-M: the cover rests on a second page (as Studio / Services), then rises into the module
  useStepScroll(rootRef, ".pin-snap, .step", reduced, { onStep });
  useEffect(reroll, [reroll]);
  // B5: the floating cube takes its side pose once the module's pin marker is in the screen's upper half (desktop, global.css)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const marker = root.querySelector<HTMLElement>(".pin-snap");
      if (!marker) return;
      root.dataset.cube = marker.getBoundingClientRect().top <= 0.5 * window.innerHeight ? "side" : "centre";
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="r11 r11--products page-snap" ref={rootRef}>
      {/* N4 P-H A-14: the page body is the main landmark; the footer is its contentinfo. */}
      <main className="pv">
        <h1 className="sr-only">Products</h1>

        <div className="scene-curtain">
          <ProductsCover pattern={pattern} reduced={reduced} />

          <span className="pin-snap" aria-hidden="true" />
          <div className="pv-scene" data-module ref={moduleRef}>
            <FloatingCube className="pv-float" pattern={pattern} reduced={reduced} />
            <ProductsSoftwareCode pattern={pattern} onSelect={reroll} reduced={reduced} />
          </div>

          <span className="pin-snap" aria-hidden="true" />
          <div className="pv-next" data-module>
            <FloatingCube className="pv-float" pattern={pattern} reduced={reduced} />
            <section className="pv-products step" aria-labelledby="pv-products-title">
              <h2 className="pv-products__title" id="pv-products-title">
                Products
              </h2>
              <ProductsRail />
            </section>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
