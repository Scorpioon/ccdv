import { ProductsPhoneCard } from "./ProductsPhoneCard";
import { PRODUCTS } from "../../data/productsContent";

/* The Products rail, P3 (OPERATOR): every width shows the ProductsPhoneCard
   design, one column (on desktop centred, global.css). Each card is a Work-
   archive-style card with its own `v` fold button (aria-expanded, grid-rows
   fold); the first card is open on load and the others start closed.
   The desktop rail of the earlier layout (ProductsCard, ProductsPanel: the
   slot cards with the panel that drops beside them) is no longer drawn; those
   two files stay in the tree, unmounted. */

export function ProductsRail() {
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
