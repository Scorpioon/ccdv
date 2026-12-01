/* Work approach, formerly "Build with WrkOps™" (R8 M2; R3 M05/M06, rebuilt in OPUS CORR01 OC01-05 from FB_R4_5.svg
   y2164..2662 and STUDIO_resp3-1.svg y2636..3705).

   The ink "Work approach\\" chip (a plain `Chip`, R9 M3; it sits first in the
   intro copy block), the intro copy, and three identical black cards
   284.67 x 450 (rx 16.44): the figure fills the card and a compact light
   caption capsule 260.67 x 66 (rx 10) sits 12 inside its lower edge. No card titles, no light lower half (E06/E07/E08). Figures: three
   cubes, the five-column info panel, the gear conveyor, each in its card
   window (artworks.tsx BUILD_FRAMES).
   Desktop: a row at the original's x (CSS). Phones: one step holding one
   controlled carousel (R3 S7: index in state, the track moved by css
   translate, swipe by useRailSwipe; the next slide peeks at the edge; a dot per
   slide). The slides are the intro card, the three Build cards and the closing
   "See our services" card (R9 M9). The phone-only slides and the desktop-only
   copy paragraphs and CTA are display: none at the other width. The page never
   scrolls sideways.
   R8 M1 (OPERATOR): on desktop the block is one screen tall and `.bu__frame`
   is the centred 536u drawing; it holds the Build hairlines (BuildConnectors,
   first child, behind the content). Below 1024 the frame is display: contents.
   R9 M3 (OPERATOR): the copy column (chip, copy, CTA) and the three cards share
   one vertical centre line and equal 48u outer margins in that frame.
   R10 M3 (OPERATOR R10-D4): on phones the h2 chip is visually hidden (it still
   names the section); the intro slide shows an aria-hidden copy of it at its
   top and the short copy (BUILD_INTRO_SHORT). The intro and closing slides are
   inverted (light card, ink text); the closing slide carries the traced cube
   (RubikTrace) above "See our services". */
import { useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { BUILD_FRAMES, CARD_GEAR_PITCH, GearConveyor, ThreeCubes, WritingDiagram } from "./artworks";
import { CtaChip } from "../CtaChip";
import { RubikTrace } from "../services/RubikCube";
import { BuildConnectors, Chip } from "./studioMarks";
import { BUILD_CARDS, BUILD_INTRO, BUILD_INTRO_SHORT } from "../../data/studioApproach";
import { index } from "../../motion/studioMotion";
import { useRailSwipe } from "../../motion/useRailSwipe";

/* intro slide, three Build cards, closing slide */
const SLIDE_COUNT = BUILD_CARDS.length + 2;

export function BuildScene({ reduced }: { reduced: boolean }) {
  const [current, setCurrent] = useState(0);
  const go = (to: number) => setCurrent(Math.min(SLIDE_COUNT - 1, Math.max(0, to)));
  const swipe = useRailSwipe({ count: SLIDE_COUNT, index: current, setIndex: go, reduced });

  const art: Record<(typeof BUILD_CARDS)[number]["key"], ReactNode> = {
    cubes: <ThreeCubes reduced={reduced} frame={BUILD_FRAMES.cubes} />,
    panel: <WritingDiagram reduced={reduced} frame={BUILD_FRAMES.panel} />,
    gear: <GearConveyor reduced={reduced} frame={BUILD_FRAMES.gear} pitch={CARD_GEAR_PITCH} />,
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const delta = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!delta) return;
    event.preventDefault();
    go(current + delta);
  };

  return (
    <section className="bu" aria-labelledby="studio-build" data-scene>
      <div className="bu__frame">
      <BuildConnectors />
      <div className="bu__intro step step--phone" data-module>
        <div className="bu__copy" data-spawn style={index(1)}>
          <Chip tone="ink" as="h2" id="studio-build" className="bu__chip">
            {"Work approach\\\\"}
          </Chip>
          {BUILD_INTRO.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <CtaChip to="/services" label="See our services" arrow={"↗"} spawn />
        </div>

        <div className="bu__cards-wrap" ref={swipe.ref} style={swipe.style}>
          <div
            className="bu__cards"
            role="group"
            aria-roledescription="carousel"
            aria-label="WrkOps practice"
            tabIndex={0}
            onKeyDown={onKeyDown}
          >
            <article
              className="bu__card bu__slide bu__slide--intro"
              role="group"
              aria-roledescription="slide"
              aria-label={`1 of ${SLIDE_COUNT}`}
            >
              <div className="bu__slide-chip" aria-hidden="true">
                <Chip tone="ink">{"Work approach\\\\"}</Chip>
              </div>
              {BUILD_INTRO_SHORT.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </article>
            {BUILD_CARDS.map((card, i) => (
              <article
                key={card.key}
                className="bu__card"
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 2} of ${SLIDE_COUNT}`}
                data-spawn
                style={index(i + 2)}
              >
                <div className="bu__art" aria-hidden="true">
                  {art[card.key]}
                </div>
                <p className="bu__caption">{card.caption}</p>
              </article>
            ))}
            <article
              className="bu__card bu__slide bu__slide--close"
              role="group"
              aria-roledescription="slide"
              aria-label={`${SLIDE_COUNT} of ${SLIDE_COUNT}`}
              /* the CTA is only reachable (Tab) once its slide is shown; off-slide it sat clipped and invisible */
              inert={current !== SLIDE_COUNT - 1}
            >
              <RubikTrace />
              <CtaChip to="/services" label="See our services" arrow={"↗"} />
            </article>
          </div>
          <div className="bu__dots">
            {Array.from({ length: SLIDE_COUNT }, (_, i) => (
              <button
                key={i}
                type="button"
                className="bu__dot"
                aria-label={`Show slide ${i + 1} of ${SLIDE_COUNT}`}
                aria-current={current === i ? "true" : undefined}
                onClick={() => go(i)}
              />
            ))}
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
