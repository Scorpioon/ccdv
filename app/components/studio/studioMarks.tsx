/* Studio marks (R3 OPUS CORR01). Every path below is copied verbatim from the
   V2 originals in work_assets/webdesign_responsive_v2 and kept in that
   artboard's coordinates (each viewBox is a window on the artboard):
     FB_R4_5.svg         desktop, 1440 x 4060
     STUDIO_resp3-1.svg  mobile, 390 x 4968
   Nothing here is redrawn by eye. Sizes come from CSS (global.css, "STUDIO R3
   OPUS CORR01"), which places each mark at its artboard position in --u (desktop)
   or px (phones). */
import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { useFrameSpread } from "../../motion/frameSpread";
import { useRetype } from "../../motion/retype";
import { MOTION } from "../../motion/tokens";
import type { ToolletIconName } from "../../data/studioApproach";

/* The small eight-tooth gear of the chips (Whois, \\Studio Approach, Toolbelt):
   FB_R4_5 Whois chip, box 60..73.19 x 318..331.19. The centre dot is the chip's
   own ground, so it is drawn in `--chip-ground`. */
const CHIP_GEAR =
  "M67.8955 320.614C67.8955 320.923 68.2692 321.078 68.4879 320.859L70.0905 319.257C70.2261 319.122 70.4458 319.122 70.5813 319.257L71.9304 320.606C72.0659 320.742 72.0659 320.961 71.9304 321.097L70.3278 322.7C70.1092 322.918 70.264 323.292 70.5732 323.292H72.8405C73.0321 323.292 73.1875 323.447 73.1875 323.639V325.548C73.1875 325.74 73.0321 325.896 72.8405 325.896H70.5742C70.265 325.896 70.1101 326.269 70.3288 326.488L71.9313 328.09C72.0669 328.226 72.0668 328.446 71.9312 328.581L70.5813 329.931C70.4458 330.066 70.2261 330.066 70.0906 329.93L68.4879 328.328C68.2693 328.109 67.8955 328.264 67.8955 328.573V330.84C67.8955 331.032 67.7401 331.188 67.5485 331.188H65.639C65.4474 331.188 65.292 331.032 65.292 330.84V328.573C65.292 328.264 64.9181 328.109 64.6995 328.328L63.097 329.931C62.9614 330.067 62.7417 330.067 62.6061 329.931L61.2561 328.581C61.1206 328.446 61.1206 328.226 61.2561 328.091L62.8587 326.488C63.0774 326.269 62.9225 325.896 62.6133 325.896H60.347C60.1554 325.896 60 325.74 60 325.548V323.639C60 323.447 60.1554 323.292 60.347 323.292H62.6133C62.9225 323.292 63.0774 322.918 62.8587 322.7L61.2561 321.097C61.1206 320.961 61.1206 320.742 61.2561 320.606L62.6062 319.256C62.7417 319.121 62.9614 319.121 63.097 319.256L64.6996 320.859C64.9182 321.077 65.292 320.923 65.292 320.613V318.347C65.292 318.155 65.4474 318 65.639 318H67.5485C67.7401 318 67.8955 318.155 67.8955 318.347V320.614Z";

export function ChipGear({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="60 318 13.1875 13.1875" aria-hidden="true" focusable="false">
      <path d={CHIP_GEAR} fill="currentColor" />
      <circle cx="66.6896" cy="324.598" r="0.959088" fill="var(--chip-ground)" />
    </svg>
  );
}

/* A9 (OPERATOR): the Approach toollet chips carry a mark for what their text
   says instead of the gear. Drawn here, not copied from an original, in the
   chip gear's own grammar: the same 13.1875 box, solid currentColor, rounded
   joints, at most one knock-out in `--chip-ground` (the gear's centre dot). */
