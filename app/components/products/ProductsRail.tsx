import { useState } from "react";
import type { CSSProperties } from "react";
import { ProductsCard } from "../ProductsCard";
import { ProductsPanel } from "./ProductsPanel";
import { ProductsPhoneCard } from "./ProductsPhoneCard";
import { PRODUCTS, PRODUCTS_DEFAULT_OPEN } from "../../data/productsContent";
import { BREAKPOINTS, useMedia } from "../../motion/media";

/* The Products rail. Desktop (B2): two columns. Column 1 holds the cards, one
   grid row each on a 24 gap; a closed card is its green name bar only, and the
   open card's art strip grows so the cards are as tall as the open panel.
   Column 2 holds every panel across all rows, so only the open one shows
   (`.pv-drop`, the drop and wipe in global.css). A card is a
   disclosure button (aria-expanded, aria-controls). One panel is open at a time;
   01 is open on load and the open slot closes again on a second click.
   N6 R1 B6 (OPERATOR): below 1024 the rail is Work-archive-style cards
   (ProductsPhoneCard): always open, so nothing folds or reflows. The split is
   read from matchMedia (min-width: 1024px) on the first render, as WorkWorkspace
   does. */
export function ProductsRail() {
  const [open, setOpen] = useState<string | null>(PRODUCTS_DEFAULT_OPEN);
  const desktop = useMedia(BREAKPOINTS.desktop, true);

  if (!desktop) {
    return (
      <ul className="pv-pcards">
        {PRODUCTS.map((product, i) => (
          <li key={product.index} className="pv-pcards__item">
            <ProductsPhoneCard product={product} defaultOpen={i === 0} />
          </li>
        ))}
      </ul>
    );
  }

  /* R7 fix pass: each panel stays in its card's slot, right after the button
     (focus and reading order: card, its panel, next card). The slots are
     display: contents, so the rail's grid places cards in column 1, one row
     each, and every panel in column 2 across all rows; the open card's row is
     the only 1fr one (the others 0fr), so it takes the panel's height. With
     every card closed a trailing 1fr row takes the closing panel's height while
     it collapses, so the bars keep their places.
     R8 M6 (OPERATOR): the track list has a fixed length (one row per card plus
     a trailing one) so the browser can animate it: a card row is
     minmax(bar [+ 24 gap], 1fr | 0fr) and the trailing row minmax(0, 1fr | 0fr).
     --pv-bar / --pv-row (global.css) hold the minimums; the gap is the cards'
     top margin, not a row-gap. */
  const rows =
    PRODUCTS.map(
      (product, i) => `minmax(var(${i === 0 ? "--pv-bar" : "--pv-row"}), ${open === product.index ? "1fr" : "0fr"})`,
    ).join(" ") + ` minmax(0, ${open === null ? "1fr" : "0fr"})`;

  return (
    <ul className="pv-rail" style={{ gridTemplateRows: rows }}>
      {PRODUCTS.map((product, i) => {
        const slot = product.index;
        const isOpen = open === slot;
        return (
          <li key={slot} className="pv-rail__slot" style={{ "--row": i + 1 } as CSSProperties}>
            <ProductsCard
              index={product.index}
              label={product.label}
              kind={product.kind}
              status={product.status}
              open={isOpen}
              panelId={`pv-panel-${slot}`}
              onToggle={() => setOpen(isOpen ? null : slot)}
            />
            <div className="pv-drop" id={`pv-panel-${slot}`} data-open={isOpen}>
              <div className="pv-drop__inner">
                <ProductsPanel index={product.index} panel={product.panel} />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
