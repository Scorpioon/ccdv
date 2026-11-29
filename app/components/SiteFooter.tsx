import { Link } from "react-router";
import type { TransitionTarget } from "../motion/transitionCoordinator";
import { useTransitionLink } from "./GlobalShell";
import { GearMark } from "./marks/GearMark";
import { CcdvPixelMark } from "./marks/CcdvPixelMark";
import { SocialIcons } from "./marks/SocialIcons";

/* Identical on Home, Studio, Work and Services — the Studio-era coordinate
   match against footer.svg (gear at y53.2, text rows at +59.74/77.74/95.74/
   113.74, columns at x217.69/472.69/583.69) stands; Work/Services were
   checked at the rect level (160-tall dark footer rect at the expected
   page-bottom offset in both pages_work.svg and pages_services.svg) and by
   direct visual comparison of pages_work.png / pages_services.png, not by
   re-deriving every inner coordinate a second time.

   The gear is #CACAC8 and the pixel block #D9D9D9 here, and the gear's centre
   is knocked out in the footer's own ink rather than being light — that is
   what the reference does, so it is transcribed rather than normalised.

   Link text is reproduced verbatim from R1.1 and is editorially provisional.
   All four footer nav entries route as of GF08-B.

   P2 CORR03 (OPERATOR): only the first column keeps its [ ] brackets; links
   are not underlined (global.css). */

const COLUMN_B: { label: string; to?: TransitionTarget }[] = [
  { label: "Studio", to: "/studio" }, // N4 P-H A-15 (OPERATOR): Studio was missing
  { label: "Services", to: "/services" }, // NAV-T3: Services before Work
  { label: "Work", to: "/work" },
  { label: "Products", to: "/products" },
  { label: "Contact", to: "/contact" },
];
/* N4 P-M (OPERATOR): Onlyfans is an inside joke. It links out (href) and is
   attenuated to 50% in CSS (`.footer__joke`), so it reads as an easter egg. */
const COLUMN_C: { label: string; href?: string }[] = [
  { label: "Privacy" },
  { label: "Terms of use" },
  { label: "Legal" },
  { label: "Onlyfans", href: "https://matias.me/nsfw/" },
];

export function SiteFooter() {
  const link = useTransitionLink();
  return (
    <footer className="footer">
      <span className="footer__mark" aria-hidden="true">
        <GearMark className="footer__gear" fill="#CACAC8" dotFill="#202020" />
        <CcdvPixelMark variant="inline" className="footer__pixel" fill="#D9D9D9" />
      </span>

      <div className="footer__col footer__col--a">
        <div>[ COLLAPSE CREATIVE : DEV UNIT ]</div>
        <div>[ hello[@]collapsecreative.com ]</div>
        <div>
          [ Part of <a href="https://collapsecreative.com">collapsecreative.com</a> ]
        </div>
        <div>[ © 2026 ]</div>
      </div>

      <div className="footer__col footer__col--b">
        {/* N5 BH2 (OPERATOR): footer section links go through the coordinator */}
        {COLUMN_B.map((item) => (
          <div key={item.label}>{item.to ? <Link {...link(item.to)}>{item.label}</Link> : item.label}</div>
        ))}
      </div>

      <div className="footer__col footer__col--c">
        {COLUMN_C.map((item) => (
          <div key={item.label}>
            {item.href ? (
              <a className="footer__joke" href={item.href} target="_blank" rel="noopener noreferrer">
                {item.label}
              </a>
            ) : (
              item.label
            )}
          </div>
        ))}
      </div>

      {/* G7: Instagram and LinkedIn; under the lockup on desktop (track 1), under the links on phones (global.css) */}
      <SocialIcons className="footer__social" />
    </footer>
  );
}
