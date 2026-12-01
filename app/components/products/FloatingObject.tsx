/* R8 M7a (OPERATOR), stage 2: the Products persistent object, drawn by the
   general object engine (objectEngine.ts) in place of FloatingCube on desktop.
   A floppy disk (objects.ts). Same svg, same `.pv-float` classes and same lit
   pattern as FloatingCube, so the layer's pose logic (products.tsx, global.css)
   is untouched. R9 M6: the phone cover mounts it too (ProductsCover, sized by
   `.pv-cover__cube`); FloatingCube is no longer mounted by /products.
   Each step (stepFloatingObject) turns the object one full 360 deg about its own
   vertical axis (object Y), eased over the step's duration, with a small tumble
   about the screen's horizontal that peaks mid-step; it always lands back on the
   still rest pose (the server render, the first paint and the reduced-motion
   drawing). The lit faces change half-way, as FloatingCube's do. One driver
   draws the one mounted instance, writing d straight to the DOM (no React state
   per frame), like FloatingCube.
   R8 M7b (OPERATOR): the object is one of four (objects.ts: floppy, CD, USB,
   DNA). A step carries a target object and the shape morphs from what is on
   screen to it over the step (lerpShape, the turn's ease), during the turn;
   showFloatingObject morphs without a turn (End / Home, a scrollbar drag, a
   restore). d OWNERSHIP: in motion mode React writes d only on the first render
   (the JSX d comes from the object the component mounted with, which never
   changes), so a re-render from the `object` prop can never touch d mid-motion;
   the driver owns d from then on. Under reduced motion there is no driver, and
   the JSX d is REST_BY_ID[object], so React alone swaps the objects.
   R9 M4 (OPERATOR): an always-on idle float for every object (like the DNA's):
   a bob, two incommensurate tilts and a very slow yaw drift, added to the pose
   of the turn and the morph. It runs while the object is mounted and visible
   (IntersectionObserver); under reduced motion there is no driver, so none. The
   loop therefore no longer stops on landing while idle is on: it keeps drawing
   the rest shape under the idle term (with idle off it lands on the exact rest
   and stops, as before). */
import { useEffect, useId, useRef, useState } from "react";
import { mul, rotX, rotY, rotZ, type Mat3 } from "../marks/StudioMobileOrbit";
import { index } from "../../motion/studioMotion";
import { LIT_FLOOR, LIT_TONES, type LitPattern } from "./LitCube";
import { drawShape, ISO, lerpShape, type ObjectShape } from "./objectEngine";
import { OBJECTS, type ObjectId } from "./objects";

/* the still pose of each object: 0-8 lit, 9-11 layer outlines, 12-17 marks (drawShape) */
const REST_BY_ID = Object.fromEntries(
  (Object.keys(OBJECTS) as ObjectId[]).map((id) => [id, drawShape(ISO, OBJECTS[id])]),
) as Record<ObjectId, string[]>;

const LIT = [0, 1, 2].flatMap((layer) =>
  [0, 1, 2].map((face) => ({ layer, face, k: layer * 3 + face })),
);

const TAU = Math.PI * 2;
/* R8 M7a (OPERATOR): the tumble (rad) at the middle of a step, about the
   screen's horizontal; tune here. */
const TUMBLE = 0.18;
/* R8 M7a (OPERATOR): the turn's ease, a cubic ease-in-out close to CSS
   ease-in-out, since the pose's translate/scale uses ease-in-out over the same
   duration (global.css). */
const TURN_EASE = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

/* R9 M4 (OPERATOR): the idle float. The bob is in viewBox units (the viewBox is
   240 wide) on a 6 s period; the two tilts (about the screen's horizontal and
   its depth axis) are 3 deg on 7.3 s and 9.1 s, which never line up; the yaw
   drift (about the object's vertical, on top of the turn) is 5 deg on 31 s. */
const IDLE_BOB = 4;
const IDLE_BOB_MS = 6000;
const IDLE_TILT = (3 * Math.PI) / 180;
const IDLE_TILT_X_MS = 7300;
const IDLE_TILT_Z_MS = 9100;
const IDLE_YAW = (5 * Math.PI) / 180;
const IDLE_YAW_MS = 31000;
const wave = (now: number, ms: number) => Math.sin((TAU * now) / ms);

