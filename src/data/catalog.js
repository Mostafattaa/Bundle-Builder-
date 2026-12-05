import catalog from './catalog.json';
import { discountPercent } from '../lib/money';

export default catalog;

const DEFAULT_MAX_QUANTITY = 99;

export const productsById = new Map(catalog.products.map((product) => [product.id, product]));

export const stepIndexById = new Map(catalog.steps.map((step, index) => [step.id, index]));

export function productsForStep(stepId) {
  return catalog.products.filter((product) => product.stepId === stepId);
}

export function getStep(stepId) {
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
