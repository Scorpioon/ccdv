/* Studio artworks, moved out of routes/studio.tsx in R3 (no geometry change).
   Every figure is inline SVG, drawn from the OPERATOR's STUDIO_resp3.svg
   artboard coordinates; see each block's comment. IDs come from useId.
   R3 OPUS CORR01: the three Build card figures take a `frame` viewBox that puts
   them exactly where FB_R4_5.svg draws them inside a 284.67 x 450 card (the V2
   card art is the same geometry, scaled; see BUILD_FRAMES), and the CC.OS globe
   (CcosGyro) replaces BuildGyro. The intro's OrbitMark / GearOutlineMark left
   with the intro beats. */
import { useEffect, useId, useRef } from "react";
import type { RefObject } from "react";
import { IDENT, apply, mul, rotY, useSphereMotion } from "../marks/StudioMobileOrbit";
import { onCoverChange } from "../../motion/routeNav";
import type { Mat3, Vec3 } from "../marks/StudioMobileOrbit";

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/* R3 S3: illustration strokes are the shared token (data-illo, --stroke-illustration). */
export const LILAC = "#A864E2";

/* --- R1-FB001: scroll-reel figures (phones, <768px) ---------------------------
   Geometry is read from the OPERATOR's local STUDIO_resp3.svg (390 wide
   artboard) and kept in artboard coordinates: every viewBox below is a window
   on that artboard. Each figure is hidden by CSS from 768px up (desktop keeps
   its existing composition) and is driven by exactly one loop that runs only
   while the figure is on screen. The verbatim drawing is what renders on the
   server, without JS and under reduced motion; motion only adds attributes. */

const smooth = (value: number) => {
  const v = clamp01(value);
  return v * v * (3 - 2 * v);
};

/* One rAF driver per figure. `step(clock)` gets the running time in seconds
   (time spent off screen never counts, so leaving and returning never jumps)
   and writes attributes straight to the DOM; it is called once with 0 on mount
   so a figure's first painted state is its start state. `rest()` puts the
   verbatim drawing back (cleanup, or motion switched off).
   R9 M5 `hold` (ms; 0 = as before): when the figure is switched off, its last
   frame stays for `hold` ms and only then rests. An arrival inside that window
   carries on from the held clock; a later arrival starts from the beginning and
   fades in. */
export function useVisibleLoop(
  ref: RefObject<Element | null>,
  enabled: boolean,
  step: (clock: number) => void,
  rest: () => void,
  hold = 0,
) {
  const latest = useRef({ step, rest });
  latest.current = { step, rest };
  /* R9 M5: the clock and the pending rest, kept across a switch-off (see `hold`) */
  const parked = useRef({ clock: 0, timer: 0 });
  useEffect(() => {
    const node = ref.current;
    window.clearTimeout(parked.current.timer);
    if (!node || !enabled) return;
    let frame = 0;
    let clock = hold > 0 ? parked.current.clock : 0;
    let last = 0;
    const tick = (now: number) => {
      clock += Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      parked.current.clock = clock;
      latest.current.step(clock);
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };
    /* R9 M5: a fresh start after a rest fades in, so it does not show an empty frame */
    if (hold > 0 && clock === 0 && typeof node.animate === "function")
      node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: "cubic-bezier(0.22, 0.61, 0.36, 1)" });
    latest.current.step(clock);
    /* FLOW-T1: on screen AND not under a curtain (routeNav data-covered) */
    let visible = false;
    const sync = () => (visible && !node.closest("[data-covered]") ? start() : stop());
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            sync();
          });
    if (observer) observer.observe(node);
    else {
      visible = true;
      sync();
    }
    const offCover = onCoverChange(sync);
    return () => {
      observer?.disconnect();
      offCover();
      stop();
      if (hold > 0) {
        parked.current.timer = window.setTimeout(() => {
          parked.current.clock = 0;
          latest.current.rest();
        }, hold);
      } else latest.current.rest();
    };
  }, [ref, enabled]);
  /* R9 M5: an unmount drops a pending rest (declared after the loop, so its cleanup runs last) */
  useEffect(() => () => window.clearTimeout(parked.current.timer), []);
}

