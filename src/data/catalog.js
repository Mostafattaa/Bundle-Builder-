import { discountPercent } from '../lib/money';

const DEFAULT_MAX_QUANTITY = 99;

/*
 * The catalog comes from the API (GET /api/catalog). main.jsx loads it once,
 * before the app renders, so every function below can read it synchronously.
 * `export let` bindings are live: importers always see the value set here.
 */
let catalog = null;
export let productsById = new Map();
export let stepIndexById = new Map();
export { catalog as default };

function setCatalog(data) {
  catalog = data;
  productsById = new Map(data.products.map((product) => [product.id, product]));
  stepIndexById = new Map(data.steps.map((step, index) => [step.id, index]));
}

/** Fetches the catalog from the API and installs it. Rejects on any failure. */
export async function loadCatalog({ signal } = {}) {
  const response = await fetch('/api/catalog', { signal });
  if (!response.ok) throw new Error(`Catalog request failed (${response.status})`);
  const data = await response.json();
  if (!Array.isArray(data?.steps) || !Array.isArray(data?.products)) {
    throw new Error('Catalog response is missing steps or products');
  }
  setCatalog(data);
}

export function productsForStep(stepId) {
  return catalog.products.filter((product) => product.stepId === stepId);
}

function getStep(stepId) {
  return catalog.steps[stepIndexById.get(stepId)];
}

/** The review-panel category a product belongs to, via its step. */
export function categoryOf(product) {
  return getStep(product.stepId).category;
}

export function hasVariants(product) {
  return Array.isArray(product.variants) && product.variants.length > 0;
}

export function quantityLimits(product) {
  return {
    min: product.minQuantity ?? 0,
    max: product.maxQuantity ?? DEFAULT_MAX_QUANTITY,
  };
}

/**
 * One quantity per product + variant. Products without variants use the bare id.
 * e.g. "wyze-cam-v4:white", "wyze-duo-cam-doorbell"
 */
export function lineKey(productId, variantId) {
  return variantId ? `${productId}:${variantId}` : productId;
}

/** Every purchasable line in catalog order: one per variant, or one per product. */
export function allLines() {
  return catalog.products.flatMap((product) =>
    hasVariants(product)
      ? product.variants.map((variant) => ({ product, variant, key: lineKey(product.id, variant.id) }))
      : [{ product, variant: null, key: lineKey(product.id, null) }],
  );
}

/** Badge text: an explicit `badge` in the data wins, otherwise derived from the discount. */
export function badgeText(product) {
  if (product.badge) return product.badge;
  const percent = discountPercent(product.compareAtPrice, product.price);
  return percent > 0 ? `Save ${percent}%` : null;
}
