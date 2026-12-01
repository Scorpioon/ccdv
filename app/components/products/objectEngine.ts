/* R8 M7a (OPERATOR): the Products object engine, FloatingCube's drawing
   generalised. Pure geometry (no React): an object is a fixed budget of points,
   so any two objects can later be morphed by per-point interpolation (M7b).
   The budget is the same for every object:
     LAYERS = 3 layers, each a slab of two rings (top, bottom) of N = 64 points;
     MARKS = 6 open polylines of P = 32 points (detail lines drawn on top).
   R8 M7b (OPERATOR): P went from 24 to 32 so the longest marks (the DNA
   strands, the CD's circles) are smooth; every mark helper (markLine,
   unusedMark, arcMark) derives its count from P.
   Object space is Y up, orthographic, drawn under a Mat3 like FloatingCube's
   (+z towards the viewer, screen y flipped), sized for the viewBox
   "-120 -120 240 240" at ISO (the cube's hexagon is circumradius 100).

   WINDING. A ring's points run clockwise seen from above (looking down -y with
   x to the right and z towards the bottom of the view): for the rectangle
   (-x,-z) > (+x,-z) > (+x,+z) > (-x,+z), the outward normal of the edge
   (dx, dz) is (dz, -dx). A wall quad i joins bottom[i], bottom[i+1], top[i+1],
   top[i]; its outward normal is (top[i] - bottom[i]) x (bottom[i+1] - bottom[i])
   (for a vertical wall that is (dz, 0, -dx) times the height), and it faces the
   viewer when that normal's screen z is positive.

   INDEX CONVENTION (ring). A 2D outline is a list of corners, clockwise as
   above. Each corner is sharp (one pin), or rounded or chamfered (two pins:
   where the curve starts and ends). The pins cut the outline into P pieces; the
   piece j starts at ring index floor(j * N / P) and gets exactly the points up
   to the next pin, spread by arc length. So every pin is a fixed index: the
   first corner's first pin is index 0, and a shape's pins are the same indices
   every time it is built. */
import { apply, mul, rotX, rotY, type Mat3, type Vec3 } from "../marks/StudioMobileOrbit";

export const LAYERS = 3;
export const N = 64;
export const MARKS = 6;
export const P = 32;

/* R9 M4 (OPERATOR, images 187 / 188): a layer may carry a `hole`, a second ring
   pair (N points, the same winding) cut out of its cap fills (even-odd) and
   outlined on the visible cap. The hole's inner wall is not drawn (the cap
   fills are translucent, so the wall would only add noise). */
export type Ring = { top: Vec3[]; bottom: Vec3[] };
export type Layer = Ring & { hole?: Ring };
export type Mark = Vec3[];
export type ObjectShape = { layers: [Layer, Layer, Layer]; marks: Mark[] };

/* the rest pose (the same iso as FloatingCube's) */
export const ISO: Mat3 = mul(rotX(Math.atan(1 / Math.SQRT2)), rotY(-Math.PI / 4));

const fmt = (n: number) => Math.round(n * 100) / 100;

const project = (m: Mat3, v: Vec3): [number, number] => {
  const p = apply(m, v);
  return [p[0], -p[1]];
};

export type Pt = [number, number];
export type Corner = { x: number; z: number; r?: number; chamfer?: number };

const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const unit = (a: Pt): Pt => {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
};

/* `count` points along the polyline, by arc length from its start (the end is
   the next piece's start, so it is not repeated) */
function sampleChain(poly: Pt[], count: number): Pt[] {
  const cum = [0];
  for (let i = 1; i < poly.length; i++) cum.push(cum[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
  const total = cum[cum.length - 1];
  const out: Pt[] = [];
  let seg = 1;
  for (let i = 0; i < count; i++) {
    const at = (total * i) / count;
    while (seg < poly.length - 1 && cum[seg] < at) seg++;
    const span = cum[seg] - cum[seg - 1];
    const t = span > 1e-9 ? (at - cum[seg - 1]) / span : 0;
    out.push([poly[seg - 1][0] + (poly[seg][0] - poly[seg - 1][0]) * t, poly[seg - 1][1] + (poly[seg][1] - poly[seg - 1][1]) * t]);
  }
  return out;
}

/* a 2D outline in the XZ plane, sampled to exactly n points (index convention
   in the header) */
export function ring(corners: Corner[], n = N): Pt[] {
  const K = corners.length;
  const pieces: Pt[][] = [];
  const starts: Pt[] = [];
  const ends: Pt[] = [];
  const bends: (Pt[] | null)[] = [];
  corners.forEach((c, k) => {
    const v: Pt = [c.x, c.z];
    const prev = corners[(k + K - 1) % K];
    const next = corners[(k + 1) % K];
    const u1 = unit(sub([prev.x, prev.z], v));
    const u2 = unit(sub([next.x, next.z], v));
    const phi = Math.acos(Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1])));
    const t = c.r ? c.r / Math.tan(phi / 2) : c.chamfer ?? 0;
    const s: Pt = [v[0] + u1[0] * t, v[1] + u1[1] * t];
    const e: Pt = [v[0] + u2[0] * t, v[1] + u2[1] * t];
    starts.push(s);
    ends.push(e);
    if (c.r) {
      const bis = unit([u1[0] + u2[0], u1[1] + u2[1]]);
      const d = c.r / Math.sin(phi / 2);
      const centre: Pt = [v[0] + bis[0] * d, v[1] + bis[1] * d];
      const a0 = Math.atan2(s[1] - centre[1], s[0] - centre[0]);
      let da = Math.atan2(e[1] - centre[1], e[0] - centre[0]) - a0;
      while (da > Math.PI) da -= 2 * Math.PI;
      while (da < -Math.PI) da += 2 * Math.PI;
      const arc: Pt[] = [];
      for (let i = 0; i <= 12; i++) arc.push([centre[0] + c.r * Math.cos(a0 + (da * i) / 12), centre[1] + c.r * Math.sin(a0 + (da * i) / 12)]);
      bends.push(arc);
    } else bends.push(c.chamfer ? [s, e] : null);
  });
  for (let k = 0; k < K; k++) {
    const bend = bends[k];
    if (bend) pieces.push(bend);
    pieces.push([ends[k], starts[(k + 1) % K]]);
  }
  const count = pieces.length;
  const out: Pt[] = [];
  pieces.forEach((piece, j) => {
    const c = Math.floor(((j + 1) * n) / count) - Math.floor((j * n) / count);
    out.push(...sampleChain(piece, c));
  });
  return out;
}

