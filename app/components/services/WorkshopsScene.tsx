/* Services R4 S2: Workshops, replacing the Formation scene (FormationScene.tsx is
   unmounted and kept). The underlined title, the copy, four chips (toggle
   buttons, aria-pressed) and a dark card with the framed VoxelRain drawing of the
   chosen shape and its light caption pill. Choosing a chip switches the caption
   and the drawing (the same shapes and engine as Formation: voxelShapes.ts,
   VoxelRain.tsx).

     phones    two snap steps: step 1 = title, copy, chips, card; step 2 = the
               newsletter chip pushed to the bottom with a small square, then the
               footer (SiteFooter, in the route).
     desktop   two steps of one screen: step 1 = title, copy and chips on the
               left, the card on the right, with hairline paths from the card
               (sv-ws__path, ids sv-ws-path-N: placeholder geometry, to be fixed
               against the cubes); step 2 = the newsletter chip and a square. */
import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import type { CSSProperties } from "react";
import { CtaChip } from "../CtaChip";
import { VoxelRain } from "./VoxelRain";
import { FORMATION_SHAPES, FORMATION_WIRED, LLM_LINK_SLOTS, LLM_WIRES } from "./voxelShapes";
import { FORMATION_LINK, WORKSHOPS_COPY, WORKSHOP_CHIPS } from "../../data/servicesScenes";
import { index } from "../../motion/studioMotion";

/* the drawings sit centred on the Formation pile's window (x768, y3727); the
   frame is square, so the window is 800 x 800 */
const VIEW_BOX = "368 3327 800 800";
/* the LLM drawing's wires follow their cubes (VoxelRain `links`), as Formation */
const WIRE_LINKS = { shape: FORMATION_WIRED, pairs: LLM_LINK_SLOTS } as const;

/* desktop hairlines from the card to the drawing (1440 x 908 step units).
   R4 Phase 2: each path runs from the MIDPOINT of the card's left edge to the
   upper-left vertex of one of the PATH_COUNT leftmost cubes, measured from the
   rendered geometry (see useWorkshopPaths), so there is no gap. */
const PATH_COUNT = 3;

/* Desktop only (>= 1024): measure the card and the rendered cubes (<use data-i>) in
   screen space and write each path in the step's 1440 x 908 units (the step is
   1440u wide, so one scale factor). A cube's hexagon has its top vertex at the
   origin and its upper-left vertex at (left edge, 25% of its height). Re-measured
   every frame for 3 s after a chip change (the voxels move to the new shape),
   and on resize. */
function useWorkshopPaths(
  stepRef: RefObject<HTMLDivElement | null>,
  cardRef: RefObject<HTMLDivElement | null>,
  pathsRef: RefObject<SVGSVGElement | null>,
  selected: number,
) {
  useEffect(() => {
    const step = stepRef.current;
    const card = cardRef.current;
    const svg = pathsRef.current;
    if (!step || !card || !svg) return;
    const query = window.matchMedia("(min-width: 1024px)");
    let frame = 0;
    let until = performance.now() + 3000;
    const measure = () => {
      const paths = svg.querySelectorAll<SVGPathElement>(".sv-ws__path");
      if (!query.matches) {
        paths.forEach((path) => path.setAttribute("d", ""));
        return;
      }
      const s = step.getBoundingClientRect();
      if (!s.width) return;
      const k = 1440 / s.width;
      const c = card.getBoundingClientRect();
      const sx = (c.left - s.left) * k;
      const sy = (c.top + c.height / 2 - s.top) * k;
      const cubes = Array.from(card.querySelectorAll<SVGUseElement>("use[data-i]"))
        .filter((node) => node.getAttribute("opacity") !== "0")
        .map((node) => node.getBoundingClientRect())
        .filter((r) => r.width > 0 && r.height > 0)
        .sort((a, b) => a.left - b.left)
        .slice(0, PATH_COUNT);
      paths.forEach((path, i) => {
        const r = cubes[i];
        if (!r) {
          path.setAttribute("d", "");
          return;
        }
        const vx = (r.left - s.left) * k;
        const vy = (r.top + r.height * 0.25 - s.top) * k;
        path.setAttribute("d", `M${sx.toFixed(2)} ${sy.toFixed(2)}L${vx.toFixed(2)} ${vy.toFixed(2)}`);
      });
    };
    const tick = () => {
      measure();
      frame = performance.now() < until ? requestAnimationFrame(tick) : 0;
    };
    const restart = () => {
      until = performance.now() + 3000;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    restart();
    window.addEventListener("resize", restart);
    return () => {
      window.removeEventListener("resize", restart);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [stepRef, cardRef, pathsRef, selected]);
}

export function WorkshopsScene({ reduced }: { reduced: boolean }) {
  const [selected, setSelected] = useState(0);
  const chip = WORKSHOP_CHIPS[selected];
  const stepRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const pathsRef = useRef<SVGSVGElement>(null);
  useWorkshopPaths(stepRef, cardRef, pathsRef, selected);

  return (
    <section className="sv-ws" aria-labelledby="services-workshops" data-module="workshops" data-scene>
      <div className="sv-ws__step sv-ws__step--one step" ref={stepRef}>
        <h2 className="sv-fm__title sv-ws__title" id="services-workshops" data-spawn style={index(0)}>
          Workshops
        </h2>
        <p className="sv-ws__copy" data-spawn style={index(1)}>
          {WORKSHOPS_COPY}
        </p>
        <div
          className="sv-ws__chips"
          role="group"
          aria-label="Workshop topics: choose one to show its drawing and caption"
          data-spawn
          style={index(2)}
        >
          {WORKSHOP_CHIPS.map((item, i) => (
            <button
              key={item.key}
              type="button"
              className="sv-ws__chip"
              aria-pressed={selected === i}
              onClick={() => setSelected(i)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="sv-ws__card" data-spawn style={index(3)} ref={cardRef}>
          <div className="sv-ws__frame" aria-hidden="true">
            <VoxelRain
              className="sv-ws__vx"
              shapes={FORMATION_SHAPES}
              active={chip.shape}
              reduced={reduced}
              viewBox={VIEW_BOX}
              tone="card"
              rain={460}
              enterDelay={0.4}
              links={WIRE_LINKS}
            >
              <g className="sv-ws__wires" data-active={chip.shape === FORMATION_WIRED}>
                {LLM_WIRES.map((d, i) => (
                  <path key={i} className="sv-ws__wire" data-wire d={d} style={{ "--i": i } as CSSProperties} />
                ))}
              </g>
            </VoxelRain>
          </div>
          <p className="sv-ws__caption">{chip.caption}</p>
        </div>
        <svg className="sv-ws__paths" ref={pathsRef} viewBox="0 0 1440 908" fill="none" aria-hidden="true" focusable="false">
          {Array.from({ length: PATH_COUNT }, (_, i) => (
            <path key={i} id={`sv-ws-path-${i}`} className="sv-ws__path" d="" />
          ))}
        </svg>
      </div>

      <div className="sv-ws__step sv-ws__step--join step">
        <CtaChip className="sv-ws__join" to={FORMATION_LINK.to} label={FORMATION_LINK.label} />
        <span className="sv-ws__sq" aria-hidden="true" />
      </div>
    </section>
  );
}
