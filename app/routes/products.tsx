import { useCallback, useEffect, useRef, useState } from "react";
import { SiteFooter } from "../components/SiteFooter";
import { ProductsCover } from "../components/products/ProductsCover";
import { ProductsSoftwareCode } from "../components/products/ProductsSoftwareCode";
import { ProductsRail } from "../components/products/ProductsRail";
import { DEFAULT_LIT, randomLit } from "../components/products/LitCube";
import { FloatingCube, tiltFloatingCube } from "../components/products/FloatingCube";
import { useMotionPolicy } from "../motion/reducedMotion";
import { index, useCoverStage, useSceneReveal } from "../motion/studioMotion";
import { useBoundaryNav, useNavIdle } from "../motion/routeNav";
import { useStepScroll } from "../motion/stepScroll";
import { BREAKPOINTS, useMedia } from "../motion/media";

export function meta() {
  return [
    { title: "CCDV — Products" },
    { name: "description", content: "Software and tools built by CCDV, including CC.OS." },
  ];
}

/* Products V2 (t_20261117_products20). Desktop follows PRODUCTS_v2.svg
   (1536 x 3354) with \\Our Software Code from
   PRODUCTS_v2_singlemidpanel_variant.svg (P1b), phones PRODUCTS_responsive_v2.svg
   (390 x 3430, D2); tablets take the phone composition. Cover, \\Our Software
   Code, the Products rail with its drop-down panels, then the shared footer.

   Desktop is plain stepping (R4 P2): cover, module and rail are blocks in
   flow, and motion/stepScroll.ts walks the page one screen at a time. Its
   stops are the two `.pin-snap` markers (the module's top and the rail's
   top), the page top and the footer. Phones scroll as one column.

   Navigation follows the global V2 routes: the thin masthead appears once the
   cover lockup has scrolled past and, A9, only on a step up (motion/routeNav.ts);
   phones get the M1 bar and menu instead. Products is a scene route (it rises
   out of Home, falls back on `collapse`) and its cover spawns like Studio's
   (useSceneReveal, armed before the first paint).

   The lit pattern lives here: one cube shows it — the desktop layer cube, or
   on phones the cover's cube (and the lit cube behind the topic rows). The
   server renders DEFAULT_LIT; the client rolls a random one once mounted and a
   new one on every topic selection.

   B1 (t_20261126_ccdvn6polish, single instance): exactly one FloatingCube is
   mounted at a time. On desktop it is the one persistent cube, in a sticky
   layer that is the first child of the route (`.pv-cube-layer`, global.css),
   not one copy per scene: `.site-shell`'s container-type makes it the
   containing block for position: fixed, so the earlier fixed copies scrolled
   with the page and each was clipped to its own scene. The cube takes its side
   pose (`data-cube="side"` on the layer) once the module's top passes the
   screen's middle (a scroll check, written only on change).
   Every step tilts the cube and changes its lit faces half-way (A10, useStepScroll
   `onStep`); no kick on landing. Below 1024 the cover renders the cube instead
   (ProductsCover). */
export default function Products() {
  const { reduced } = useMotionPolicy();
  const rootRef = useRef<HTMLDivElement>(null);
  const moduleRef = useRef<HTMLDivElement>(null);
  const cubeRef = useRef<HTMLDivElement>(null);
  const desktop = useMedia(BREAKPOINTS.desktop, true);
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
  // A3: one gesture, one rise; N4 P-M: the cover rests on a second page as Studio / Services
  useStepScroll(rootRef, ".pin-snap, .step", reduced, { onStep });
  useEffect(reroll, [reroll]);
  /* B1: the one cube takes its side pose once the module's top is in the
     screen's upper half (desktop: the layer only exists there). R7 fix pass: a
     scroll check (one read per frame at most, a write only on change) instead
     of an IntersectionObserver, which missed a jump past the module in one
     frame (End under reduced motion, a scrollbar drag, a scroll restore) */
  useEffect(() => {
    const layer = cubeRef.current;
    const module = moduleRef.current;
    if (!layer || !module) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const pose = module.getBoundingClientRect().top <= 0.5 * window.innerHeight ? "side" : "centre";
      if (layer.dataset.cube !== pose) layer.dataset.cube = pose;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [desktop]);

  return (
    <div className="r11 r11--products page-snap" ref={rootRef}>
      {/* B1: the one desktop cube, behind the scenes (global.css .pv-cube-layer) */}
      {desktop && (
        /* R7 fix pass: the layer (not the cube) spawns last on arrival, as the
           cover cube did, so the reveal's transition never replaces the
           cube's own pose transition (translate, scale) */
        <div className="pv-cube-layer" ref={cubeRef} aria-hidden="true" data-spawn data-art="" style={index(4)}>
          <FloatingCube className="pv-float" pattern={pattern} reduced={reduced} />
        </div>
      )}
      {/* N4 P-H A-14: the page body is the main landmark; the footer is its contentinfo. */}
      <main className="pv">
        <h1 className="sr-only">Products</h1>

        <ProductsCover pattern={pattern} reduced={reduced} />

        <span className="pin-snap" aria-hidden="true" />
        <div className="pv-scene" data-module ref={moduleRef}>
          <ProductsSoftwareCode pattern={pattern} onSelect={reroll} reduced={reduced} />
        </div>

        <span className="pin-snap" aria-hidden="true" />
        <div className="pv-next" data-module>
          <section className="pv-products step" aria-labelledby="pv-products-title">
            <h2 className="pv-products__title" id="pv-products-title">
              Products
            </h2>
            <ProductsRail />
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