type Obj = { draw: (d: string[]) => void; bob: (y: number) => void };
/* the one mounted object (null when none is mounted) */
let instance: Obj | null = null;
let frame = 0;
let timer = 0;
let midway: (() => void) | null = null;
let reducedAll = false;
/* the turn: `angle` (rad, about object Y) now, from `from` to `to` over `dur`
   ms from `start`; `dir` the step's direction (the sign of the tumble) */
let angle = 0;
let from = 0;
let to = 0;
let start = 0;
let dur = 0;
let dir: 1 | -1 = 1;
/* the tumble when a step re-timed a running turn; it eases out over the new
   step so the pose never jumps */
let tumbleFrom = 0;
let tumbleNow = 0;
/* R8 M7b (OPERATOR): the object. `shown` is the one at rest or being morphed
   towards; while a morph runs the shape is lerpShape(fromShape, toShape,
   morph), morph being the eased progress. `current` is the last shape drawn
   (unposed), so an interrupt always starts from what is on screen. The morph has
   its own clock (mStart, mDur) so a retarget never jumps; a step starts it with
   the turn's start and duration. `turnOn` is whether a turn is running. */
let shown: ObjectId = "floppy";
let fromShape: ObjectShape = OBJECTS.floppy;
let toShape: ObjectShape = OBJECTS.floppy;
let current: ObjectShape = OBJECTS.floppy;
let morph = 1;
let morphOn = false;
let mStart = 0;
let mDur = 0;
let turnOn = false;
/* R9 M4: the idle float runs (an object is mounted, visible, motion allowed) */
let idleOn = false;
/* R9 M4 review: when the idle last switched on (ms); its waves run from here, so
   each starts at 0 and the first idle frame continues the rest pose (no pop) */
let idleT0 = 0;
/* R8 M7b (OPERATOR): the morph of showFloatingObject (no step), ms */
const MORPH_MS = 900;

/* R8 M7b: the shape drawn now: the morph while one runs, else the rest shape */
const shapeNow = (): ObjectShape => (morphOn ? lerpShape(fromShape, toShape, morph) : OBJECTS[shown]);

/* start morphing from what is on screen to `target` */
function startMorph(target: ObjectId, at: number, ms: number) {
  fromShape = current;
  toShape = OBJECTS[target];
  shown = target;
  mStart = at;
  mDur = ms;
  morph = 0;
  morphOn = true;
}

/* no motion: `target` is the object at once (no morph); a running turn goes on
   with the new shape, and with none the rest is drawn here */
function settle(target: ObjectId) {
  shown = target;
  morphOn = false;
  morph = 1;
  current = OBJECTS[target];
  if (instance && !frame) instance.draw(REST_BY_ID[target]);
}

/* the pose M = rotX(t) · ISO · rotY(a). rotY(a) turns the object about its own
   vertical axis first (a > 0 carries the front towards the screen's right, the
   same sense as FloatingCube's spin, which is a right-handed rotation about +y,
   so direction +1 turns it the same way), ISO is the rest view, and rotX(t)
   premultiplied tumbles about the screen's horizontal. R9 M4: `r` is the idle
   roll about the screen's depth axis, premultiplied last. */
const pose = (a: number, t: number, r = 0): Mat3 => mul(rotZ(r), mul(rotX(t), mul(ISO, rotY(a))));

/* R9 M4: idle on or off (visibility); turning it on starts the loop */
function setIdle(on: boolean) {
  if (on && !idleOn) idleT0 = performance.now();
  idleOn = on;
  if (on && instance && !frame) frame = requestAnimationFrame(tick);
}

function runMidway() {
  window.clearTimeout(timer);
  const fn = midway;
  midway = null;
  fn?.();
}

