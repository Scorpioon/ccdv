import { CoverMasthead } from "../CoverMasthead";
import { Chip } from "../studio/studioMarks";
import { FloatingObject } from "./FloatingObject";
import type { LitPattern } from "./LitCube";
import type { ObjectId } from "./objects";
import { PRODUCTS_INTRO } from "../../data/productsContent";
import { index } from "../../motion/studioMotion";
import { BREAKPOINTS, useMedia } from "../../motion/media";

/* Products V2 cover (PRODUCTS_v2.svg y0..1243.73). The identity lockup,
   `collapse`, the loose squares and the .exe chip sit exactly where
   StudioCover puts them (same 1440 geometry, x1.0667 on this 1536 artboard),
   here light-on-ink with the green accent; the floating object replaces
   Studio's sphere. Phones (PRODUCTS_responsive_v2.svg y50..557) show the V3
   card and the object, then (R9 M6) the .exe card as its own screen, as the
   Studio / Services Whois column.

   The lockup is not a link (as on Studio); `collapse` goes Home (NAV-T3). Its
   title is brand text, not the page heading — the route's h1 is "Products".
   P1b: the pieces spawn in reading order, as on Studio / Services (the cube
   last), so a swap into Products no longer paints the cube before the page.

   B1 (t_20261126_ccdvn6polish): the object is rendered here only below 1024. On
   desktop the one object is the route's layer (products.tsx), so exactly one
   FloatingObject is mounted at a time.
   R9 M6 (OPERATOR): the phone cover mounts the same FloatingObject (the floppy,
   morphing to the object the route's scroll check names, `object`) in place of
   FloatingCube.

   A8 (OPERATOR): the lockup, `collapse` and squares a / b are Masthead V3
   (CoverMasthead), the light card on the ink. Phones show the cover for the
   card alone (global.css).
   W-P1 (OPERATOR): the phone `v` that folded the intro is gone. The Whois copy
   is shown in full on every width, as on the Studio and Services covers; only
   desktop stages paragraphs 2 and 3 (data-later). */
export function ProductsCover({
  pattern,
  reduced,
  object,
}: {
  pattern: LitPattern;
  reduced: boolean;
  object: ObjectId;
}) {
  const desktop = useMedia(BREAKPOINTS.desktop, true);

  return (
    <section className="pv-cover" aria-label="CCDV" data-module>
      {/* P1b CORR03: the 1536 x 1243.73 frame; on desktop it scales to fit
          the screen height and centres, as the Studio / Services cover frames
          (global.css) */}
      <div className="pv-cover__frame">
        <CoverMasthead page="Products" />
        <span className="pv-cover__sq pv-cover__sq--c" aria-hidden="true" data-spawn style={index(2)} />
        <span className="pv-cover__sq pv-cover__sq--d" aria-hidden="true" data-spawn style={index(2)} />
        <span className="pv-cover__sq pv-cover__sq--e" aria-hidden="true" data-spawn style={index(2)} />

        {/* B1 / R9 M6: the phone cover's object only; desktop's is the route layer */}
        {!desktop && (
          <FloatingObject className="pv-cover__cube" pattern={pattern} reduced={reduced} spawn={4} object={object} />
        )}

        {/* R4 P2: the sticky Whois column (as Studio .cv__whois-col) */}
        <div className="pv-cover__whois-col">
        <div className="pv-cover__whois" data-spawn style={index(3)}>
          <Chip tone="ink" as="p" className="pv-chip pv-cover__chip">
            {/* R9 M4 (R9-D5): the chip reads .exe\\ (was Whois\\) */}
            {".exe\\\\"}
          </Chip>
          {/* N4 P-M: the text is staged over the cover's two pages; the first
              paragraph is on the first, the rest arrive with the second
              (data-later, global.css, read with the root's data-stage2) */}
          {PRODUCTS_INTRO.map((line, i) => (
            <p key={line} {...(i >= 1 ? { "data-later": "", style: index(i - 1) } : {})}>
              {line}
            </p>
          ))}
        </div>
        </div>
      </div>
    </section>
  );
}
