/* N5 round 2: one motion vocabulary for script-driven motion (ms). The CSS
   twins live in styles/tokens.css (--dur-*, --ease-*, --stagger); keep them
   in step. Engines with their own physics (cube, gear, stepScroll easing)
   are not in here. */
export const MOTION = {
  micro: 160,
  short: 240,
  medium: 400,
  long: 700,
  /* N6 R2 paced reading: the desktop stepper's own pace (one screen), and its cap
     for a long rise; `long` stays for the many CSS twins that share it */
  step: 1000,
  stepMax: 1500,
  deck: 1000,
  stagger: 25,
  /* route: the outgoing page fades over routeOut; the arriving pieces wait
     arriveLead (= routeOut), then spawn over `medium`; `arrive` is how long
     the shell keeps data-arriving */
  routeOut: 320,
  arriveLead: 320,
  /* R3 S1/S4: the plane change (exit and grid ground) and the shorter arrival lead */
  routePlane: 420,
  arriveLead2: 140,
  arrive: 1000,
  /* N6 R2: one gesture threshold for the Work and CC.OS decks (wheel px
     accumulated, touch swipe px) and for the stepper's wheel */
  wheelStep: 80,
  swipe: 64,
  /* masthead title retype */
  typeChar: 72,
  eraseChar: 28,
  retypePause: 60,
} as const;

type Bezier = [number, number, number, number];
/* R10 M2 (R10-D1): `soft` is the curve of a partial ("half") page step: a
   gentle start and a long deceleration, so a short move over the full step
   time does not read as a jump (EASE.out passes ~60% in the first quarter) */
export const EASE: { out: Bezier; in: Bezier; inOut: Bezier; soft: Bezier } = {
  out: [0.22, 0.61, 0.36, 1],
  in: [0.4, 0, 1, 1],
  inOut: [0.65, 0, 0.35, 1],
  soft: [0.37, 0, 0.25, 1],
};

/* R9 M1: a CSS-style cubic-bezier as a function of progress, for script-driven
   motion that must match the CSS --ease-* curves. x(s) is inverted by Newton
   steps with a bisection fallback, then y is read. */
export function cubicBezier([x1, y1, x2, y2]: Bezier): (t: number) => number {
  const at = (a: number, b: number, s: number) => 3 * a * (1 - s) ** 2 * s + 3 * b * (1 - s) * s * s + s ** 3;
  const slopeAt = (a: number, b: number, s: number) =>
    3 * a * (1 - s) ** 2 + 6 * (b - a) * (1 - s) * s + 3 * (1 - b) * s * s;
  return (t) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let s = t;
    for (let i = 0; i < 6; i += 1) {
      const slope = slopeAt(x1, x2, s);
      if (Math.abs(slope) < 1e-6) break;
      s -= (at(x1, x2, s) - t) / slope;
    }
    if (!(s >= 0 && s <= 1) || Math.abs(at(x1, x2, s) - t) > 1e-4) {
      let lo = 0;
      let hi = 1;
      s = t;
      for (let i = 0; i < 24; i += 1) {
        if (at(x1, x2, s) < t) lo = s;
        else hi = s;
        s = (lo + hi) / 2;
      }
    }
    return at(y1, y2, s);
  };
}

/* the house ease-out as a function (EASE.out, the CSS --ease-out) */
export const easeOut = cubicBezier(EASE.out);
/* R10 M2: the partial-step curve as a function (EASE.soft, the CSS --ease-soft) */
export const easeSoft = cubicBezier(EASE.soft);
