# Commerce & Product-Detail Surfaces

Apply these layout and merchandising rules when designing or refining product-detail pages (PDPs), catalogs, and retail surfaces.

## Product-Detail Page (PDP) Anatomy

- **Dominant media anchor**: make the product media the dominant visual anchor. Do not push the primary product image below a long purchasing preamble or reduce it to supporting decoration.
- **Desktop composition**: default to a large gallery on the left and a compact product and purchasing column on the right when the reading direction supports it.
- **Mobile composition**: stack the gallery first, followed by product details, options, and the purchase action.
- **Uninterrupted buying block**: keep the product name, price, options, availability, and primary purchase action together. Look specifically for interruptions: a promo tile, a planner link, or a services module wedged between the price and the delivery check splits the buying path just as effectively as putting them in separate chapters, and is far more common. Nothing that is not name, price, options, availability, or the purchase action belongs between them.
- **Products without variants**: not every product has a variant control. Where there are no swatches or sizes, the options slot is filled by measurements, series, and catalog links, and those belong to the buying block rather than to the page around it.
- **Vertical media dominance**: media dominance is vertical as well as horizontal. A purchasing column that runs twice the height of the gallery has usually accumulated a tail of services, loyalty, financing, and protection modules below the purchase action; demote the tail rather than widening the column.
- **Unavailable purchase actions**: when the purchase action is unavailable, the disabled control keeps its slot and states why at readable contrast — the reason you cannot buy something must never be the least legible text on the page. The live alternative (find similar, notify me, or change store) may carry the primary weight, because it is the only action the visitor can actually take.
- **Baseline-aligned prices**: commerce systems habitually superscript the currency and the cents at half size; setting the whole price at one size and weight is usually the highest-impact restraint available on the page.
- **Departures**: depart from this pattern only when another composition demonstrably improves product evaluation or task completion.

## Merchandising-Heavy Retail Edge Cases

- **Neutralize merchandising chrome, keep product identity**: loyalty badges, campaign fills, and promotional flashes are brand-adjacent but encode no state and identify nothing — neutralize them. Keep the product's own brand mark and any signature datum color (such as a rating gold or score green) intact, while rationing it off decorative bars or promo flashes.
- **Photography with baked-in color**: on image-led commerce, merchandising color has often migrated into studio backdrops baked into the photography itself. Expressive product media keeps its color; neutralizing all CSS chrome on such a page will still leave it colorful, which is the correct outcome — report that plainly rather than implying the page went monochrome.
- **Blend-mode media slots**: product images sometimes ship `mix-blend-mode: multiply`, allowing a tinted panel behind a shot to show through without a visible rectangle. Check for blend modes and unloaded placeholder states before clearing or adding a background behind product photography.
- **Struck-through prices and operational metadata**: do not drop struck-through prices, delivery dates, or stock notes to an unreadable tertiary rung; lift them to at least ~56% ink on light surfaces (or 46–50% on dark surfaces) so real shopping metadata remains legible.