function tick(now: number) {
  const p = turnOn ? Math.min(1, (now - start) / dur) : 1;
  const q = morphOn ? Math.min(1, (now - mStart) / mDur) : 1;
  if (p >= 1) {
    /* the turn is over (a multiple of 360 deg is the rest pose) */
    turnOn = false;
    angle = 0;
    tumbleNow = 0;
  }
  if (q >= 1) {
    morphOn = false;
    morph = 1;
  } else morph = TURN_EASE(q);
  if (!turnOn && !morphOn && !idleOn) {
    /* landed: exactly the rest of the shown object, and the loop stops */
    current = OBJECTS[shown];
    instance?.draw(REST_BY_ID[shown]);
    instance?.bob(0);
    frame = 0;
    return;
  }
  if (turnOn) {
    angle = from + (to - from) * TURN_EASE(p);
    /* the sign matches FloatingCube's tumble (-tumble about the screen's
       horizontal for direction +1) */
    tumbleNow = tumbleFrom * (1 - TURN_EASE(p)) - dir * TUMBLE * Math.sin(Math.PI * p);
  }
  current = shapeNow();
  /* R9 M4: the idle term rides on top of the turn and the morph (the turn's own
     angle and tumble stay what they were, so a step still starts and lands
     continuous) */
  const it = Math.max(0, now - idleT0);
  const yaw = idleOn ? IDLE_YAW * wave(it, IDLE_YAW_MS) : 0;
  const tiltX = idleOn ? IDLE_TILT * wave(it, IDLE_TILT_X_MS) : 0;
  const roll = idleOn ? IDLE_TILT * wave(it, IDLE_TILT_Z_MS) : 0;
  instance?.draw(drawShape(pose(angle + yaw, tumbleNow + tiltX, roll), current));
  instance?.bob(idleOn ? IDLE_BOB * wave(it, IDLE_BOB_MS) : 0);
  frame = requestAnimationFrame(tick);
}

/* R8 M7a (OPERATOR): a step began: turn the object and change the lit faces
   half-way through the step. The target is the next rest (a multiple of 360 deg)
   in the step's direction, so a step does at most one turn and always ends at a
   rest: a forward step at rest goes 0 -> 360; a forward step while already
   turning forward keeps the same target and is only re-timed; a reverse step
   mid-turn heads back to the previous rest. Reduced motion, no object mounted
   or no duration: only the change.
   R8 M7b (OPERATOR): `target` is the object at the step's destination. The
   shape morphs from `current` (what is on screen, even mid-morph) to it over
   the step; with no motion the target is simply shown. */
export function stepFloatingObject(direction: 1 | -1, durationMs: number, onMidway: () => void, target: ObjectId) {
  runMidway(); // a step whose change is still pending hands it over first
  if (reducedAll || !instance || durationMs <= 0) {
    settle(target);
    onMidway();
    return;
  }
  to = (direction > 0 ? Math.floor : Math.ceil)(angle / TAU) * TAU + direction * TAU;
  from = angle;
  tumbleFrom = frame ? tumbleNow : 0;
  start = performance.now();
  dur = durationMs;
  dir = direction;
  turnOn = true;
  /* the same object, nothing morphing: no morph to run */
  if (target !== shown || morphOn) startMorph(target, start, durationMs);
  midway = onMidway;
  timer = window.setTimeout(runMidway, durationMs / 2);
  if (!frame) frame = requestAnimationFrame(tick);
}

/* R8 M7b (OPERATOR): the object changed with no step (End / Home, a scrollbar
   drag, a restore: the fallback scroll check). A morph of MORPH_MS from what is
   on screen, with no turn and the angle unchanged (0 at rest; a running turn
   keeps its own path and only gets the new shape). A no-op when `target` is
   already shown or being morphed to (`shown`), so it may be called on every
   check. `snap` shows it at once (the first check after mount, so a reload
   mid-page does not morph in from the floppy). No instance or reduced motion:
   it is just shown. */
export function showFloatingObject(target: ObjectId, snap = false) {
  if (target === shown) return;
  if (snap || reducedAll || !instance) {
    settle(target);
    return;
  }
  startMorph(target, performance.now(), MORPH_MS);
  if (!frame) frame = requestAnimationFrame(tick);
}

