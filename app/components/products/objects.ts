/* R8 M7a (OPERATOR): the Products objects, built on objectEngine. Stage 1 has
   one: a 3.5" floppy disk lying flat, its top cap facing up like the cube's top
   face at ISO.
   Design units first (real 90 x 94 mm drawn 2 units to the mm), then one
   uniform FIT scale: the 180 x 188 square, seen at ISO, is 260 wide (the cube's
   hexagon is 173), so it would run past the viewBox (+-120); FIT 0.9 brings
   the corners to about +-117.
   Plan view (x to the right, z down, as the ring winding): the shutter edge is
   x = +94, the chamfered corner (+94, -90) beside it; the label end is x = -94,
   the write-protect notch at the opposite corner (-94, +90). At ISO the shutter
   edge is the lower-right edge, the chamfer the right-hand vertex. */
/* R8 M7b (OPERATOR): three more objects of the same budget (3 layers of N-point
   rings, 6 marks of P points), so any two morph point by point: a CD, a USB
   stick and a DNA helix, each in design units and the same FIT. Every ring's
   index 0 sits at the floppy's corner (-x, -z) or, for circles, at -135 deg.
   R9 M4 (OPERATOR): every object is scaled by FIT except the USB, which has its
   own USB_FIT; the CD's layers carry a centre hole (slab's optional hole ring). */
import { arcMark, circle, markLine, P, rect, ring, scaleShape, slab, unusedMark, type Corner, type ObjectShape, type Pt } from "./objectEngine";

const FIT = 0.9;

/* body: 180 (z) x 188 (x), corner radius 4, the (+x, -z) corner chamfered 16 */
const X = 94;
const Z = 90;
const BODY: Corner[] = [
  { x: -X, z: -Z, r: 4 },
  { x: X, z: -Z, chamfer: 16 },
  { x: X, z: Z, r: 4 },
  { x: -X, z: Z, r: 4 },
];
const BODY_Y = 6; // half the 12 thickness (exaggerated so the walls read)
const SHUTTER_TOP = BODY_Y + 2.5;
const LABEL_TOP = BODY_Y + 1.5;

export const FLOPPY: ObjectShape = scaleShape(
  {
    layers: [
      slab(ring(BODY), -BODY_Y, BODY_Y),
      /* shutter: 100 (z) x 70 (x), centred on the shutter edge and touching it */
      slab(ring(rect(X - 70, X, -50, 50)), BODY_Y, SHUTTER_TOP),
      /* label: 150 (z) x 90 (x), towards the opposite edge */
      slab(ring(rect(-X + 10, -X + 100, -75, 75)), BODY_Y, LABEL_TOP),
    ],
    marks: [
      /* 0: the shutter window, closed (first point repeated), on the shutter top */
      markLine([
        [42, SHUTTER_TOP, -34],
        [82, SHUTTER_TOP, -34],
        [82, SHUTTER_TOP, -8],
        [42, SHUTTER_TOP, -8],
        [42, SHUTTER_TOP, -34],
      ]),
      /* 1: the write-protect notch, a 10 square at the corner opposite the chamfer */
      markLine([
        [-88, BODY_Y, 78],
        [-78, BODY_Y, 78],
        [-78, BODY_Y, 88],
        [-88, BODY_Y, 88],
        [-88, BODY_Y, 78],
      ]),
      /* 2, 3: two label lines */
      markLine([
        [-64, LABEL_TOP, -55],
        [-64, LABEL_TOP, 55],
      ]),
      markLine([
        [-44, LABEL_TOP, -55],
        [-44, LABEL_TOP, 25],
      ]),
      /* 4, 5: unused */
      unusedMark(),
      unusedMark(),
    ],
  },
  FIT,
);

const TAU = Math.PI * 2;

/* R8 M7b (OPERATOR): the CD, lying flat and centred (design units, y up) */
const CD_R = 96; // the disc's radius
const CD_Y = 3; // half the disc's 6 thickness (y -3..3; R9 M4: was 4, so the walls read)
const CD_HUB_R = 34; // the clear hub ring's radius, y 3..4.5
const CD_HUB_TOP = CD_Y + 1.5;
const CD_STACK_R = 20; // the stacking ring's radius, y 3..6
const CD_STACK_TOP = CD_Y + 3;
const CD_HOLE_R = 8; // the centre hole: cut through every layer (R9 M4) and a closed circle at y 6
const CD_TRACK_R = 70; // the data track, a closed circle on the disc top
const CD_SHINE_R = [55, 82]; // the two shine arcs' radii, on the disc top
const CD_SHINE_SWEEP = (40 * Math.PI) / 180; // each about 40 deg
/* the direction -x is up-left on screen at ISO (the floppy's label end), so the
   arcs are centred on angle 180 deg (the direction (-1, 0) in (x, z)) */