/* the eight-tooth gear outline and its lilac core, drawn by the conveyor */
export const GEAR_OUTLINE =
  "M169.454 0H126.602C122.299 0 118.811 3.48828 118.811 7.79129V58.6648C118.811 65.6061 110.418 69.0823 105.51 64.1741L69.5347 28.1988C66.492 25.1561 61.5588 25.1561 58.5161 28.1989L28.2152 58.5005C25.1726 61.5432 25.1726 66.4763 28.2153 69.519L64.2131 105.517C69.1213 110.425 65.6451 118.817 58.7038 118.817H7.79129C3.48828 118.817 0 122.306 0 126.609V169.461C0 173.764 3.48828 177.252 7.79129 177.252H58.6902C65.6315 177.252 69.1077 185.644 64.1994 190.553L28.2046 226.547C25.1619 229.59 25.1619 234.523 28.2046 237.566L58.5054 267.867C61.5481 270.909 66.4812 270.909 69.5239 267.867L105.51 231.881C110.418 226.972 118.811 230.449 118.811 237.39V288.278C118.811 292.581 122.299 296.069 126.602 296.069H169.454C173.757 296.069 177.245 292.581 177.245 288.278V237.359C177.245 230.417 185.637 226.941 190.546 231.849L226.548 267.852C229.591 270.895 234.524 270.895 237.567 267.852L267.869 237.551C270.911 234.509 270.911 229.575 267.869 226.533L231.888 190.553C226.98 185.644 230.456 177.252 237.398 177.252H288.277C292.58 177.252 296.068 173.764 296.068 169.461V126.609C296.068 122.306 292.58 118.817 288.277 118.817H237.383C230.442 118.817 226.966 110.425 231.874 105.517L267.858 69.5327C270.901 66.49 270.901 61.5568 267.858 58.5142L237.557 28.2134C234.514 25.1707 229.581 25.1707 226.539 28.2134L190.546 64.2063C185.637 69.1145 177.245 65.6383 177.245 58.697V7.79129C177.245 3.48828 173.757 0 169.454 0Z";

/* exported (unchanged) for the Services R1 CORR01 Formation gear card */
export const GEAR_CORE =
  "M138.474 164.5C144.369 167.903 151.631 167.903 157.526 164.5C163.421 161.097 167.053 154.807 167.053 148C167.053 141.193 163.421 134.903 157.526 131.5C151.631 128.097 144.369 128.097 138.474 131.5C132.579 134.903 128.947 141.193 128.947 148C128.947 154.807 132.579 161.097 138.474 164.5Z";

export const INK = "#141414";
export const LIGHT = "#F2F2F2";

/* Card windows for the three Build figures (CORR01). FB_R4_5 draws each card
   284.667 x 450 with its figure at the positions below; the figures' own
   artboard geometry is the same drawing, scaled, so each window is the card
   rectangle expressed in the figure's artboard units:
     cubes  lower-left apex (96.41, 184.63) in the card = artboard (120, 4972.1),
            1 card unit = 1.6286 artboard units (cube half-width 46.05 vs 75)
     panel  column 1 rows start (27.80, 125.5) = artboard (28, 5494.1),
            1 card unit = 1.4580 (column 32.35 vs 47.17)
     gear   centre (142.33, 192.0) = artboard (195, 65), 1 card unit = 0.93387
            (gear 136.7 vs 127.66) */
export const BUILD_FRAMES = {
  cubes: "-37.01 4671.41 463.61 732.87",
  panel: "-12.53 5311.12 415.04 656.1",
  gear: "62.08 -114.3 265.84 420.24",
} as const;
/* In the card the conveyor shows one gear at rest (E08): the pitch puts the
   neighbours just outside the card (half card 132.92 + half gear 63.83). */
export const CARD_GEAR_PITCH = 200;