export function FloatingObject({
  pattern,
  reduced,
  className,
  spawn,
  object = "floppy",
}: {
  pattern: LitPattern;
  reduced: boolean;
  className?: string;
  spawn?: number;
  object?: ObjectId;
}) {
  /* R8 M7b (OPERATOR): d from the object at mount, which never changes, so a
     re-render in motion mode writes nothing to d (the driver owns it); under
     reduced motion d follows the `object` prop (see the header) */
  const [mounted] = useState(object);
  const rest = REST_BY_ID[reduced ? object : mounted];
  const latest = useRef(object);
  latest.current = object;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const gradientId = `pv-float-g-${uid}`;
  const svgRef = useRef<SVGSVGElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const ref = (k: number) => (node: SVGPathElement | null) => {
    paths.current[k] = node;
  };

  useEffect(() => {
    reducedAll = reduced;
    const node = svgRef.current;
    if (reduced || !node) return;

    const self: Obj = {
      draw: (d) => paths.current.forEach((p, k) => p?.setAttribute("d", d[k])),
      bob: (y) => {
        const body = bodyRef.current;
        if (!body) return;
        if (y) body.setAttribute("transform", `translate(0 ${Math.round(y * 100) / 100})`);
        else body.removeAttribute("transform");
      },
    };
    instance = self;
    /* R8 M7b: start from the object the page says (the prop), drawn at rest */
    shown = latest.current;
    current = OBJECTS[shown];
    morphOn = false;
    turnOn = false;
    morph = 1;
    self.draw(REST_BY_ID[shown]);

    /* R9 M4: the idle float runs while the svg is on screen (without an
       IntersectionObserver it just runs) */
    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver === "function") {
      observer = new IntersectionObserver((entries) => setIdle(entries[entries.length - 1].isIntersecting));
      observer.observe(node);
    } else setIdle(true);

    return () => {
      observer?.disconnect();
      if (instance === self) instance = null;
      self.draw(REST_BY_ID[shown]);
      self.bob(0);
      if (!instance) {
        idleOn = false;
        cancelAnimationFrame(frame);
        window.clearTimeout(timer);
        frame = 0;
        midway = null;
        angle = 0;
        tumbleNow = 0;
        turnOn = false;
        morphOn = false;
        morph = 1;
        current = OBJECTS[shown];
      }
    };
  }, [reduced]);

  return (
    <svg data-illo=""
      ref={svgRef}
      className={className}
      viewBox="-120 -120 240 240"
      fill="none"
      overflow="visible"
      aria-hidden="true"
      focusable="false"
      data-spawn={spawn === undefined ? undefined : true}
      style={spawn === undefined ? undefined : index(spawn)}
    >
      <defs>
        <linearGradient id={gradientId} x1={0} y1={-52} x2={0} y2={100} gradientUnits="userSpaceOnUse">
          <stop stopColor="#5AE36F" />
          <stop offset="1" stopColor="#F2F2F2" />
        </linearGradient>
      </defs>
      <g className="pv-float__body" ref={bodyRef}>
        <g className="pv-lit">
          {LIT.map(({ layer, face, k }) => {
            const tone = LIT_TONES[pattern.tones[layer]];
            return (
              <path
                key={`lit-${k}`}
                ref={ref(k)}
                d={rest[k]}
                fillRule="evenodd"
                style={{
                  fill: tone.fill,
                  fillOpacity: pattern.faces[layer] === face ? tone.alpha : LIT_FLOOR,
                  ...index(layer),
                }}
              />
            );
          })}
        </g>
        <g>
          <path ref={ref(9)} d={rest[9]} stroke="#F2F2F2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          <path ref={ref(10)} d={rest[10]} stroke="#5AE36F" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          <path
            ref={ref(11)}
            d={rest[11]}
            stroke={`url(#${gradientId})`}
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
          {[12, 13, 14, 15, 16, 17].map((k) => (
            <path key={`mark-${k}`} ref={ref(k)} d={rest[k]} stroke="#5AE36F" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          ))}
        </g>
      </g>
    </svg>
  );
}