export function ToolletIcon({ name, className }: { name: ToolletIconName; className?: string }) {
  const ground = "var(--chip-ground)";
  return (
    <svg className={className} viewBox="0 0 13.1875 13.1875" aria-hidden="true" focusable="false">
      {name === "inspect" && (
        <>
          <circle cx="5.4" cy="5.4" r="4.6" fill="currentColor" />
          <circle cx="5.4" cy="5.4" r="2.3" fill={ground} />
          <line x1="8.7" y1="8.7" x2="12" y2="12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
      {name === "define" && (
        <>
          <rect x="1.6" y="0" width="10" height="13.1875" rx="0.35" fill="currentColor" />
          <path d="M3.6 3H9.6V4.1H3.6ZM3.6 6H9.6V7.1H3.6ZM3.6 9H7.4V10.1H3.6Z" fill={ground} />
        </>
      )}
      {name === "toolbox" && (
        <>
          <path d="M4 5V1.35C4 1.16 4.16 1 4.35 1H8.84C9.03 1 9.19 1.16 9.19 1.35V5H7.99V2.2H5.2V5Z" fill="currentColor" />
          <rect x="0" y="4.4" width="13.1875" height="8.4" rx="0.35" fill="currentColor" />
          <rect x="0" y="7.6" width="13.1875" height="0.9" fill={ground} />
          <rect x="5.6" y="6.9" width="2" height="2.3" rx="0.35" fill="currentColor" />
        </>
      )}
      {name === "iterate" && (
        <>
          <path d="M10.41 8.8A4.4 4.4 0 1 1 10.73 5.1" fill="none" stroke="currentColor" strokeWidth="2.2" />
          <path d="M12.31 3.89L11.35 6.79L8.73 5.19Z" fill="currentColor" stroke="currentColor" strokeWidth="0.7" strokeLinejoin="round" />
        </>
      )}
      {name === "code" && (
        <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3.9 2.8L0.9 6.6L3.9 10.4" />
          <path d="M9.3 2.8L12.3 6.6L9.3 10.4" />
          <path d="M7.6 1.6L5.6 11.6" />
        </g>
      )}
      {name === "person" && (
        <>
          <circle cx="6.59" cy="3.4" r="2.9" fill="currentColor" />
          <path d="M0.9 13.1875V11.2C0.9 8.6 3 7.2 6.59 7.2C10.2 7.2 12.29 8.6 12.29 11.2V13.1875Z" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

/* A11 (OPERATOR): one mark per Service Index category, on that category's
   "\\What we deliver" chips; the same grammar as ToolletIcon. Strategy a
   crosshair, Product an app window, Experience a pointer, AI / R&D a spark,
   Automation a bolt; an unknown id keeps the gear. */
export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const ground = "var(--chip-ground)";
  const join = { stroke: "currentColor", strokeWidth: 0.6, strokeLinejoin: "round" as const };
  let mark: ReactNode;
  switch (name) {
    case "strategy":
      mark = (
        <>
          <circle cx="6.59" cy="6.59" r="4.3" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="6.59" cy="6.59" r="1.5" fill="currentColor" />
          <path
            d="M6.59 0.5V2.6M6.59 10.6V12.7M0.5 6.59H2.6M10.6 6.59H12.7"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </>
      );
      break;
    case "product":
      mark = (
        <>
          <rect x="0.6" y="1.4" width="12" height="10.4" rx="0.35" fill="currentColor" />
          <rect x="1.8" y="4.2" width="9.6" height="6.4" fill={ground} />
        </>
      );
      break;
    case "experience":
      mark = <path d="M2.2 0.8L11.4 7.2L7.3 7.9L9.6 12.2L7.8 13.1L5.5 8.8L2.2 11.6Z" fill="currentColor" {...join} />;
      break;
    case "ai-rnd":
      mark = (
        <path
          d="M6.59 0.4C7.1 4.4 8.8 6.1 12.8 6.59C8.8 7.1 7.1 8.8 6.59 12.8C6.1 8.8 4.4 7.1 0.4 6.59C4.4 6.1 6.1 4.4 6.59 0.4Z"
          fill="currentColor"
        />
      );
      break;
    case "automatization":
      mark = <path d="M7.8 0.4L1.8 7.6H6L5.2 12.8L11.4 5.4H7.2Z" fill="currentColor" {...join} />;
      break;
    default:
      return <ChipGear className={className} />;
  }
  return (
    <svg className={className} viewBox="0 0 13.1875 13.1875" aria-hidden="true" focusable="false">
      {mark}
    </svg>
  );
}

/* A label chip: gear + text on a solid plate. `ink` is the Whois chip (black
   plate, light text), `light` the Toolbelt chips (light plate, black text),
   `lilac` the \\Studio Approach strip. `red` is the Services R1 strip (the same
   strip in the Services accent; its CSS lives in the SERVICES R1 block).
   `icon` (A9) replaces the gear. */
export function Chip({
  tone,
  as: Tag = "span",
  className,
  id,
  icon,
  children,
}: {
  tone: "ink" | "light" | "lilac" | "red";
  as?: "span" | "p" | "h2" | "h3" | "h4";
  className?: string;
  id?: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Tag className={`chip chip--${tone}${className ? ` ${className}` : ""}`} id={id}>
      {icon ?? <ChipGear className="chip__gear" />}
      <span className="chip__text">{children}</span>
    </Tag>
  );
}

/* [Work approach] (was [Build with WrkOps™], R8 M2): the joined gear tab + label pill, one black silhouette
   with concave fillets where the two meet (E04). Desktop FB_R4_5 x48..365.07,
   y2212..2311; mobile STUDIO_resp3-1 x48..342, y2684.25..2776.05. The gear is
   the chip gear at the drawing's own size (CSS). */
const BUILD_CHIP_D =
  "M48 2253.41C48 2258.93 52.4771 2263.41 58 2263.41H87C92.5229 2263.41 97 2267.89 97 2273.41V2301C97 2306.52 101.477 2311 107 2311H355.066C360.589 2311 365.066 2306.52 365.066 2301V2269C365.066 2263.48 360.589 2259 355.066 2259H109.41C103.887 2259 99.4102 2254.52 99.4102 2249V2222C99.4102 2216.48 94.933 2212 89.4102 2212H58C52.4771 2212 48 2216.48 48 2222V2253.41Z";
const BUILD_CHIP_M =
  "M48 2722.65C48 2727.77 52.1514 2731.92 57.2725 2731.92H84.163C89.2841 2731.92 93.4355 2736.07 93.4355 2741.19V2766.77C93.4355 2771.9 97.587 2776.05 102.708 2776.05H332.727C337.849 2776.05 342 2771.9 342 2766.77V2737.1C342 2731.98 337.849 2727.83 332.727 2727.83H104.942C99.8214 2727.83 95.6699 2723.68 95.6699 2718.56V2693.52C95.6699 2688.4 91.5185 2684.25 86.3974 2684.25H57.2725C52.1514 2684.25 48 2688.4 48 2693.52V2722.65Z";

/* R8 M2 (OPERATOR): the Build badge reads "Work approach" (no brackets, no ™),
   so its pill is narrower than the drawn one. The label is monospace (Victor
   Mono, advance 0.6em; the woff2 could not be read here, 0.6 is the family's
   known 600/1000). Old text = "[Build with WrkOps" 18 + ™ (0.5 + 0.04 em) + "]"
   1 = 19.54em; new = "Work approach" 13em. delta = (19.54 - 13) x 0.6 x font:
     desktop 6.54 x 0.6 x 21.82u = 85.622u -> right edge 365.066 -> 279.444
             (viewBox / box width 317.066 -> 231.444)
     phone   6.54 x 0.6 x 17.46k = 68.513k -> right edge 342 -> 273.487
             (viewBox / box width 294 -> 225.487)
   Only the pill's right-side x values (edge, edge - 10, edge - 4.477 control)
   move; everything else is the drawing's. JoinedChip keeps the original. */
const BUILD_APPROACH_LABEL = "Work approach";
const shiftX = (d: string, xs: number[], dx: number) =>
  xs.reduce((p, x) => p.replace(new RegExp(`(?<![\\d.])${String(x).replace(".", "\\.")}(?![\\d.])`, "g"), String(+(x - dx).toFixed(3))), d);
const APPROACH_DX_D = 85.622;
const APPROACH_DX_M = 68.513;
const APPROACH_D = shiftX(BUILD_CHIP_D, [355.066, 360.589, 365.066], APPROACH_DX_D);
const APPROACH_M = shiftX(BUILD_CHIP_M, [332.727, 337.849, 342], APPROACH_DX_M);
const APPROACH_R_D = 365.066 - APPROACH_DX_D;
const APPROACH_R_M = 342 - APPROACH_DX_M;
/* the blob stage: the tab and the pill as two separate rounded rects (the
   drawing's own numbers) fused by the goo filter while the pill grows */
const GOO_STD = 4;

/* R8 M2: the typed label. One instance per "seen" cycle (keyed by the parent),
   so each replay starts again from "". useRetype's first `enter` run waits
   arriveLead2 + medium (540ms) by itself, so `active` is raised at 1400 - 540 =
   860ms and the first character lands at ~1.4s, right after the blob. */
const TYPE_ARM_MS = 1400 - (MOTION.arriveLead2 + MOTION.medium);
function ApproachLabel() {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setActive(true), TYPE_ARM_MS);
    return () => window.clearTimeout(t);
  }, []);
  const shown = useRetype(BUILD_APPROACH_LABEL, { mode: "enter", reduced: false, active, id: "studio-approach-chip", from: "" });
  return <>{shown}</>;
}

function ApproachGoo({ gooId, tab, pill }: { gooId: string; tab: [number, number, number, number, number]; pill: [number, number, number, number] }) {
  const [tx, ty, tw, th, r] = tab;
  const [px, py, pw, ph] = pill;
  const [vx, vy, vw, vh] = [tx - 12, ty - 12, px + pw - tx + 24, Math.max(ty + th, py + ph) - ty + 24];
  return (
    <>
      <defs>
        <filter id={gooId} filterUnits="userSpaceOnUse" x={vx} y={vy} width={vw} height={vh} colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation={GOO_STD} result="b" />
          <feColorMatrix in="b" type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 18 -7" />
        </filter>
      </defs>
      <g className="bc__goo" filter={`url(#${gooId})`}>
        <rect className="bc__goo-tab" x={tx} y={ty} width={tw} height={th} rx={r} fill="currentColor" />
        <rect className="bc__goo-pill" x={px} y={py} width={pw} height={ph} rx={r} fill="currentColor" />
      </g>
    </>
  );
}

export function BuildChip({ id, reduced = false }: { id: string; reduced?: boolean }) {
  const uid = `bcg-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const ref = useRef<HTMLHeadingElement>(null);
  /* armed = the closest .bu is data-seen; cycle counts the arrivals so the label
     remounts (and retypes from "") on every replay. SSR / no-JS / reduced: never
     armed, the full label is in the markup and CSS (motion "on" only) never hides it. */
  const [cycle, setCycle] = useState(0);
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (reduced) return;
    const scene = ref.current?.closest<HTMLElement>(".bu");
    if (!scene) return;
    let was = false;
    const sync = () => {
      const now = scene.getAttribute("data-seen") === "true";
      if (now === was) return;
      was = now;
      setArmed(now);
      if (now) setCycle((c) => c + 1);
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(scene, { attributes: true, attributeFilter: ["data-seen"] });
    return () => mo.disconnect();
  }, [reduced]);
  return (
    <h2 className="bc bc--approach" id={id} ref={ref} data-armed={armed ? "true" : undefined}>
      <svg className="bc__shape bc__shape--d" viewBox={`48 2212 ${317.066 - APPROACH_DX_D} 99`} aria-hidden="true" focusable="false">
        <ApproachGoo gooId={`${uid}d`} tab={[48, 2212, 51.41, 51.41, 10]} pill={[97, 2259, APPROACH_R_D - 97, 52]} />
        <path className="bc__crisp" d={APPROACH_D} fill="currentColor" />
      </svg>
      <svg className="bc__shape bc__shape--m" viewBox={`48 2684.25 ${294 - APPROACH_DX_M} 91.8`} aria-hidden="true" focusable="false">
        <ApproachGoo gooId={`${uid}m`} tab={[48, 2684.25, 47.67, 47.67, 9.27]} pill={[93.4355, 2727.83, APPROACH_R_M - 93.4355, 48.22]} />
        <path className="bc__crisp" d={APPROACH_M} fill="currentColor" />
      </svg>
      <ChipGear className="bc__gear" />
      <span className="sr-only">{BUILD_APPROACH_LABEL}</span>
      <span className="bc__text" aria-hidden="true">
        {armed ? <ApproachLabel key={cycle} /> : BUILD_APPROACH_LABEL}
      </span>
    </h2>
  );
}

/* Services R1: the same joined gear tab + label pill (verbatim BUILD_CHIP_D /
   BUILD_CHIP_M silhouettes, unchanged geometry) carrying another label. Shares
   the `.bc` CSS of BuildChip; BuildChip itself is untouched. */
export function JoinedChip({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <h2 className={`bc${className ? ` ${className}` : ""}`} id={id} data-spawn>
      <svg className="bc__shape bc__shape--d" viewBox="48 2212 317.066 99" aria-hidden="true" focusable="false">
        <path d={BUILD_CHIP_D} fill="currentColor" />
      </svg>
      <svg className="bc__shape bc__shape--m" viewBox="48 2684.25 294 91.8" aria-hidden="true" focusable="false">
        <path d={BUILD_CHIP_M} fill="currentColor" />
      </svg>
      <ChipGear className="bc__gear" />
      <span className="bc__text">{children}</span>
    </h2>
  );
}

/* CC.OS title mark: the light hexagon, the black ring, the light -> lilac
   gradient core and the light Y (FB_R4_5 x680.49..764.45, y2809..2905.94; the
   mobile drawing is the same size). The gradient stops are the original's. */
export function CcosHexMark({ id }: { id: string }) {
  return (
    <svg data-illo="" data-illo-keep="" className="cs__mark" viewBox="680.494 2809 83.951 96.94" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="722.47" y1="2832.27" x2="722.47" y2="2882.67" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F2F2F2" />
          <stop offset="1" stopColor="#8654B3" />
        </linearGradient>
      </defs>
      <path d="M722.469 2809L764.445 2833.23V2881.7L722.469 2905.94L680.494 2881.7V2833.23L722.469 2809Z" fill="#F2F2F2" />
      <path d="M722.471 2818.7L756.051 2838.08V2876.86L722.471 2896.25L688.89 2876.86V2838.08L722.471 2818.7Z" fill="#141414" />
      <path d="M722.47 2832.27L744.297 2844.87V2870.07L722.47 2882.67L700.642 2870.07V2844.87L722.47 2832.27Z" fill={`url(#${id})`} />
      <path d="M688.539 2838.08L722.468 2857.47L756.396 2838.08" stroke="#F2F2F2" fill="none" />
      <path d="M722.469 2857.47V2896.24" stroke="#F2F2F2" fill="none" />
    </svg>
  );
}

/* Desktop only: the hairlines of the two Studio blocks (FB_R4_5, 0.5 #141414).
   R8 M1 (OPERATOR): Build and CC.OS are separate screen-tall blocks, so there
   is no line between them; each frame holds its own SVG, rendered as the
   frame's FIRST child so it paints behind the content (a line can no longer
   poke into a card caption or a CTA chip). Each SVG covers its frame exactly
   (Build y2164..2700, CC.OS y2700..3644), so the coordinates are the original
   ones. Each line draws itself once (pathLength 1).
   Services R1 CORR01 round 3 (spread): with the columns spread by g (1440
   units, useFrameSpread) the Build cards and the CC.OS copy / card / cta move
   right and the Build copy left, so the lines follow: the card drops and the
   bus end at +g, the bus's left end is the "See our services" chip's right
   edge (215 - g, the x the original's run to that chip ended at, so the chip's
   right edge is inferred from it, not measured), the arm to the CC.OS card at
   1391.5 + g. g = 0 is the original.
   Build: three card drops + one bus at y2698, from the CTA to the third card.
   CC.OS: the title's right arm down to the copy, and the return from the CTA
   (y3555.04, its vertical centre: top 845.88 + 9.16) under its full width and
   up into the card (to 3500, inside the card, which ends at 3521.88). Both ends
   are hidden by the opaque CTA and card. */
const buildConnectors = (g: number) => [
  `M${585.5 + g} 2661.5V2698M${921.5 + g} 2661.5V2698M${1269 + g} 2661.5V2698M${215 - g} 2698H${1269 + g}`,
];
const ccosConnectors = (g: number) => [
  `M1193 2818H${1391.5 + g}V2968.5`,
  `M${1385 + g} 3555.04H${1042 + g}V3500`,
];

function ConnectorLayer({ viewBox, paths }: { viewBox: string; paths: (g: number) => string[] }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const g = useFrameSpread(svgRef, 1440);
  return (
    <svg ref={svgRef} className="sc" viewBox={viewBox} fill="none" aria-hidden="true" focusable="false" data-scene>
      {paths(g).map((d, i) => (
        <path key={i} className="sc__line" d={d} pathLength={1} style={{ "--i": i } as CSSProperties} />
      ))}
    </svg>
  );
}

export function BuildConnectors() {
  return <ConnectorLayer viewBox="0 2164 1440 536" paths={buildConnectors} />;
}

export function CcosConnectors() {
  return <ConnectorLayer viewBox="0 2700 1440 944" paths={ccosConnectors} />;
}