/* --- CC.OS solar system (R8 M3 (OPERATOR), replaces the R3 CORR01 globe;
   R9 M3 reworks the objects) ----------------------------------------------------
   Same artboard as FB_R4_5.svg (circle (475.5, 3417.5) r454.807, y2962..3873).
   The sun is a stroke-only CC.OS mark (hexagon outline, a core hexagon, the cube
   edges / Y; no fills) at the centre. Six dotted ellipses (dasharray "0 6", round
   cap, 0.5px) are orbits of radius 0.30..0.92 r, each with its own tilt normal
   spread around the old ring's normal so they separate and cross; one moon rides
   each, inner orbits faster, with incommensurate periods. A moon is a tiny
   CC.OS core (hexagon + Y, about 26u). A global sphere (a circle at r and a
   faint equator ellipse) contains the system. The system turns as one body: pose
   = drag (useSphereMotion) * the old slow 48 s precession about the vertical.
   Each orbit is split by depth (orbitHalves): far halves are drawn before the
   sun, near halves after; a moon is drawn behind or in front of the sun by the
   sign of its depth and scaled 0.85..1.15 by it. Every object, the sun included,
   also turns and tilts on its own (own-plane spin, 40..90 s a turn, plus a sine
   tilt of 6..10 deg on two incommensurate periods). Drag is half as fast, spin
   capped at 3 rad/s and the tilt clamped to 35 deg (tiltLimit) so it stays calm
   and never flips; arrows still turn it. Attributes are written straight to the
   DOM (no React state). Reduced motion: objects at their start phases, no idle,
   still turnable by drag/keys. No labels, ink only: decorative. */
const CG = { cx: 475.5, cy: 3417.5, r: 454.807 };
/* the old ring's normal (major axis -15 deg, minor/major 0.236; z toward the
   viewer is +, as in the engine); each orbit tilts it about its own axis */
const CG_RING_N0: Vec3 = [0.2519, 0.9402, -0.229];
const CG_RING_PERIOD = 48; // seconds per full precession
const CG_SAMPLES = 120;
const CG_MOON_R = 13; // circumradius of a moon glyph: about 26u tall
const CG_SUN_R = CG.r * 0.24; // the sun glyph, inside the innermost orbit (0.30)
const CG_DRAG = { dragRadPerPx: 0.0055, maxSpin: 3, tiltLimit: (35 * Math.PI) / 180 } as const;
/* radius (x r), tilt of the old normal (axis, degrees), seconds per lap, start
   phase; then the object's own motion: spin (seconds a turn, the sign is the
   direction), tilt amplitude (degrees), tilt period (s) and tilt phase */
type CgOrbit = {
  radius: number;
  axis: Vec3;
  deg: number;
  period: number;
  phase: number;
  spin: number;
  tilt: number;
  tiltT: number;
  tiltPhase: number;
};
// 0.92 at most: a near moon (circumradius up to 15) stays inside the sphere at r
const CG_ORBITS: CgOrbit[] = [
  { radius: 0.3, axis: [1, 0, 0], deg: 26, period: 20, phase: 0.3, spin: 52, tilt: 8, tiltT: 13, tiltPhase: 0.4 },
  { radius: 0.43, axis: [0, 1, 0], deg: -38, period: 27, phase: 2.1, spin: -64, tilt: 10, tiltT: 17, tiltPhase: 1.9 },
  { radius: 0.56, axis: [0, 0, 1], deg: 44, period: 35, phase: 3.9, spin: 78, tilt: 6, tiltT: 11, tiltPhase: 3.1 },
  { radius: 0.68, axis: [1, 1, 0], deg: -24, period: 44, phase: 5.2, spin: -45, tilt: 9, tiltT: 15, tiltPhase: 4.4 },
  { radius: 0.8, axis: [0, 1, 1], deg: 36, period: 55, phase: 1.2, spin: 88, tilt: 7, tiltT: 19, tiltPhase: 0.9 },
  { radius: 0.92, axis: [1, 0, 1], deg: -46, period: 69, phase: 4.6, spin: -70, tilt: 10, tiltT: 14, tiltPhase: 2.6 },
];
/* the sun's own motion: spin 80 s a turn, an 8 deg tilt */
const CG_SUN = { spin: 80, tilt: 8, tiltT: 16, tiltPhase: 1.3 } as const;
/* the equator of the containing sphere: a plane through x and a vector tipped
   18 deg toward the viewer's depth, so it reads as an ellipse (ratio sin 18) */
