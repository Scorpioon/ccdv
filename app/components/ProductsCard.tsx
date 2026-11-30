import { ProductsCardIcon } from "./products/ProductsArtwork";
import { GearMark } from "./marks/GearMark";
import type { ProductsEntry } from "../data/productsContent";

/* Products V2 card (PRODUCTS_v2.svg rail, `PRD-011`-`017`). P1b CORR03
   (OPERATOR): every product card is a slot — a disclosure button that drops its
   panel beside the cards (ProductsRail). Desktop skin (C-1): the card wears the
   phone card look (ProductsPhoneCard): a green name bar with the gear, `[01]
   label` and a `v` that turns over when open. Open, the bar is joined by a
   green outlined art strip that holds the icon, with the status line over its
   foot (B2). A closed card is the bar alone (global.css). */

export function ProductsCard({
  index,
  label,
  kind,
  status,
  open,
  panelId,
  onToggle,
}: Pick<ProductsEntry, "index" | "label" | "kind" | "status"> & {
  open: boolean;
  panelId: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className={`pv-card pv-card--${kind}`}
      id={`pv-card-${index}`}
      aria-expanded={open}
      aria-controls={panelId}
      data-open={open}
      onClick={onToggle}
    >
      <span className="pv-card__bar">
        <GearMark className="pv-card__gear" fill="#141414" dotFill="#5AE36F" />
        <span className="pv-card__name">
          [{index}] {label}
        </span>
        <span className="pv-card__v" aria-hidden="true">
          v
        </span>
      </span>
      <span className="pv-card__art" aria-hidden="true">
        <ProductsCardIcon kind={kind} />
      </span>
      {/* R7 fix pass: outside the art strip, so a closed card still names its status */}
      {status && <span className="pv-card__status">{status}</span>}
    </button>
  );
}
