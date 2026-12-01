import { useCallback, useEffect, useRef, useState } from "react";
import { SiteFooter } from "../components/SiteFooter";
import { ProductsCover } from "../components/products/ProductsCover";
import { ProductsSoftwareCode } from "../components/products/ProductsSoftwareCode";
import { ProductsRail } from "../components/products/ProductsRail";
import { DEFAULT_LIT, randomLit } from "../components/products/LitCube";
import { FloatingObject, showFloatingObject, stepFloatingObject } from "../components/products/FloatingObject";
import type { ObjectId } from "../components/products/objects";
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
   top), the page top and the footer. Phones are one column, paged one screen
   per swipe on a touch screen (R9 M10, `phoneStops`).

   Navigation follows the global V2 routes: the thin masthead appears once the
   cover lockup has scrolled past and, A9, only on a step up (motion/routeNav.ts);
   phones get the M1 bar and menu instead. Products is a scene route (it rises
   out of Home, falls back on `collapse`) and its cover spawns like Studio's
   (useSceneReveal, armed before the first paint).

   The lit pattern lives here: one object shows it — the desktop layer object,
   or on phones the cover's object. The server renders DEFAULT_LIT; the client
   rolls a random one once mounted and a new one on every topic selection.

   B1 (t_20261126_ccdvn6polish, single instance): exactly one FloatingObject is
   mounted at a time. On desktop it is the one persistent object, in a sticky
   layer that is the first child of the route (`.pv-cube-layer`, global.css),
   not one copy per scene: `.site-shell`'s container-type makes it the
   containing block for position: fixed, so the earlier fixed copies scrolled
   with the page and each was clipped to its own scene. The object takes its
   side pose (`data-cube="side"` on the layer) once the module's top passes the
   screen's middle (a scroll check, written only on change).
   Every step turns the object and changes its lit faces half-way (A10,
   useStepScroll `onStep`); no kick on landing. Below 1024 the cover renders it
   instead (ProductsCover).
   R8 M7a (OPERATOR): the layer draws FloatingObject (the object engine's
   objects: floppy, CD, USB, DNA, M7b).
   R9 M6 (OPERATOR): phones mount the same FloatingObject in the cover; there is
   no layer or pose there, and the scroll check below only morphs the object
   (objectAt / showFloatingObject). */