const CG_EQ_U: Vec3 = [1, 0, 0];
const CG_EQ_V: Vec3 = [0, Math.sin((18 * Math.PI) / 180), Math.cos((18 * Math.PI) / 180)];

/* a CC.OS core glyph (hexagon, the Y of its cube edges, optionally the inner
   core hexagon), pointy-top, circumradius 1 */
const GLYPH_V: readonly (readonly [number, number])[] = [0, 1, 2, 3, 4, 5].map((k) => {
  const a = ((-90 + 60 * k) * Math.PI) / 180;
  return [Math.cos(a), Math.sin(a)] as const;
});
/* the glyph at (cx, cy), `size` its circumradius, turned `spin` rad in its own
   plane and tipped by `ax` / `ay` rad (orthographic) */
function glyphPath(cx: number, cy: number, size: number, spin: number, ax: number, ay: number, core: boolean) {
  const cs = Math.cos(spin);
  const sn = Math.sin(spin);
  const ca = Math.cos(ax);
  const sa = Math.sin(ax);
  const cb = Math.cos(ay);
  const sb = Math.sin(ay);
  const pt = (x: number, y: number, k = 1) => {
    const rx = (x * cs - y * sn) * k;
    const ry = (x * sn + y * cs) * k;
    const px = rx * cb + ry * sa * sb;
    const py = ry * ca;
    return `${(cx + size * px).toFixed(2)} ${(cy + size * py).toFixed(2)}`;
  };
  const [v0, v1, v2, v3, v4, v5] = GLYPH_V;
  let d = `M${pt(...v0)}L${pt(...v1)}L${pt(...v2)}L${pt(...v3)}L${pt(...v4)}L${pt(...v5)}Z`;
  d += `M${pt(...v5)}L${pt(0, 0)}L${pt(...v1)}M${pt(0, 0)}L${pt(...v3)}`;
  if (core) d += `M${pt(...v0, 0.5)}L${pt(...v1, 0.5)}L${pt(...v2, 0.5)}L${pt(...v3, 0.5)}L${pt(...v4, 0.5)}L${pt(...v5, 0.5)}Z`;
  return d;
}
/* an object's own pose at `clock`: spin angle and the two sine tilts */
function selfMotion(m: { spin: number; tilt: number; tiltT: number; tiltPhase: number }, clock: number) {
  const amp = (m.tilt * Math.PI) / 180;
  return {
    spin: (Math.sign(m.spin) * clock * Math.PI * 2) / Math.abs(m.spin),
    ax: amp * Math.sin((clock * Math.PI * 2) / m.tiltT + m.tiltPhase),
    ay: amp * Math.sin((clock * Math.PI * 2) / (m.tiltT * 1.37) + m.tiltPhase * 1.7),
  };
}

/* Rodrigues: the old ring normal turned by `deg` about `axis` */
function tiltNormal(axis: Vec3, deg: number): Vec3 {
  const len = Math.hypot(axis[0], axis[1], axis[2]);
  const k: Vec3 = [axis[0] / len, axis[1] / len, axis[2] / len];
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const n = CG_RING_N0;
  const d = k[0] * n[0] + k[1] * n[1] + k[2] * n[2];
  return [
    n[0] * c + (k[1] * n[2] - k[2] * n[1]) * s + k[0] * d * (1 - c),
    n[1] * c + (k[2] * n[0] - k[0] * n[2]) * s + k[1] * d * (1 - c),
    n[2] * c + (k[0] * n[1] - k[1] * n[0]) * s + k[2] * d * (1 - c),
  ];
}

/* each orbit's in-plane basis (u, v), fixed to the orbit so the moon keeps its
   phase when the system turns; the old ringHalves basis, from the normal */
