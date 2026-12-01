/* Services R4 S2: Workshops, the red section's scene. One module on the red ground: the underlined title, the
   copy and four chips (toggle buttons, aria-pressed) on the left, and the
   VoxelRain drawing of the chosen shape on the right, drawn directly on the red
   (no card, no frame). Choosing a chip switches the drawing (voxelShapes.ts,
   VoxelRain.tsx) and the caption under the chips. The LLM chip's drawing carries
   its wires, drawn over the cubes. The newsletter chip sits under the caption.

     desktop   one step of 1440 x 908 units: the left block (title, copy, chips,
               caption, newsletter) and the drawing are each centred on the
               screen's horizontal midline; each is centred in its half, measured
               from the page's margin lines (--card-x; the left block at 384 and
               the drawing at 1056 at 1440). The drawing is pick-up and
               throw-able with a fine pointer (the Formation pile pattern).
     phones    one snap step: title, copy, chips, caption, newsletter, then the
               drawing. */
import { useState } from "react";
import type { CSSProperties } from "react";
import { CtaChip } from "../CtaChip";
import { VoxelRain } from "./VoxelRain";
import { FORMATION_SHAPES, FORMATION_WIRED, LLM_LINK_SLOTS } from "./voxelShapes";
import { FORMATION_LINK, FORMATION_THROW, WORKSHOPS_COPY, WORKSHOP_CHIPS } from "../../data/servicesScenes";
import { index } from "../../motion/studioMotion";

/* the drawings sit centred on the pile window (x768, y3727, voxelShapes.ts); the
   frame is square, so the window is 800 x 800 */
const VIEW_BOX = "368 3327 800 800";
/* the LLM wires: each joins two cubes of the LLM shape (VoxelRain follows them) */
const WIRE_LINKS = { shape: FORMATION_WIRED, pairs: LLM_LINK_SLOTS } as const;

export function WorkshopsScene({ reduced }: { reduced: boolean }) {
  const [selected, setSelected] = useState(0);
  const chip = WORKSHOP_CHIPS[selected];

  return (
    <section className="sv-ws" aria-labelledby="services-workshops" data-module="workshops" data-scene>
      <div className="sv-ws__step step">
        <div className="sv-ws__text">
          <h2 className="sv-ws__title" id="services-workshops" data-spawn style={index(0)}>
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
                {/* R10 M1 (images 15, 16): the shared list marker, filled when pressed */}
                <span className="r1-list__dot" aria-hidden="true" />
                {item.label}
              </button>
            ))}
          </div>
          <p className="sv-ws__caption" data-spawn style={index(3)}>
            {chip.caption}
          </p>
          <CtaChip className="sv-ws__join" to={FORMATION_LINK.to} label={FORMATION_LINK.label} />
        </div>

        <div className="sv-ws__pile" aria-hidden="true" data-spawn style={index(3)}>
          <VoxelRain
            className="sv-ws__vx"
            shapes={FORMATION_SHAPES}
            active={chip.shape}
            reduced={reduced}
            viewBox={VIEW_BOX}
            tone="pile"
            rain={460}
            enterDelay={0.4}
            throwable={FORMATION_THROW}
            links={WIRE_LINKS}
            overlay={
              <g className="sv-ws__wires" data-active={chip.shape === FORMATION_WIRED}>
                {LLM_LINK_SLOTS.map((_, i) => (
                  <path key={i} className="sv-ws__wire" data-wire pathLength={1} style={{ "--i": i } as CSSProperties} />
                ))}
              </g>
            }
          />
        </div>

        <span className="sv-ws__sq" aria-hidden="true" />
      </div>
    </section>
  );
}
