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
   R9 M6 (OPERATOR): no cube on phones; the topic shows its figure, then the
   \\Our Software Code chip, then its copy. The section's own h2 chip stays in
   the DOM (the tablist is named by it) but is visually hidden below 1024
   (CSS); the visible chip is the aria-hidden `.pv-topic__section` copy inside
   each topic, so it sits between that topic's figure and copy and slides with
   the track (APPROXIMATION: one chip per topic, not one fixed chip).
   P4 (OPERATOR): on phones the topics are one horizontal track under the rows,
   translated by the selected index (`--sel`, CSS): the selected topic slides
   in and the content below moves with it. The topics that are not selected
   are inert there; on desktop all four stay live and in place.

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
    <section className="pv-code" aria-labelledby="pv-code-title">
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

      <div className="pv-code__topics" style={{ "--sel": selected } as CSSProperties}>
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
            <div className="pv-topic__art">
              <ProductsTopicArt topic={topic.key} active={wide || i === selected} reduced={reduced} />
            </div>
            {/* R9 M6: phones only (CSS): the section chip between the figure and the copy */}
            <div className="pv-topic__section" aria-hidden="true">
              <Chip tone="lilac" as="p" className="pv-chip">
                {"\\\\Our Software Code"}
              </Chip>
            </div>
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