const CG_SYSTEM = CG_ORBITS.map((o) => {
  const n = tiltNormal(o.axis, o.deg);
  const len = Math.hypot(n[0], n[1]) || 1;
  const u: Vec3 = [n[1] / len, -n[0] / len, 0];
  const v: Vec3 = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
  return { ...o, u, v };
});
const CG_TRIG = Array.from({ length: CG_SAMPLES + 1 }, (_, i) => {
  const t = (i / CG_SAMPLES) * Math.PI * 2;
  return [Math.cos(t), Math.sin(t)] as const;
});

/* generalises the old ringHalves(n): the ellipse of one orbit (basis u, v as
   posed on screen, radius a fraction of r) split into its far (z < 0) and near
   (z >= 0) halves, as two open path strings */
function orbitHalves(u: Vec3, v: Vec3, radius: number) {
  const rr = CG.r * radius;
  const parts = { back: "", front: "" };
  let side: "back" | "front" | null = null;
  for (let i = 0; i <= CG_SAMPLES; i++) {
    const [c, s] = CG_TRIG[i];
    const x = CG.cx + rr * (u[0] * c + v[0] * s);
    const y = CG.cy + rr * (u[1] * c + v[1] * s);
    const z = u[2] * c + v[2] * s;
    const now = z >= 0 ? "front" : "back";
    const point = `${x.toFixed(2)} ${y.toFixed(2)}`;
    parts[now] += now === side ? `L${point}` : `M${point}`;
    if (now !== side && side) parts[side] += `L${point}`;
    side = now;
  }
  return parts;
}

/* the whole system for a pose and clock: per orbit its halves and its moon */
function systemAt(pose: Mat3, clock: number) {
  return CG_SYSTEM.map((o) => {
    const u = apply(pose, o.u);
    const v = apply(pose, o.v);
    const t = o.phase + (clock / o.period) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const rr = CG.r * o.radius;
    const z = u[2] * c + v[2] * s;
    return {
      ...orbitHalves(u, v, o.radius),
      x: CG.cx + rr * (u[0] * c + v[0] * s),
      y: CG.cy + rr * (u[1] * c + v[1] * s),
      near: z >= 0,
      r: CG_MOON_R * (1 + 0.15 * z),
      own: selfMotion(o, clock),
    };
  });
}

/* a moon: the small core glyph at its place, scaled by depth, on its own pose */
function moonD(o: { x: number; y: number; r: number; own: { spin: number; ax: number; ay: number } }) {
  return glyphPath(o.x, o.y, o.r, o.own.spin, o.own.ax, o.own.ay, false);
}

/* the sun (clock) and the sphere's equator (pose) */
function sunAt(clock: number) {
  const own = selfMotion(CG_SUN, clock);
  return glyphPath(CG.cx, CG.cy, CG_SUN_R, own.spin, own.ax, own.ay, true);
}
function equatorAt(pose: Mat3) {
  const parts = orbitHalves(apply(pose, CG_EQ_U), apply(pose, CG_EQ_V), 1);
  return parts.back + parts.front;
}

