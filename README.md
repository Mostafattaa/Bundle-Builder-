# Bundle Builder

A React prototype of a multi-step security-system bundle builder with a live review panel, built from the provided Figma design.

**Stack:** React 19 · Vite 8 · Tailwind CSS v4 · plain JavaScript · Vitest + Testing Library

---

## Run it

Requires **Node 22.12+** (tested on Node 22.15).

```bash
npm install
npm run dev        # http://localhost:5173
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm test` | Run the test suite once |

> The project `.npmrc` makes `npm install` always include devDependencies, even if your shell sets `NODE_ENV=production`, and stops the install with a clear error on Node versions older than 22.12.

---

## Project structure

```
src/
  data/
    catalog.json      ← the JSON source: steps, products, variants, prices, seed state
    catalog.js        ← lookups over the JSON (no React)
  state/
    cart.js           ← reducer + selectors (pure functions, no React)
    persistence.js    ← save / load to localStorage, with validation
    CartContext.jsx   ← useReducer + context, the only stateful piece
  components/
    BundleBuilder.jsx ← the accordion, Next-button focus handling
    BuilderStep.jsx   ← one accordion step
    ProductCard.jsx
    VariantSelector.jsx
    QuantityStepper.jsx  ← one component, "card" and "review" looks
    ReviewPanel.jsx
    Icons.jsx
  lib/money.js        ← currency formatting, discount %
docs/design-spec.md   ← every measurement taken from the three Figma frames
public/assets/        ← product images, swatches and icons exported from Figma
```

---

## How it works

### Everything renders from `catalog.json`
There is no product-specific markup. Each product is described by its data:

| Field | Purpose |
|---|---|
| `stepId` | which accordion step it appears in |
| `variants` | optional; with none, the card has no color selector |
| `compareAtPrice` / `price` | integer **cents**, so totals never hit float rounding errors |
| `badge` | optional override; otherwise "Save N%" is derived from the prices |
| `minQuantity` / `maxQuantity` | e.g. the Sense Hub is required (min 1, max 1); the plan is max 1 |
| `billing: "monthly"` | renders "/mo" |

Steps map to review categories (`cameras → Cameras`, `protection → Accessories`, …), and `initialState` seeds the app so it loads looking exactly like the design.

### State: one quantity per product + variant
```js
{
  quantities:     { 'wyze-cam-v4:white': 1, 'wyze-cam-pan-v3:white': 2, 'wyze-sense-hub': 1, … },
  activeVariants: { 'wyze-cam-v4': 'white', … },   // which chip each card shows
  openStepId:     'cameras',
}
```
- The **card stepper** edits `quantities[product:activeVariant]`. Selecting a different color only changes `activeVariants`, so the stepper shows that color's own count and the other colors keep theirs.
- The **review panel** lists every key above zero as its own line, so Red ×2 stays in the summary after switching the card to Blue.
- Both steppers dispatch the same `setQuantity` action against the same key, so they can't get out of sync.
- "N selected", line totals, the total, the savings and the monthly figure are all **derived** with selectors. None of them is stored, so nothing can go stale.
- The reducer and selectors are plain functions in `cart.js`, so they are unit-tested without React.

### Save my system for later
Clicking the link writes `{ version, quantities, activeVariants, openStepId }` to `localStorage`. On load, a saved system takes priority over the seed state. The loader doesn't trust what it reads:
- it ignores corrupt JSON and other schema versions;
- it drops lines whose product or color no longer exists;
- it re-applies the min/max limits.

Saving only happens on click, as the brief describes. Changes the shopper doesn't save are discarded on reload.

### Responsive: three layouts from the three Figma frames
| Width | Layout |
|---|---|
| < 768px | **Mobile frame.** "Let's get started!" heading, full-bleed steps, collapsed steps show their "N selected" count, full-width review |
| 768–1239px | **Wide frame.** Vertical product cards in an auto-fill grid; the review panel sits below and splits into two columns from 1024px |
| ≥ 1240px | **Desktop frame.** Builder (768) + sticky review panel (399), horizontal cards two per row with the odd last card centered |

The step icons are exported at each layout's size, because Figma keeps the stroke at 1.5px at every size and scaling one file would thin or thicken the lines.

### Accessibility
- Step headers are real `<button>`s inside `<h2>`, with `aria-expanded` and `aria-controls`. Collapsed panels are `inert`.
- The **Next** button moves focus to the header of the step it opens.
- Each stepper has a specific label, e.g. "Increase quantity of Wyze Cam v4, Grey", and its value is announced politely.
- Color chips use `aria-pressed`. Struck-through prices carry screen-reader text ("Regular price").
- Save and checkout feedback appears in a `role="status"` region.
- Motion is reduced when the user prefers reduced motion.

---

## Decisions and tradeoffs

- **The design's own numbers conflict, and I matched the design.** In the mock, the Pan v3 card shows $34.98 each, but its review line shows $47.98 for two, and the $187.89 total only adds up with $47.98. To load exactly like the design, Pan v3 is priced $23.99 (compare-at $28.99). The card therefore reads "$28.99 / $23.99 · Save 17%" instead of the mock's "$39.98 / $34.98 · Save 12%".
- **Financing: total ÷ 12 months at 0%.** The design's "$19.19/mo" doesn't come from any simple formula on $187.89, so the seeded view reads "$15.66/mo".
- **Fonts.** The design uses Gilroy and TT Norms Pro, both paid fonts that can't be redistributed. The app uses **Urbanist** (self-hosted, free) and puts Gilroy first in the font stack, so it is used where installed.
- **Steps 2–4 aren't designed.** The Figma only shows step 1 open. The plan, sensors and microSD card reuse the same product card, so the pre-populated review items can also be changed from the builder.
- **Color names in the review.** A variant line shows its color unless it's the only line for that product and the default color. This keeps the seeded view identical to the design while still telling "White ×1" and "Grey ×1" apart.
- **Card selected state** uses the product's total across all colors, which matches what "N selected" counts. A card stays highlighted after you switch it to a color with 0.
- **The minus button is disabled at the minimum** (0, or 1 for the required hub). The mock styles Cam v4's minus as disabled at qty 1, which looks like a design inconsistency.
- **Shipping is excluded from the compare-at total**, so the savings message doesn't count a fee nobody was charged. This also matches the design's $238.81.
- **Checkout** shows an inline confirmation instead of navigating anywhere.
- **No ESLint or Prettier config**, to keep the setup minimal.

## Not done

- **Backend (bonus):** the catalog is a local JSON file imported at build time. A small Express or Vite-middleware endpoint would be straightforward because all reads go through `src/data/catalog.js`, but I prioritized fidelity and behavior.
- **Image optimization:** product PNGs are the original Figma exports (up to ~550 KB); a production build would serve resized WebP/AVIF.