const CD_SHINE_MID = Math.PI;

export const CD: ObjectShape = scaleShape(
  {
    layers: [
      slab(circle(CD_R), -CD_Y, CD_Y, circle(CD_HOLE_R)),
      slab(circle(CD_HUB_R), CD_Y, CD_HUB_TOP, circle(CD_HOLE_R)),
      slab(circle(CD_STACK_R), CD_Y, CD_STACK_TOP, circle(CD_HOLE_R)),
    ],
    marks: [
      /* 0: the centre hole, closed */
      arcMark(CD_HOLE_R, CD_STACK_TOP, -Math.PI / 2, TAU),
      /* 1: the data track, closed */
      arcMark(CD_TRACK_R, CD_Y, -Math.PI / 2, TAU),
      /* 2, 3: the shine arcs, open */
      arcMark(CD_SHINE_R[0], CD_Y, CD_SHINE_MID - CD_SHINE_SWEEP / 2, CD_SHINE_SWEEP),
      arcMark(CD_SHINE_R[1], CD_Y, CD_SHINE_MID - CD_SHINE_SWEEP / 2, CD_SHINE_SWEEP),
      /* 4, 5: unused */
      unusedMark(),
      unusedMark(),
    ],
  },
  FIT,
);

/* R8 M7b (OPERATOR): the USB stick, lying flat, long axis along x; the
   connector sticks out at +x, as the floppy's shutter does */
const USB_BODY_X0 = -110; // body: x -110..60 (170), z -35..35 (70)
const USB_BODY_X1 = 60;
const USB_BODY_Z = 35;
const USB_BODY_R = 10; // body corner radius
const USB_BODY_Y = 10; // half the body's 20 thickness (y -10..10)
const USB_PLUG_X1 = 110; // metal connector: x 60..110 (50), z -24..24 (48)
const USB_PLUG_Z = 24;
const USB_PLUG_Y = 8; // y -8..8
const USB_SLIDER_X = [-40, 0]; // slider: x -40..0 (40), z -12..12 (24)
const USB_SLIDER_Z = 12;
const USB_SLIDER_TOP = USB_BODY_Y + 3; // y 10..13
const USB_HOLE_X = [78, 90]; // connector holes: 12 (x) by 10 (z), on its top (y 8)
const USB_HOLE_Z = [
  [-16, -6],
  [6, 16],
];
const USB_RING_X = -96; // key-ring hole: r 7 on the body top, 14 in from the end
const USB_RING_R = 7;
const USB_GRIP_X = [-80, -60]; // grip line: x -80..-60 at z 0, on the body top

/* a closed rectangle on a plane y, as the floppy's marks (first point repeated) */
const rectMark = (x0: number, x1: number, z0: number, z1: number, y: number) =>
  markLine([
    [x0, y, z0],
    [x1, y, z0],
    [x1, y, z1],
    [x0, y, z1],
    [x0, y, z0],
  ]);

/* R9 M4 (OPERATOR, image 189): the USB's own fit. At ISO an object's screen
   half-width is (|x| + |z|) / sqrt 2 at its far corner: the floppy's is
   (94 + 90) / sqrt 2 = 130 (FIT 0.9 puts it at about 117, the viewBox's +-120
   less a margin), the USB's is (110 + 35) / sqrt 2 = 102.5. Scaling by the
   ratio gives the USB the floppy's margin (APPROXIMATION: the plug end reaches
   only 94.8 on the right, so it sits slightly left of centre by design) */
const USB_FIT = FIT * ((X + Z) / (-USB_BODY_X0 + USB_BODY_Z));