export function CcosGyro({ reduced }: { reduced: boolean }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const backRefs = useRef<(SVGPathElement | null)[]>([]);
  const frontRefs = useRef<(SVGPathElement | null)[]>([]);
  const moonBackRefs = useRef<(SVGPathElement | null)[]>([]);
  const moonFrontRefs = useRef<(SVGPathElement | null)[]>([]);
  const sunRef = useRef<SVGPathElement>(null);
  const equatorRef = useRef<SVGPathElement>(null);
  const write = (pose: Mat3, clock: number) => {
    sunRef.current?.setAttribute("d", sunAt(clock));
    equatorRef.current?.setAttribute("d", equatorAt(pose));
    systemAt(pose, clock).forEach((o, i) => {
      backRefs.current[i]?.setAttribute("d", o.back);
      frontRefs.current[i]?.setAttribute("d", o.front);
      /* one moon element per layer; only the one on its side of the sun shows */
      const on = (o.near ? moonFrontRefs : moonBackRefs).current[i];
      const off = (o.near ? moonBackRefs : moonFrontRefs).current[i];
      off?.setAttribute("visibility", "hidden");
      if (!on) return;
      on.setAttribute("d", moonD(o));
      on.setAttribute("visibility", "visible");
    });
  };

  useSphereMotion(svgRef, {
    reduced,
    interactive: true,
    ...CG_DRAG,
    draw: (drag, clock) => write(mul(drag, rotY((clock / CG_RING_PERIOD) * Math.PI * 2)), clock),
    rest: () => write(IDENT, 0),
  });

  const rest = systemAt(IDENT, 0);
  const ink = { stroke: INK } as const;
  /* R9 M3: fine dots (a zero-length dash with a round cap), 0.5px from data-illo */
  const ring = { ...ink, strokeLinecap: "round", strokeDasharray: "0 6" } as const;
  const glyph = { ...ink, strokeLinejoin: "round" } as const;
  return (
    <svg data-illo=""
      ref={svgRef}
      className="cs__globe studio-sphere"
      viewBox="20 2961 911 913"
      fill="none"
      role="group"
      aria-roledescription="rotatable system"
      aria-label="CC.OS system: the core with six orbiting cores. Drag, or use the arrow keys, to turn it."
      tabIndex={0}
    >
      <circle cx={CG.cx} cy={CG.cy} r={CG.r} {...ink} />
      <path ref={equatorRef} d={equatorAt(IDENT)} {...ink} opacity={0.3} />
      {rest.map((o, i) => (
        <path key={`b${i}`} ref={(el) => { backRefs.current[i] = el; }} d={o.back} {...ring} />
      ))}
      {rest.map((o, i) => (
        <path key={`mb${i}`} ref={(el) => { moonBackRefs.current[i] = el; }} d={moonD(o)} {...glyph} visibility={o.near ? "hidden" : "visible"} />
      ))}
      <path ref={sunRef} d={sunAt(0)} {...glyph} />
      {rest.map((o, i) => (
        <path key={`f${i}`} ref={(el) => { frontRefs.current[i] = el; }} d={o.front} {...ring} />
      ))}
      {rest.map((o, i) => (
        <path key={`mf${i}`} ref={(el) => { moonFrontRefs.current[i] = el; }} d={moonD(o)} {...glyph} visibility={o.near ? "visible" : "hidden"} />
      ))}
      <circle className="studio-sphere__hit" cx={CG.cx} cy={CG.cy} r={CG.r} fill="transparent" />
    </svg>
  );
}

/* Black chapter 2, beat 1: three cubes (artboard y 4824..5144). The two lower
   cubes are fixed; the upper one starts nested in the notch between them (19u
   lower: its lower vertex rests on the notch) and, when the figure first
   reaches the middle of the screen, rises to the drawn position, then floats
   gently. Separation is a transition on the outer group, the float an
   animation on the inner one (see global.css), so nothing fights over one
   transform. The observer only writes data attributes. */
const CUBE_OUTLINE = "M0 0L75 43L74.927 129.36L0 172L-74 129V43Z";
const CUBE_STEM = "M0 171.89V86C29.289 69.21 45.211 59.79 74.5 43M0 85.99L-73.5 43";

function CubeDrawing({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={CUBE_OUTLINE} stroke={LIGHT} />
      <path d={CUBE_STEM} stroke={LIGHT} />
    </g>
  );
}

export function ThreeCubes({ reduced, frame = "0 4800 390 360" }: { reduced: boolean; frame?: string }) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const node = svgRef.current;
    if (!node || reduced || typeof IntersectionObserver === "undefined") return;
    node.setAttribute("data-armed", "true");
    const observer = new IntersectionObserver(
      ([entry]) => {
        node.setAttribute("data-live", entry.isIntersecting ? "true" : "false");
        if (entry.isIntersecting && entry.intersectionRatio >= 0.4) node.setAttribute("data-sep", "true");
      },
      { threshold: [0, 0.4] },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      node.removeAttribute("data-armed");
      node.removeAttribute("data-live");
      node.removeAttribute("data-sep");
    };
  }, [reduced]);

  return (
    <svg data-illo="" ref={svgRef} className="studio-art wo-cubes" viewBox={frame} fill="none" aria-hidden="true" focusable="false">
      <CubeDrawing x={120} y={4972.1} />
      <CubeDrawing x={269} y={4972.1} />
      <g className="wo-cubes__top">
        <g className="wo-cubes__float">
          <CubeDrawing x={194} y={4824.1} />
        </g>
      </g>
    </svg>
  );
}

