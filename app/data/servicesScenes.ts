/* Services R1 scene copy (t_20261113_servicesr1). PROVISIONAL OPERATOR drafts,
   transcribed from CCDV_SERVICES_R1_EDITORIAL_COPY_AND_DECISIONS_20261113_v0.1.md;
   not accepted website claims. Proofread only (no change of meaning). The
   approved categories, services, descriptions and Focus pairs are NOT here:
   they stay in servicesContent.ts, the one canonical source. This file only adds
   the editorial lines around them, keyed by the stable category ids. */

/* S1 Whatis\\: three paragraphs; `strong` runs are the draft's bold runs */
export type CopyRun = string | { strong: string };

export const SERVICES_WHATIS: readonly (readonly CopyRun[])[] = [
  [
    "CCDV. services cover the full path of a digital product: from understanding how an operation works to designing, building and automating the software around it.",
  ],
  [
    "We work across ",
    { strong: "strategy, product, experience, AI research and automation." },
    " Each project combines the parts it needs, ",
    { strong: "scoped to the problem" },
    ", not to a package.",
  ],
  [
    "Every service ends in something that works: ",
    { strong: "a defined scope, a running prototype, a shipped tool" },
    " or a documented system.",
  ],
];

/* S2: one "//" lead per category, keyed by servicesContent category id */
export const SERVICE_CATEGORY_LEADS: Readonly<Record<string, string>> = {
  strategy: "Before building, we look at how the work actually happens.",
  product: "Software shaped around a specific use.",
  experience: "The interface is where a system becomes understandable.",
  "ai-rnd": "Testing what a technology can really do, before relying on it.",
  automatization: "Less repeated work, with people still in control.",
};

/* S4 Formation (R1 CORR01, SERVICES_v2 y2985..4160, proofread). The newsletter
   link has no route of its own yet; it points at /contact (see the report). */
export const FORMATION_LINK = { label: "Join the newsletter!", to: "/contact" } as const;
/* CORR01 optional stretch: a mouse / pen can pick up and throw a pile cube.
   OPERATOR switch: set false if the frame-time check fails (see the report). */
export const FORMATION_THROW = true;

/* R4 S2 Workshops (the red section's scene; FORMATION_LINK and FORMATION_THROW
   above are used by it). The copy is the OPERATOR's text, as given. */
export const WORKSHOPS_COPY =
  "We form teams and promote workshops where you can learn more about LLM work and tool development. It's mainly aimed for creatives but also for developers or administration workers. We'll build tools.";

export interface WorkshopChip {
  key: "gear" | "toolmaking" | "arrow" | "network";
  label: string;
  caption: string;
  /** index into FORMATION_SHAPES (voxelShapes.ts): 0 gear, 1 arrow, 2 LLM network, 3 toolmaking */
  shape: number;
}

/* TODO (OPERATOR): the captions of Tool making, Keeping up and Understanding LLMs
   are placeholders until the OPERATOR writes them. */
const WORKSHOP_CAPTION_TODO = "Tailored formation for teams or students.";
export const WORKSHOP_CHIPS: readonly WorkshopChip[] = [
  { key: "gear", label: "Teams & Students", caption: "Tailored formation for teams or students.", shape: 0 },
  { key: "toolmaking", label: "Tool making", caption: WORKSHOP_CAPTION_TODO, shape: 3 },
  { key: "arrow", label: "Keeping up", caption: WORKSHOP_CAPTION_TODO, shape: 1 },
  { key: "network", label: "Understanding LLMs", caption: WORKSHOP_CAPTION_TODO, shape: 2 },
];