/* a rectangle as corners, clockwise (see WINDING) */
export const rect = (x0: number, x1: number, z0: number, z1: number, r?: number): Corner[] => [
  { x: x0, z: z0, r },
  { x: x1, z: z0, r },
  { x: x1, z: z1, r },
  { x: x0, z: z1, r },
];

/* R8 M7b (OPERATOR): a circle as a ring of n points in the XZ plane, going by
   increasing angle (x = cos, z = sin: clockwise seen from above, the WINDING).
   Index 0 sits at startAngle; the default -135 deg is the direction (-1, -1),
   the corner where rect() starts, so a circle's index 0 matches a rectangle's. */
export const circle = (r: number, n = N, startAngle = (-3 * Math.PI) / 4): Pt[] =>
  Array.from({ length: n }, (_, i): Pt => [r * Math.cos(startAngle + (2 * Math.PI * i) / n), r * Math.sin(startAngle + (2 * Math.PI * i) / n)]);

/* R8 M7b (OPERATOR): a circle (or an arc) as a mark of p points at height y,
   about (cx, cz), from startAngle by `sweep` rad inclusive of both ends. A full
   turn (sweep 2 pi) is closed: the last point is the first, repeated. */
export function arcMark(r: number, y: number, startAngle: number, sweep: number, cx = 0, cz = 0, p = P): Mark {
  const out: Mark = Array.from({ length: p }, (_, i): Vec3 => {
    const a = startAngle + (sweep * i) / (p - 1);
    return [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
  });
  if (Math.abs(sweep) >= 2 * Math.PI - 1e-9) out[p - 1] = [...out[0]] as Vec3;
  return out;
}

/* the ring as a slab from y0 up to y1; `hole2D` (R9 M4) is an optional hole ring
   through the slab, N points */
export function slab(ring2D: Pt[], y0: number, y1: number, hole2D?: Pt[]): Layer {
  const layer: Layer = {
    top: ring2D.map(([x, z]): Vec3 => [x, y1, z]),
    bottom: ring2D.map(([x, z]): Vec3 => [x, y0, z]),
  };
  if (hole2D) {
    layer.hole = {
      top: hole2D.map(([x, z]): Vec3 => [x, y1, z]),
      bottom: hole2D.map(([x, z]): Vec3 => [x, y0, z]),
    };
  }
  return layer;
}

/* an open polyline resampled to p points; the vertices land on fixed indices
   (their share of the length), so a closed rectangle keeps its corners */
export function markLine(pts: Vec3[], p = P): Mark {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  }
  const total = cum[cum.length - 1] || 1;
  const idx = cum.map((c) => Math.round((c / total) * (p - 1)));
  const out: Mark = [];
  for (let s = 0; s < pts.length - 1; s++) {
    const span = Math.max(1, idx[s + 1] - idx[s]);
    for (let i = 0; i < span; i++) {
      const t = i / span;
      out.push([0, 1, 2].map((a) => pts[s][a] + (pts[s + 1][a] - pts[s][a]) * t) as Vec3);
    }
  }
  out.push([...pts[pts.length - 1]] as Vec3);
  while (out.length < p) out.push([...pts[pts.length - 1]] as Vec3);
  return out.slice(0, p);
}

/* an unused mark: every point at one position, which draws as nothing */
export const unusedMark = (at: Vec3 = [0, 0, 0], p = P): Mark => Array.from({ length: p }, () => [...at] as Vec3);

