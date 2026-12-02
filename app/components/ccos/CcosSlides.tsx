import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { CcosWordmark } from "../marks/CcosWordmark";
import { CcosHeroIcon, CcosSystemIcon } from "../marks/CcosArtwork";
import { CcosCoreGlyph, CcosCoreMap } from "./CcosCoreMap";
import { CcosModularArt, CcosVaultArt } from "./CcosVoxelArt";
import {
  CCOS_CORES,
  CCOS_INTRO,
  CCOS_LOCAL,
  CCOS_MODULAR,
  PENDING,
  getCcosCore,
  type CcosCoreId,
} from "../../data/ccosContent";
import { BREAKPOINTS, useMedia } from "../../motion/media";
import { useRailSwipe } from "../../motion/useRailSwipe";

/* The CC.OS slides (P2, PRODUCTS/CCOS.svg). P2 CORR02 (OPERATOR): ground
   #141414, every fill #171717 with a soft radius (global.css); no grid; the
   content stays put while the strip slides. Slides 3 and 6 share one selected
   core; WRKOPS is selected on load (CCOS_DEFAULT_CORE). P2 CORR03: slides 4 and 5 carry
   the operator's new voxel animations (CcosVoxelArt); slides 3 and 6 open a
   card on phones instead of scrolling under the diagram / the chips. */

/* 1 — the lockup, written in each time the hero arrives: the cube floats up,
   C C O S type in, the S's dot slides into the stop (CcosWordmark) */
export function CcosHeroSlide({ current }: { current: boolean }) {
  /* the first take plays from the first paint; each return replays it */
  const [take, setTake] = useState(current ? 1 : 0);
  const was = useRef(current);
  useEffect(() => {
    if (current && !was.current) setTake((n) => n + 1);
    was.current = current;
  }, [current]);
  return (
    <div className="cc-frame cc-hero">
      <h1 className="cc-hidden">CC.OS — Collapse Creative Operating System</h1>
      <CcosWordmark key={take} className="cc-hero__mark" play={take > 0} />
    </div>
  );
}

