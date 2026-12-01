import { useIsPresent } from "motion/react";
import { useRouteArrival } from "../GlobalShell";
import { CcdvPixelMark } from "../marks/CcdvPixelMark";
import { GearMark } from "../marks/GearMark";
import { useRetype } from "../../motion/retype";
import { useMotionPolicy } from "../../motion/reducedMotion";

/* N5 BH1 (OPERATOR): the Home identity panel contents (the section wrapper
   lives in home.tsx). Home is the destination, so the gear and the inline pixel
   mark are decoration, not links. The page h1 names the unit, so the marks are
   aria-hidden (their svgs carry aria-hidden too).
   (R3 S5: the two corner squares are gone.)
   R10 M2 (OPERATOR): arriving at Home types the title (about 1 s), as the
   masthead card types its own (CoverMasthead): each line shows its typed part
   and keeps the rest invisible, so the layout never shifts; the visible lines
   are aria-hidden and the full title is read from the visually hidden twin.
   First load and reduced motion show the full title. */
const TITLE = "Collapse Creative:\nDevelopment Unit";
const LINES = TITLE.split("\n");
const TYPE_MS = 28; // 35 characters ≈ 1 s

export function HomeIdentity() {
  const arrival = useRouteArrival();
  const { reduced } = useMotionPolicy();
  const present = useIsPresent();
  const shown = useRetype(TITLE, { mode: arrival.kind, reduced, active: present, id: "home-title", from: "", charMs: TYPE_MS });
  const typed = shown.split("\n");
  const caret = typed.length - 1;
  return (
    <>
      <div className="hi__mark">
        <GearMark className="hi__gear" fill="#141414" dotFill="#F2F2F2" />
        <CcdvPixelMark variant="inline" className="hi__pixel" fill="#141414" />
      </div>

      <h1 className="hi__title" data-typing={shown !== TITLE || undefined}>
        {LINES.map((line, i) => {
          const part = typed[i] ?? "";
          return (
            <span key={line} className="hi__line" aria-hidden="true" data-caret={i === caret || undefined}>
              <span className="hi__typed">{part}</span>
              <span className="hi__rest">{line.slice(part.length)}</span>
            </span>
          );
        })}
        <span className="sr-only">{LINES.join(" ")}</span>
      </h1>

      <div className="hi__meta">
        <div>[ Part of Collapse Creative ]</div>
        <div>[ hello[@]collapsecreative.com ]</div>
      </div>
    </>
  );
}