/* uniform scale about the origin */
export function scaleShape(shape: ObjectShape, k: number): ObjectShape {
  const sc = (pts: Vec3[]) => pts.map(([x, y, z]): Vec3 => [x * k, y * k, z * k]);
  const layer = (l: Layer): Layer => {
    const out: Layer = { top: sc(l.top), bottom: sc(l.bottom) };
    if (l.hole) out.hole = { top: sc(l.hole.top), bottom: sc(l.hole.bottom) };
    return out;
  };
  const [a, b, c] = shape.layers;
  return {
    layers: [layer(a), layer(b), layer(c)],
    marks: shape.marks.map(sc),
  };
}

/* M7b: per-point interpolation between two shapes of the same budget */
export function lerpShape(a: ObjectShape, b: ObjectShape, t: number): ObjectShape {
  const mix = (p: Vec3[], q: Vec3[]) =>
    p.map(([x, y, z], i): Vec3 => [x + (q[i][0] - x) * t, y + (q[i][1] - y) * t, z + (q[i][2] - z) * t]);
  /* a hole one side lacks is the other's, collapsed to its centre (zero area:
     it grows out of or shrinks into a point) */
  const collapsed = (r: Ring): Ring => {
    const at = (pts: Vec3[]) => {
      const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
      const cz = pts.reduce((s, p) => s + p[2], 0) / pts.length;
      return pts.map(([, y]): Vec3 => [cx, y, cz]);
    };
    return { top: at(r.top), bottom: at(r.bottom) };
  };
  const layer = (i: number): Layer => {
    const la = a.layers[i];
    const lb = b.layers[i];
    const out: Layer = { top: mix(la.top, lb.top), bottom: mix(la.bottom, lb.bottom) };
    if (la.hole || lb.hole) {
      const ha = la.hole ?? collapsed(lb.hole as Ring);
      const hb = lb.hole ?? collapsed(la.hole as Ring);
      out.hole = { top: mix(ha.top, hb.top), bottom: mix(ha.bottom, hb.bottom) };
    }
    return out;
  };
  return { layers: [layer(0), layer(1), layer(2)], marks: a.marks.map((mk, i) => mix(mk, b.marks[i])) };
}

/* closed or open polyline through the projected points */
function poly(m: Mat3, pts: Vec3[], closed: boolean) {
  const d = pts
    .map((v, k) => {
      const [x, y] = project(m, v);
      return `${k === 0 ? "M" : "L"}${fmt(x)} ${fmt(y)}`;
    })
    .join(" ");
  return closed ? `${d} Z` : d;
}

/* every path's d for the pose m, in the order of the JSX refs:
   0-8 lit fills (layer * 3 + face; face 0 the visible cap, 1 the facing walls
   whose screen normal points left, 2 the same pointing right),
   9-11 the layer outlines (the visible cap loop, the silhouette verticals
   where wall facing flips, the far cap's edges along facing walls),
   12-17 the marks. 9 + 3 + 6 = 18 paths. Back-facing walls are culled. */
export function drawShape(m: Mat3, shape: ObjectShape): string[] {
  const fills: string[] = [];
  const outlines: string[] = [];
  const capUp = m[7] >= 0; // the screen z of +y: the top cap faces the viewer
  for (const layer of shape.layers) {
    const near = capUp ? layer.top : layer.bottom;
    const far = capUp ? layer.bottom : layer.top;
    const facing: boolean[] = [];
    let left = "";
    let right = "";
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      const a = layer.bottom[i], b = layer.bottom[j], d = layer.top[i];
      const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      /* outward normal e2 x e1 (see WINDING) */
      const n: Vec3 = [e2[1] * e1[2] - e2[2] * e1[1], e2[2] * e1[0] - e2[0] * e1[2], e2[0] * e1[1] - e2[1] * e1[0]];
      const nz = m[6] * n[0] + m[7] * n[1] + m[8] * n[2];
      const nx = m[0] * n[0] + m[1] * n[1] + m[2] * n[2];
      const front = nz > 1e-9;
      facing.push(front);
      if (!front) continue;
      const quad = poly(m, [layer.bottom[i], layer.bottom[j], layer.top[j], layer.top[i]], true);
      if (nx < 0) left += quad;
      else right += quad;
    }
    /* R9 M4: the hole rides in the cap's path (even-odd cuts it out) and in the
       outline */
    const hole = layer.hole ? poly(m, capUp ? layer.hole.top : layer.hole.bottom, true) : "";
    fills.push(poly(m, near, true) + hole, left, right);

    let d = poly(m, near, true) + hole;
    for (let i = 0; i < N; i++) {
      if (facing[i] !== facing[(i + N - 1) % N]) d += poly(m, [layer.top[i], layer.bottom[i]], false);
    }
    for (let i = 0; i < N; i++) {
      if (!facing[i]) continue;
      const [x0, y0] = project(m, far[i]);
      const [x1, y1] = project(m, far[(i + 1) % N]);
      d += i === 0 || !facing[i - 1] ? `M${fmt(x0)} ${fmt(y0)}L${fmt(x1)} ${fmt(y1)}` : `L${fmt(x1)} ${fmt(y1)}`;
    }
    outlines.push(d);
  }
  return [...fills, ...outlines, ...shape.marks.map((mk) => poly(m, mk, false))];
}
