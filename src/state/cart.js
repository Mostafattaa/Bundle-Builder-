import catalog, {
  allLines,
  categoryOf,
  hasVariants,
  lineKey,
  productsById,
  productsForStep,
  quantityLimits,
  stepIndexById,
} from '../data/catalog';

/*
 * State shape
 * {
 *   quantities:     { [lineKey]: number }    only lines above zero are stored
 *   activeVariants: { [productId]: variantId } which chip each card is showing
 *   openStepId:     string | null            the expanded accordion step
 * }
 *
 * The card stepper and the review-panel stepper both read and write
 * `quantities[lineKey]`, which is why they can never drift apart.
 */

function clampQuantity(product, quantity) {
  const { min, max } = quantityLimits(product);
  const whole = Number.isFinite(quantity) ? Math.trunc(quantity) : min;
  return Math.min(max, Math.max(min, whole));
}

function isValidVariant(product, variantId) {
  return hasVariants(product) && product.variants.some((variant) => variant.id === variantId);
}

export function createInitialState() {
  const quantities = {};
  const activeVariants = {};

  for (const { productId, variantId = null, quantity } of catalog.initialState.lines) {
    const product = productsById.get(productId);
    if (!product) continue;
    const variant = isValidVariant(product, variantId) ? variantId : null;
    if (hasVariants(product) && !variant) continue; // a variant product needs a real color
    quantities[lineKey(productId, variant)] = clampQuantity(product, quantity);
    if (variant && !activeVariants[productId]) activeVariants[productId] = variant;
  }

  return withDefaults({ quantities, activeVariants, openStepId: catalog.initialState.openStepId });
}

/**
 * Fills the gaps any state can have: every variant product gets an active chip,
 * and required products (minQuantity > 0) are always present.
 */
export function withDefaults(state) {
  const activeVariants = {};
  const quantities = { ...state.quantities };

  for (const product of catalog.products) {
    if (hasVariants(product)) {
      const current = state.activeVariants?.[product.id];
      activeVariants[product.id] = isValidVariant(product, current) ? current : product.variants[0].id;
    }
    const { min } = quantityLimits(product);
    if (min > 0 && !hasVariants(product)) {
      const key = lineKey(product.id, null);
      quantities[key] = Math.max(min, quantities[key] ?? 0);
    }
  }

  const openStepId = stepIndexById.has(state.openStepId) ? state.openStepId : null;
  return { quantities, activeVariants, openStepId };
}

export function cartReducer(state, action) {
  switch (action.type) {
    case 'setQuantity': {
      const product = productsById.get(action.productId);
      if (!product) return state;
      if (hasVariants(product) && !isValidVariant(product, action.variantId)) return state;

      const key = lineKey(product.id, hasVariants(product) ? action.variantId : null);
      const quantity = clampQuantity(product, action.quantity);
      if ((state.quantities[key] ?? 0) === quantity) return state;

      const quantities = { ...state.quantities };
      if (quantity > 0) quantities[key] = quantity;
      else delete quantities[key];
      return { ...state, quantities };
    }

    case 'selectVariant': {
      const product = productsById.get(action.productId);
      if (!product || !isValidVariant(product, action.variantId)) return state;
      if (state.activeVariants[product.id] === action.variantId) return state;
      return { ...state, activeVariants: { ...state.activeVariants, [product.id]: action.variantId } };
    }

    case 'toggleStep':
      return { ...state, openStepId: state.openStepId === action.stepId ? null : action.stepId };

    case 'openStep':
      return stepIndexById.has(action.stepId) ? { ...state, openStepId: action.stepId } : state;

    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Selectors: everything the UI shows is derived from the state above.
// ---------------------------------------------------------------------------

export function getQuantity(state, productId, variantId = null) {
  return state.quantities[lineKey(productId, variantId)] ?? 0;
}

/** Sum over all of a product's variants. Used for the card's selected state. */
export function getProductQuantity(state, product) {
  if (!hasVariants(product)) return getQuantity(state, product.id);
  return product.variants.reduce((sum, variant) => sum + getQuantity(state, product.id, variant.id), 0);
}

/** "N selected": distinct products in the step with any quantity, not units. */
export function getSelectedCount(state, stepId) {
  return productsForStep(stepId).filter((product) => getProductQuantity(state, product) > 0).length;
}

/** Every line with a quantity above zero, each variant on its own line. */
export function getSelectedLines(state) {
  return allLines()
    .map((line) => ({ ...line, quantity: state.quantities[line.key] ?? 0 }))
    .filter((line) => line.quantity > 0)
    .map((line) => ({
      ...line,
      total: line.product.price * line.quantity,
      compareAtTotal: (line.product.compareAtPrice ?? line.product.price) * line.quantity,
    }));
}

/** Lines grouped by review category, in the order the catalog lists categories. */
export function getReviewGroups(state) {
  const lines = getSelectedLines(state);
  return catalog.categories
    .map((category) => ({
      category,
      lines: lines.filter((line) => categoryOf(line.product) === category.id),
    }))
    .filter((group) => group.lines.length > 0);
}

export function getTotals(state) {
  const lines = getSelectedLines(state);
  const { shipping, financing } = catalog;

  // Shipping is free, so it is kept out of the compare-at total
  // rather than inflating the "savings" with a fee nobody was charged.
  const total = lines.reduce((sum, line) => sum + line.total, 0) + shipping.price;
  const compareAtTotal = lines.reduce((sum, line) => sum + line.compareAtTotal, 0) + shipping.price;

  return {
    total,
    compareAtTotal,
    savings: compareAtTotal - total,
    monthly: Math.ceil(total / financing.termMonths),
    itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
  };
}
