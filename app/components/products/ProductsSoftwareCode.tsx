import { useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import { Chip } from "../studio/studioMarks";
import { ProductsTopicArt } from "./ProductsArtwork";
import { PENDING, PRODUCTS_TOPICS } from "../../data/productsContent";
import { BREAKPOINTS, useMedia } from "../../motion/media";

/* \\Our Software Code. CORR04 (OPERATOR): desktop is back to
   PRODUCTS_v2.svg's four columns — every topic side by side (figure, label
   chip, headline, body), all four figures animating; the tab rows are not
   shown (CSS). Phones keep PRODUCTS_responsive_v2.svg (y585..1419): rows, one
   panel per topic.
   R9 M6 (OPERATOR): no cube on phones.
   R10 M4 (OPERATOR): phones read figure, then the green block (the h2 chip as
   the list's header strip, then the rows), then the copy. The figures are
   their own aria-hidden track above the h2 (`.pv-code__arts`); a topic renders
   its own figure only when `wide`, so none is doubled.
   P4 (OPERATOR): on phones the figures and the copy are two horizontal tracks,
   translated by the selected index (`--sel`, on the section, CSS) with one
   transition. The topics that are not selected are inert there; on desktop
   all four stay live and in place.

   Every selection — a click, or the arrow / Home / End keys, re-selecting the
   current row included — asks the route for a new lit pattern (`onSelect`).
   On desktop there are no rows to click, so the cube rolls once on load.
   On phones the label chip inside each panel is visually hidden (the row
   names it). R3 S10: the pager squares are gone; the rows are the only
   selector. R3 S6: topic labels carry no leading backslashes in the data; the
   desktop chip prepends them here. */
export function ProductsSoftwareCode({
  onSelect,
  reduced,
}: {
  onSelect: () => void;
  reduced: boolean;
}) {
  const [selected, setSelected] = useState(0);
  const tabsRef = useRef<HTMLDivElement>(null);
  const last = PRODUCTS_TOPICS.length - 1;
  /* N4 H2/H4: read the breakpoint on the first render; false when there is no window */
  const wide = useMedia(BREAKPOINTS.desktop, false);

  const select = (i: number, focus = false) => {
    setSelected(i);
    onSelect();
    if (focus) tabsRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[i]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const step: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (event.key in step) select((selected + step[event.key] + PRODUCTS_TOPICS.length) % PRODUCTS_TOPICS.length, true);
    else if (event.key === "Home") select(0, true);
    else if (event.key === "End") select(last, true);
    else return;
    event.preventDefault();
  };

  return (
    <section className="pv-code" aria-labelledby="pv-code-title" style={{ "--sel": selected } as CSSProperties}>
      {wide ? null : (
        <div className="pv-code__arts" aria-hidden="true">
          {PRODUCTS_TOPICS.map((topic, i) => (
            <div key={topic.key} className="pv-code__art">
              <div className="pv-topic__art">
                <ProductsTopicArt topic={topic.key} active={i === selected} reduced={reduced} />
              </div>
            </div>
          ))}
        </div>
      )}

      <Chip tone="lilac" as="h2" id="pv-code-title" className="pv-chip pv-code__title">
        {"\\\\Our Software Code"}
      </Chip>

      <div
        /* N6 R1 B7: phones take the shared list look (global.css, r1-list), in the Products green */
        className="pv-code__tabs r1-list"
        role="tablist"
        aria-labelledby="pv-code-title"
        aria-orientation="vertical"
        ref={tabsRef}
        onKeyDown={onKeyDown}
      >
        {PRODUCTS_TOPICS.map((topic, i) => (
          <button
            key={topic.key}
            type="button"
            className="pv-code__tab r1-list__row"
            role="tab"
            id={`pv-tab-${topic.key}`}
            aria-selected={i === selected}
            aria-controls={`pv-topic-${topic.key}`}
            tabIndex={i === selected ? 0 : -1}
            onClick={() => select(i)}
          >
            <span className="r1-list__dot" aria-hidden="true" />
            <span>{topic.label ?? PENDING}</span>
          </button>
        ))}
      </div>

      <div className="pv-code__topics">
        {PRODUCTS_TOPICS.map((topic, i) => (
          <div
            key={topic.key}
            className="pv-topic"
            /* N4 H2/H4: no tabpanel role on wide screens, where the tablist is hidden */
            role={wide ? undefined : "tabpanel"}
            id={`pv-topic-${topic.key}`}
            aria-labelledby={wide ? undefined : `pv-label-${topic.key}`}
            data-active={i === selected}
            /* P4: on phones only the selected topic is reachable; desktop keeps all four live */
            inert={!wide && i !== selected}
          >
            {/* R10 M4: desktop only; phones draw the figure in the .pv-code__arts track */}
            {wide ? (
              <div className="pv-topic__art">
                <ProductsTopicArt topic={topic.key} active reduced={reduced} />
              </div>
            ) : null}
            <Chip tone="lilac" as="h3" id={`pv-label-${topic.key}`} className={`pv-chip pv-topic__label${wide ? "" : " sr-only"}`}>
              {topic.label ? `\\\\${topic.label}` : PENDING}
            </Chip>
            <p className="pv-topic__headline" data-pending={topic.headline ? undefined : true}>
              {topic.headline ?? PENDING}
            </p>
            {topic.body.map((line) => (
              <p key={line} className="pv-topic__body">
                {line}
              </p>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