export const USB: ObjectShape = scaleShape(
  {
    layers: [
      slab(ring(rect(USB_BODY_X0, USB_BODY_X1, -USB_BODY_Z, USB_BODY_Z, USB_BODY_R)), -USB_BODY_Y, USB_BODY_Y),
      slab(ring(rect(USB_BODY_X1, USB_PLUG_X1, -USB_PLUG_Z, USB_PLUG_Z)), -USB_PLUG_Y, USB_PLUG_Y),
      slab(ring(rect(USB_SLIDER_X[0], USB_SLIDER_X[1], -USB_SLIDER_Z, USB_SLIDER_Z)), USB_BODY_Y, USB_SLIDER_TOP),
    ],
    marks: [
      /* 0, 1: the connector's two square holes, closed */
      rectMark(USB_HOLE_X[0], USB_HOLE_X[1], USB_HOLE_Z[0][0], USB_HOLE_Z[0][1], USB_PLUG_Y),
      rectMark(USB_HOLE_X[0], USB_HOLE_X[1], USB_HOLE_Z[1][0], USB_HOLE_Z[1][1], USB_PLUG_Y),
      /* 2: the key-ring hole, a closed circle */
      arcMark(USB_RING_R, USB_BODY_Y, -Math.PI / 2, TAU, USB_RING_X, 0),
      /* 3: one grip line */
      markLine([
        [USB_GRIP_X[0], USB_BODY_Y, 0],
        [USB_GRIP_X[1], USB_BODY_Y, 0],
      ]),
      /* 4, 5: unused */
      unusedMark(),
      unusedMark(),
    ],
  },
  USB_FIT,
);

/* R8 M7b (OPERATOR): the DNA helix, standing on the Y axis and centred. Two
   strands wind round it (theta and y linear in the parameter s, 0..1), joined
   by rungs: three of them are the layers (bars), four are marks (lines). */
const DNA_R = 42; // the helix radius
const DNA_H = 100; // half the height (y -100..100)
const DNA_TURNS = 1.25; // 1 1/4 turns, theta 0..2.5 pi
const DNA_RUNGS = 7; // evenly spaced, one step in from each end
const DNA_BAR_W = 10; // a bar's width (z); its length is 2 R
const DNA_BAR_T = 6; // a bar's thickness (y)

const dnaTheta = (s: number) => DNA_TURNS * TAU * s;
const dnaY = (s: number) => -DNA_H + 2 * DNA_H * s;
/* the strand at an angle offset (0 strand A, pi strand B): P points directly */
const strand = (offset: number) =>
  Array.from({ length: P }, (_, i) => {
    const s = i / (P - 1);
    return [DNA_R * Math.cos(dnaTheta(s) + offset), dnaY(s), DNA_R * Math.sin(dnaTheta(s) + offset)] as [number, number, number];
  });
/* rung k (1-based): its parameter and height */
const rungS = (k: number) => k / (DNA_RUNGS + 1);
/* a bar layer: the rect ring x -R..R, z -5..5 turned in the xz plane to the
   rung's angle (a rotation keeps the winding), then slabbed about its height */
const rungBar = (k: number) => {
  const a = dnaTheta(rungS(k));
  const c = Math.cos(a);
  const s = Math.sin(a);
  const turned = ring(rect(-DNA_R, DNA_R, -DNA_BAR_W / 2, DNA_BAR_W / 2)).map(([x, z]): Pt => [x * c - z * s, x * s + z * c]);
  const y = dnaY(rungS(k));
  return slab(turned, y - DNA_BAR_T / 2, y + DNA_BAR_T / 2);
};
/* a rung line from strand A to strand B at its height */
const rungLine = (k: number) => {
  const a = dnaTheta(rungS(k));
  const y = dnaY(rungS(k));
  return markLine([
    [DNA_R * Math.cos(a), y, DNA_R * Math.sin(a)],
    [DNA_R * Math.cos(a + Math.PI), y, DNA_R * Math.sin(a + Math.PI)],
  ]);
};

export const DNA: ObjectShape = scaleShape(
  {
    layers: [rungBar(2), rungBar(4), rungBar(6)],
    marks: [strand(0), strand(Math.PI), rungLine(1), rungLine(3), rungLine(5), rungLine(7)],
  },
  FIT,
);

/* R8 M7b (OPERATOR): every object the layer can show */
export const OBJECTS = { floppy: FLOPPY, cd: CD, usb: USB, dna: DNA };
export type ObjectId = keyof typeof OBJECTS;