/* Black chapter 2, beat 2: the five-column writing diagram (artboard y
   5494..5688), one deterministic timeline, T seconds long, looped:

     S0 anchors   the five upper segments and the lower baseline only
     S1 columns   each column writes its own stack of compact lines, top down,
                  at its own rhythm (COL_PACE) and start (COL_STAGGER)
     S2 route     the rising line draws left -> right: level, diagonal, level
     hold         everything shown
     S3 reset     the written lines and the route fade together, the anchors and
                  baseline never leave; the loop restarts at S0

   Lines draw with pathLength 1 + dashoffset, so one code path serves every
   segment; no random numbers, and the reset is invisible because every written
   line is already at progress 0 when the fade ends. */
const COL_TOPS: [number, number][] = [
  [28.5488, 75.7147],
  [98.75, 145.916],
  [168.949, 216.115],
  [239.15, 286.316],
  [309.35, 356.515],
];
const COL_LINE_Y = [5519.88, 5529.75, 5539.62, 5549.49, 5559.36, 5569.24, 5579.11, 5588.98, 5598.85, 5608.72, 5618.6];
const COL_LINES = [11, 6, 6, 6, 6];
const COL_PACE = [0.105, 0.09, 0.12, 0.098, 0.112];
const COL_STAGGER = 0.18;
const LINE_DRAW = 0.2;
const S1_AT = 0.9;
const S2_AT = 2.7;
const S2_FOR = 1.9;
const HOLD_UNTIL = 6.1;
const FADE_FOR = 0.45;
const LOOP_FOR = HOLD_UNTIL + FADE_FOR;
const easeOut = (value: number) => 1 - Math.pow(1 - clamp01(value), 3);

const WRITTEN = COL_LINES.flatMap((count, col) =>
  Array.from({ length: count }, (_, row) => ({
    col,
    row,
    x1: col === 0 ? 28 : COL_TOPS[col][0],
    x2: col === 0 ? 75.1658 : COL_TOPS[col][1],
    y: COL_LINE_Y[row],
  })),
);