export default function Products() {
  const { reduced } = useMotionPolicy();
  const rootRef = useRef<HTMLDivElement>(null);
  const moduleRef = useRef<HTMLDivElement>(null);
  const cubeRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null); // R8 M7b: the `.pv-next` block, for the object map
  const desktop = useMedia(BREAKPOINTS.desktop, true);
  const [pattern, setPattern] = useState(DEFAULT_LIT);
  const reroll = useCallback(() => setPattern((current) => randomLit(current)), []);
  /* R8 M6 (OPERATOR): the cube's pose follows the step, not the eased scroll.
     poseAt(y) is the pose the page has at scrollY y (the same test as the
     fallback scroll check below); a step sets it at its start, from its target,
     over the step's own duration (--pose-ms on the layer). stepUntil pauses the
     fallback while a step runs. */
  const stepUntil = useRef(0);
  const poseAt = useCallback((y: number) => {
    const module = moduleRef.current;
    if (!module) return null;
    const top = module.getBoundingClientRect().top + window.scrollY;
    return top - y <= 0.5 * window.innerHeight ? "side" : "centre";
  }, []);
  const setPose = useCallback(
    (y: number, ms: number) => {
      const layer = cubeRef.current;
      const pose = poseAt(y);
      if (!layer || !pose) return;
      layer.style.setProperty("--pose-ms", `${ms}ms`);
      if (layer.dataset.cube !== pose) layer.dataset.cube = pose;
    },
    [poseAt],
  );
  /* R8 M7b (OPERATOR): the object the page has at scrollY y. Software Code
     onwards uses poseAt's test (the module's top in the screen's upper half):
     the rail's top in the upper half too is the DNA, before that the USB. On the
     cover, the second page (past the same threshold as useCoverStage in
     motion/studioMotion.ts, duplicated here: dist = the cover's overscroll,
     40% of it, or 25% of the viewport when the cover fits) is the CD, the first
     the floppy. The rail and the footer stay the DNA. */
  const objectAt = useCallback((y: number): ObjectId => {
    const module = moduleRef.current;
    const rail = railRef.current;
    const root = rootRef.current;
    if (!module || !rail || !root) return "floppy";
    const half = 0.5 * window.innerHeight;
    if (module.getBoundingClientRect().top + window.scrollY - y <= half) {
      return rail.getBoundingClientRect().top + window.scrollY - y <= half ? "dna" : "usb";
    }
    const cover = root.querySelector<HTMLElement>(".pv-cover");
    const dist = Math.max(0, (cover?.offsetHeight ?? 0) - window.innerHeight);
    const threshold = dist > 0 ? dist * 0.4 : window.innerHeight * 0.25;
    return y > threshold ? "cd" : "floppy";
  }, []);
  /* R8 M7b: the object as React state too: it is what FloatingObject renders at
     rest under reduced motion and on the first paint (it does not touch d in
     motion mode, see FloatingObject.tsx) */
  const [objectId, setObjectId] = useState<ObjectId>("floppy");
  // A10: the cube tilts during the step and its faces change half-way
  const onStep = useCallback(
    (direction: 1 | -1, durationMs: number, to: number) => {
      stepUntil.current = performance.now() + durationMs;
      setPose(to, durationMs);
      /* R8 M7a (OPERATOR): the object engine's step: a full turn, the reroll half-way.
         R8 M7b: and the morph to the object at the step's target. */
      const target = objectAt(to);
      setObjectId(target);
      stepFloatingObject(direction, durationMs, reroll, target);
    },
    [objectAt, reroll, setPose],
  );

  useSceneReveal(rootRef, reduced);
  useCoverStage(rootRef, ".pv-cover", reduced); // N4 P-M: the cover's second page (data-stage2)
  useBoundaryNav(rootRef, moduleRef, ".masthead--products", ".cmh"); // A8: the V3 card
  useNavIdle(rootRef);
  // A3: one gesture, one rise; N4 P-M: the cover rests on a second page as Studio / Services
  // R9 M10: on phones one screen per swipe (no onStep: the cover reads the scroll); stops: the .exe column, Software Code, each .step
  useStepScroll(rootRef, ".pin-snap, .step", reduced, {
    onStep,
    phoneStops: ".pv-cover__whois-col, .pv-code, .step",
  });
  useEffect(reroll, [reroll]);
  /* B1: the one cube takes its side pose once the module's top is in the
     screen's upper half (desktop: the layer only exists there). R7 fix pass: a
     scroll check (one read per frame at most, a write only on change) instead
     of an IntersectionObserver, which missed a jump past the module in one
     frame (End under reduced motion, a scrollbar drag, a scroll restore).
     R8 M6 (OPERATOR): now only the fallback for what bypasses a step (End /
     Home, a scrollbar drag, a restore): it skips while a step runs and, when
     it sets the pose, uses the default duration (--pose-ms removed). A timer
     re-checks once the step ends, in case it was cut short. */
  useEffect(() => {
    /* R9 M6: on phones there is no layer (the cover mounts the object), so only
       the object check below runs */
    const layer = cubeRef.current;
    let frame = 0;
    let timer = 0;
    let first = true;
    const update = () => {
      frame = 0;
      if (performance.now() < stepUntil.current) return;
      const pose = poseAt(window.scrollY);
      if (layer && pose && layer.dataset.cube !== pose) {
        layer.style.removeProperty("--pose-ms");
        layer.dataset.cube = pose;
      }
      /* R8 M7b (OPERATOR): the object too (a morph with no turn; a no-op when
         it is already shown). The first check, on mount, snaps, so a reload
         mid-page shows the right object at once. */
      const object = objectAt(window.scrollY);
      setObjectId(object);
      showFloatingObject(object, first);
      first = false;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onScroll = () => {
      schedule();
      window.clearTimeout(timer);
      const wait = stepUntil.current - performance.now();
      if (wait > 0) timer = window.setTimeout(schedule, wait + 50);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", schedule);
    };
  }, [desktop, poseAt, objectAt]);

  return (
    <div className="r11 r11--products page-snap" ref={rootRef}>
      {/* B1: the one desktop cube, behind the scenes (global.css .pv-cube-layer) */}
      {desktop && (
        /* R7 fix pass: the layer (not the cube) spawns last on arrival, as the
           cover cube did, so the reveal's transition never replaces the
           cube's own pose transition (translate, scale) */
        <div className="pv-cube-layer" ref={cubeRef} aria-hidden="true" data-spawn data-art="" style={index(4)}>
          {/* R8 M7a (OPERATOR): the object engine (floppy, CD, USB, DNA); phones mount it in ProductsCover (R9 M6) */}
          <FloatingObject className="pv-float" pattern={pattern} reduced={reduced} object={objectId} />
        </div>
      )}
      {/* N4 P-H A-14: the page body is the main landmark; the footer is its contentinfo. */}
      <main className="pv">
        <h1 className="sr-only">Products</h1>

        <ProductsCover pattern={pattern} reduced={reduced} object={objectId} />

        <span className="pin-snap" aria-hidden="true" />
        <div className="pv-scene" data-module ref={moduleRef}>
          <ProductsSoftwareCode onSelect={reroll} reduced={reduced} />
        </div>

        <span className="pin-snap" aria-hidden="true" />
        <div className="pv-next" data-module ref={railRef}>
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