/* 2 — the intro, centred */
export function CcosIntroSlide() {
  return (
    <div className="cc-frame cc-intro" data-deck-scroll>
      <div className="cc-intro__copy">
        {CCOS_INTRO.map((line) => (
          <p key={line}>
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}

/* the desktop layout (>= 1024, the deck's breakpoint); R10 M5: the route reads it too */
export function useWide() {
  /* N4 H2/H4: read the breakpoint on the first render; true when there is no window */
  return useMedia(BREAKPOINTS.desktop, true);
}

/* N4 P-I C-03: a phone card is modal. What lies under it is `inert`, and Tab
   stays on its one control (the close button) instead of leaving the card */
const keepTab = (event: ReactKeyboardEvent<HTMLDivElement>) => {
  if (event.key === "Tab") event.preventDefault();
};

/* the phone card's close button (images 31, 32: a circled x) */
function CloseButton({ onClose, label }: { onClose: () => void; label: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  /* N4 H2/H4: the element that had focus before this button took it, and the latest close callback */
  const returnTo = useRef<Element | null>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });
  /* N4 H2/H4: an explicit close (the button or Escape) hands focus back; a plain unmount does not */
  const close = () => {
    const back = returnTo.current;
    onCloseRef.current();
    /* N4 P-I C-03: the opener sits under an `inert` layer until the card is
       gone, so focus it on the next frame, after the close has rendered */
    window.requestAnimationFrame(() => {
      if (back instanceof HTMLElement && back.isConnected) back.focus({ preventScroll: true });
    });
  };
  useEffect(() => {
    /* N4 H2/H4: remember the focus before this button takes it (keep the first value under strict-mode re-runs) */
    if (document.activeElement !== ref.current) returnTo.current = document.activeElement;
    ref.current?.focus({ preventScroll: true });
  }, []);
  /* N4 H2/H4: Escape closes while this button is mounted */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <button ref={ref} type="button" className="cc-close" aria-label={label} onClick={close}>
      <span aria-hidden="true">×</span>
    </button>
  );
}

/* P2 CORR03 (OPERATOR): on desktop the map walks the cores clockwise from
   WRKOPS while slide 3 is up — a click stops it for that visit, and each
   return starts it again from WRKOPS. The walk is the map's own; the shared
   selection (and so the explainer) changes only on a click. */
const CYCLE: CcosCoreId[] = ["wrkops", "kaia", "aethernos", "kron", "panoptes", "kairon"];
const CYCLE_MS = 4000;
/* phones: the other branches go and the tapped core blinks (R8 M4: only it), then the card */
const BLINK_MS = 1000;

/* 3 — the core map and what the selected core is for. Phones (image 32): the
   whole diagram first; a tap keeps CC.OS and that core, that core blinks, and a
   card opens over the slide and writes the core in, line by line; its x
   brings the diagram back. */
export function CcosMapSlide({
  current,
  reduced,
  selected,
  onSelect,
}: {
  current: boolean;
  reduced: boolean;
  selected: CcosCoreId;
  onSelect: (id: CcosCoreId) => void;
}) {
  const wide = useWide();
  const [cycling, setCycling] = useState(true);
  const [step, setStep] = useState(0);
  const [stage, setStage] = useState<"map" | "focus" | "card">("map");
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (current) {
      /* N4 P-I C-01: Tab into the map makes the slide current after the
         frame's onFocus stopped the walk; a focused map keeps it stopped */
      setCycling(!frameRef.current?.contains(document.activeElement));
      setStep(0);
    } else setStage("map");
  }, [current]);
  useEffect(() => {
    if (wide) setStage("map");
  }, [wide]);

  const walks = wide && cycling && !reduced;
  useEffect(() => {
    if (!walks || !current) return;
    const timer = window.setInterval(() => setStep((n) => (n + 1) % CYCLE.length), CYCLE_MS);
    return () => window.clearInterval(timer);
  }, [walks, current]);

  useEffect(() => {
    if (stage !== "focus") return;
    const timer = window.setTimeout(() => setStage("card"), BLINK_MS);
    return () => window.clearTimeout(timer);
  }, [stage]);

  const pick = (id: CcosCoreId) => {
    onSelect(id);
    if (wide) setCycling(false);
    else setStage(reduced ? "card" : "focus");
  };

  const shown = walks ? CYCLE[step] : selected;
  const core = getCcosCore(wide ? shown : selected);
  const carded = !wide && stage === "card";
  /* N4 H2/H4: keyboard focus on the map stops the walk, as a click does */
  return (
    <div
      ref={frameRef}
      className="cc-frame cc-split cc-map-slide"
      data-deck-scroll
      data-stage={wide ? undefined : stage}
      onFocus={() => setCycling(false)}
    >
      <h2 className="cc-hidden" id="cc-map-title">
        The cores
      </h2>
      <div className="cc-box" inert={carded}>
        <CcosCoreMap
          selected={wide ? shown : stage === "map" ? null : selected}
          pressed={wide ? selected : undefined}
          focus={wide || stage === "map" ? null : selected}
          blink={stage === "focus"}
          onSelect={pick}
          labelledBy="cc-map-title"
        />
      </div>
      {carded ? (
        <div className="cc-card" role="dialog" aria-modal="true" aria-label={core.name} data-deck-scroll onKeyDown={keepTab}>
          <div className="cc-card__head">
            <CcosCoreGlyph id="ccos" className="cc-card__glyph" />
            {core.id === "ccos" ? null : <CcosCoreGlyph id={core.id} solid className="cc-card__glyph" />}
            <div className="cc-card__title">
              <p className="cc-info__label">Core:</p>
              <p className="cc-info__name">{core.name}</p>
            </div>
            <CloseButton label={`Close ${core.name}`} onClose={() => setStage("map")} />
          </div>
          <dl className="cc-card__body">
            {[
              ["Main Area:", core.area],
              ["Keywords:", core.keywords],
              ["What it fixes:", core.problems],
            ].map(([label, text], n) => (
              <div key={label} className="cc-card__row cc-type" style={{ "--k-line": n } as CSSProperties}>
                <dt className="cc-info__label">{label}</dt>
                <dd className={n === 0 ? "cc-info__area" : "cc-info__text"}>{text}</dd>
              </div>
            ))}
            <div className="cc-card__row cc-type" style={{ "--k-line": 3 } as CSSProperties}>
              <dt className="cc-hidden">About</dt>
              <dd className="cc-info__text">
                {core.description.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </dd>
            </div>
          </dl>
        </div>
      ) : null}
      <div className="cc-info" inert={carded}>
        <dl className="cc-info__swap cc-info__list" key={core.id}>
          <div className="cc-info__row">
            <dt className="cc-info__label">Core</dt>
            <dd className="cc-info__name">{core.name}</dd>
          </div>
          <div className="cc-info__row">
            <dt className="cc-info__label">Keywords</dt>
            <dd className="cc-info__text">{core.keywords}</dd>
          </div>
          <div className="cc-info__row cc-info__row--lead">
            <dt className="cc-info__label">What it solves</dt>
            <dd className="cc-info__lead">{core.problems}</dd>
          </div>
        </dl>
      </div>
      {/* R9 M5 (desktop only): seven subtle dots under the map and detail, one per core;
          the filled one is the core shown above, and a dot selects it through `pick` */}
      {wide ? (
        <div className="cc-map-dots" role="group" aria-label="Choose a core">
          {CCOS_CORES.map((item) => (
            <button
              key={item.id}
              type="button"
              className="cc-map-dot"
              aria-label={`Show ${item.name}`}
              aria-current={item.id === core.id ? "true" : undefined}
              onClick={() => pick(item.id)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* 4 — modular: copy left, the art box right (P2 CORR03: the cores docking
   on CC.OS, CcosVoxelArt) */
export function CcosModularSlide({ current, reduced }: { current: boolean; reduced: boolean }) {
  return (
    <div className="cc-frame cc-split cc-statement" data-deck-scroll>
      <p className="cc-statement__copy">
        {CCOS_MODULAR}
      </p>
      <div className="cc-box cc-statement__art" aria-hidden="true">
        <CcosModularArt className="cc-statement__svg" active={current} reduced={reduced} />
      </div>
    </div>
  );
}

/* 5 — local: the art box left, copy right (the source order; P2 CORR03: the
   vault, CcosVoxelArt) */
export function CcosLocalSlide({ current, reduced }: { current: boolean; reduced: boolean }) {
  return (
    <div className="cc-frame cc-split cc-statement cc-statement--flip" data-deck-scroll>
      <div className="cc-box cc-statement__art" aria-hidden="true">
        <CcosVaultArt className="cc-statement__svg" active={current} reduced={reduced} />
      </div>
      <p className="cc-statement__copy">
        {CCOS_LOCAL}
      </p>
    </div>
  );
}

/* 6 — each product: the list (CC.OS and the six cores) and its detail, the
   detail given most of the width (CORR01: "let this table breathe").
   R8 M4 (OPERATOR, Frame 704): phones and tablets get a card carousel instead
   (CcosExplainerCards): seven floppy-disk cards, one per core, the next one
   peeking at the edge (R9 M8: a 3D cover-flow stack, see global.css), swiped like Studio's Build rail; the carousel and the
   map share the one selected core, so swiping a card selects that core for the
   whole deck. The chip list and its tap-to-open card are gone (P2 CORR03). */
export function CcosExplainerSlide({
  reduced,
  selected,
  onSelect,
}: {
  current: boolean;
  reduced: boolean;
  selected: CcosCoreId;
  onSelect: (id: CcosCoreId) => void;
}) {
  const wide = useWide();
  return wide ? (
    <CcosExplainerWide selected={selected} onSelect={onSelect} />
  ) : (
    <CcosExplainerCards reduced={reduced} selected={selected} onSelect={onSelect} />
  );
}

/* the desktop layout, as it was (R8 M4: its phone-only `open` card is gone) */
function CcosExplainerWide({ selected, onSelect }: { selected: CcosCoreId; onSelect: (id: CcosCoreId) => void }) {
  const core = getCcosCore(selected);
  return (
    <div className="cc-frame cc-explainer">
      <div className="cc-explainer__list">
        <CcosWordmark className="cc-explainer__mark" />
        <h2 className="cc-hidden" id="cc-products-title">
          The products
        </h2>
        <ul className="cc-explainer__items" aria-labelledby="cc-products-title">
          {CCOS_CORES.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="cc-explainer__item"
                aria-pressed={item.id === selected}
                onClick={() => onSelect(item.id)}
              >
                {item.id === "ccos" ? (
                  <CcosHeroIcon className="cc-explainer__icon" />
                ) : (
                  /* P2 CORR03 (OPERATOR): KAIRON and KRON match the suite */
                  <CcosSystemIcon className="cc-explainer__icon" gradientTo={item.color} />
                )}
                <span>{item.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="cc-explainer__detail" data-deck-scroll>
        <div className="cc-info__swap cc-explainer__body" key={core.id}>
          <div className="cc-explainer__pair">
            <div>
              <p className="cc-info__label">Core</p>
              <p className="cc-info__name">{core.name}</p>
            </div>
            <div>
              <p className="cc-info__label">Main Area</p>
              <p className="cc-info__area">{core.area}</p>
            </div>
          </div>
          <div className="cc-explainer__text">
            {core.description.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <div className="cc-explainer__pair cc-explainer__lists">
            <div>
              <p className="cc-info__label">[ Features ]</p>
              <ul>
                {core.features.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="cc-info__label">[ Roadmap ]</p>
              <ul>
                {core.roadmap.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="cc-explainer__pair cc-explainer__facts">
            <div>
              <p className="cc-info__label">Dev State</p>
              <p className="cc-info__text">{core.state}</p>
            </div>
            <div>
              <p className="cc-info__label">Public Release</p>
              <p className="cc-info__text">{core.release}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* R8 M4: a PENDING value reads as an en dash */
const dash = (text: string) => (text === PENDING ? "–" : text);

/* R8 M4: text on a core's colour bar. Light (the site's panel #F2F2F2) or ink
   (#141414), whichever has the higher WCAG contrast against the bar. */
const PANEL_L = 0.8879; // relative luminance of #F2F2F2
const INK_L = 0.007; // relative luminance of #141414
function barTone(hex: string): "light" | "ink" {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return (PANEL_L + 0.05) / (L + 0.05) >= (L + 0.05) / (INK_L + 0.05) ? "light" : "ink";
}

/* R8 M4 (OPERATOR, Frame 704): the phone carousel. Same mechanics as Studio's
   BuildScene: the index lives here (derived from the shared core), useRailSwipe
   is the finger, CSS places each card from --n / --i / --drag (R9 M8 cover-flow), Left/Right on the
   focused track, seven dots. R10 M5 (image 7): no own wordmark; the deck's
   top mark shows here as on every other slide (the route unmarks the
   explainer only when wide). */
function CcosExplainerCards({
  reduced,
  selected,
  onSelect,
}: {
  reduced: boolean;
  selected: CcosCoreId;
  onSelect: (id: CcosCoreId) => void;
}) {
  const count = CCOS_CORES.length;
  const index = Math.max(
    0,
    CCOS_CORES.findIndex((c) => c.id === selected),
  );
  const go = (to: number) => onSelect(CCOS_CORES[Math.min(count - 1, Math.max(0, to))].id);
  const swipe = useRailSwipe({ count, index, setIndex: go, reduced });
  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const delta = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!delta) return;
    event.preventDefault();
    go(index + delta);
  };
  return (
    <div className="cc-frame cc-explainer cc-explainer--cards">
      <h2 className="cc-explainer__title">Know more about each core</h2>
      <div className="cc-excar" ref={swipe.ref} style={swipe.style}>
        <div className="cc-excar__viewport">
          <div
            className="cc-excar__track"
            role="group"
            aria-roledescription="carousel"
            aria-label="CC.OS cores"
            tabIndex={0}
            onKeyDown={onKeyDown}
          >
            {CCOS_CORES.map((core, i) => (
              <article
                key={core.id}
                className="cc-fl"
                role="group"
                aria-roledescription="slide"
                aria-label={`${core.name}, ${i + 1} of ${count}`}
                data-tone={barTone(core.color)}
                data-state={i === index ? "active" : Math.abs(i - index) === 1 ? "near" : "far"}
                inert={i !== index}
                style={{ "--bar": core.color, "--n": i } as CSSProperties}
              >
                <div className="cc-fl__bar">
                  {core.id === "ccos" ? (
                    <CcosHeroIcon className="cc-fl__icon" />
                  ) : (
                    <CcosSystemIcon className="cc-fl__icon" gradientTo={core.color} />
                  )}
                  <h3 className="cc-fl__name">{core.name}</h3>
                </div>
                <div className="cc-fl__body" data-deck-scroll>
                  <p className="cc-fl__label">Main Area:</p>
                  <p className="cc-fl__area">{dash(core.area)}</p>
                  <div className="cc-fl__text">
                    {core.description.map((line) => (
                      <p key={line}>{dash(line)}</p>
                    ))}
                  </div>
                  <div className="cc-fl__cols">
                    <div>
                      <p className="cc-fl__label">[ Actual Features ]</p>
                      <ul className="cc-fl__list">
                        {core.features.map((line) => (
                          <li key={line}>{dash(line)}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="cc-fl__label">[ Roadmap ]</p>
                      <ul className="cc-fl__list">
                        {core.roadmap.map((line) => (
                          <li key={line}>{dash(line)}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
        <div className="cc-excar__dots">
          {CCOS_CORES.map((core, i) => (
            <button
              key={core.id}
              type="button"
              className="cc-excar__dot"
              aria-label={`Show ${core.name}, ${i + 1} of ${count}`}
              aria-current={index === i ? "true" : undefined}
              onClick={() => go(i)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