export function WritingDiagram({ reduced, frame = "0 5470 390 240" }: { reduced: boolean; frame?: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const writtenRef = useRef<SVGGElement>(null);
  const lineRefs = useRef<(SVGPathElement | null)[]>([]);
  const routeRef = useRef<SVGPathElement>(null);

  const draw = (node: SVGPathElement | null | undefined, progress: number) => {
    node?.setAttribute("stroke-dashoffset", (1 - progress).toFixed(4));
  };

  useVisibleLoop(
    svgRef,
    !reduced,
    (clock) => {
      const t = clock % LOOP_FOR;
      WRITTEN.forEach((line, i) => {
        const at = S1_AT + line.col * COL_STAGGER + line.row * COL_PACE[line.col];
        draw(lineRefs.current[i], easeOut((t - at) / LINE_DRAW));
      });
      draw(routeRef.current, easeOut((t - S2_AT) / S2_FOR));
      const fade = t > HOLD_UNTIL ? 1 - (t - HOLD_UNTIL) / FADE_FOR : 1;
      writtenRef.current?.setAttribute("opacity", clamp01(fade).toFixed(3));
      routeRef.current?.setAttribute("opacity", clamp01(fade).toFixed(3));
    },
    () => {
      lineRefs.current.forEach((node) => node?.removeAttribute("stroke-dashoffset"));
      routeRef.current?.removeAttribute("stroke-dashoffset");
      writtenRef.current?.removeAttribute("opacity");
      routeRef.current?.removeAttribute("opacity");
    },
  );

  const stroke = { stroke: LIGHT } as const;
  const dashed = { pathLength: 1, strokeDasharray: 1 } as const;
  return (
    <svg data-illo="" ref={svgRef} className="studio-art wo-diagram" viewBox={frame} fill="none" aria-hidden="true" focusable="false">
      {COL_TOPS.map(([x1, x2], col) => (
        <path key={col} d={`M${x1} 5494.1H${x2}`} {...stroke} />
      ))}
      <path d="M28.2734 5688.03H361.725" {...stroke} />
      <g ref={writtenRef}>
        {WRITTEN.map((line, i) => (
          <path
            key={`${line.col}-${line.row}`}
            ref={(node) => {
              lineRefs.current[i] = node;
            }}
            d={`M${line.x1} ${line.y}H${line.x2}`}
            {...stroke}
            {...dashed}
          />
        ))}
      </g>
      <path ref={routeRef} d="M28 5677.06H159.626L241.892 5629.56H362" {...stroke} {...dashed} />
    </svg>
  );
}

/* Black chapter 2, beat 3: the gear conveyor (gear artwork as in beat 3 of the
   intro, scaled to the artboard's 127.66u gears at a 135u pitch). A row of gear
   slots is indexed: each cycle the gears turn together (neighbours opposite,
   as meshed gears do) while the row rests, then the row advances exactly one
   pitch and rests again. Slots are repositioned after each step, so slot 0
   (the centre, x = 195) is always a gear. A gear's identity is k = slot +
   steps, which fixes its turning direction and tooth phase, so a step never
   changes either. R only advances during the rest, one tooth (45 deg) per
   cycle, so the angle is continuous across the step. */
const GEAR_SCALE = 127.66 / 296.069;
const GEAR_PITCH = 135; // the reel row; a card passes CARD_GEAR_PITCH
const GEAR_SLOTS = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
const DWELL = 1.5;
const ADVANCE = 0.8;
const INDEX_FOR = DWELL + ADVANCE;
const inOut = (value: number) => smooth(value);

export function GearConveyor({
  reduced,
  frame = "0 0 390 130",
  pitch = GEAR_PITCH,
}: {
  reduced: boolean;
  frame?: string;
  pitch?: number;
}) {
  const id = `conv-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const svgRef = useRef<SVGSVGElement>(null);
  const slotRefs = useRef<(SVGUseElement | null)[]>([]);

  const place = (clock: number) => {
    const steps = Math.floor(clock / INDEX_FOR);
    const u = clock - steps * INDEX_FOR;
    const turn = 45 * (steps + (u < DWELL ? inOut(u / DWELL) : 1));
    const shift = u < DWELL ? 0 : inOut((u - DWELL) / ADVANCE) * pitch;
    GEAR_SLOTS.forEach((slot, i) => {
      const k = slot + steps;
      const odd = ((k % 2) + 2) % 2;
      const angle = (odd ? -turn : turn) + (odd ? 22.5 : 0);
      const x = 195 + slot * pitch - shift;
      slotRefs.current[i]?.setAttribute(
        "transform",
        `translate(${x.toFixed(3)} 65) rotate(${angle.toFixed(3)}) scale(${GEAR_SCALE.toFixed(5)}) translate(-148.034 -148.034)`,
      );
    });
  };

  useVisibleLoop(svgRef, !reduced, place, () => place(0));

  /* the verbatim state is the t = 0 state: a gear on every slot, centre at 195 */
  const initial = (slot: number) =>
    `translate(${195 + slot * pitch} 65) rotate(${((slot % 2) + 2) % 2 ? 22.5 : 0}) scale(${GEAR_SCALE.toFixed(5)}) translate(-148.034 -148.034)`;
  return (
    <svg data-illo="" ref={svgRef} className="studio-art" viewBox={frame} fill="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="148" y1="170" x2="148" y2="126">
          <stop stopColor="#D4D4D4" />
          <stop offset="1" stopColor={LILAC} />
        </linearGradient>
        <g id={`${id}-gear`}>
          <path d={GEAR_OUTLINE} stroke={LIGHT} />
          <path d={GEAR_CORE} fill={`url(#${id})`} />
        </g>
      </defs>
      {GEAR_SLOTS.map((slot, i) => (
        <use
          key={slot}
          href={`#${id}-gear`}
          transform={initial(slot)}
          ref={(node) => {
            slotRefs.current[i] = node;
          }}
        />
      ))}
    </svg>
  );
}
