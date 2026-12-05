import { allLines, quantityLimits } from '../data/catalog';
import { withDefaults } from './cart';

// Bump VERSION if the stored shape changes; older saves are then ignored
// instead of crashing the app or restoring something half-valid.
export const STORAGE_KEY = 'bundle-builder:saved-system';
const VERSION = 1;

// typeof null and typeof [] are both 'object', so check explicitly.
function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function saveSystem(state) {
  const payload = {
    version: VERSION,
    quantities: state.quantities,
    activeVariants: state.activeVariants,
    openStepId: state.openStepId,
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    // Private mode, storage disabled or quota exceeded.
    return false;
  }
}

/**
 * Returns the saved state, or null if nothing usable is stored.
 * The catalog may have changed since the save, so unknown lines are dropped
 * and quantities are re-validated rather than trusted.
 */
export function loadSystem() {
  let payload;
  try {
    payload = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
  if (!isPlainObject(payload) || payload.version !== VERSION || !isPlainObject(payload.quantities)) return null;

  const quantities = {};
  for (const { key, product } of allLines()) {
    const value = payload.quantities[key];
    if (Number.isInteger(value) && value > 0) {
      quantities[key] = Math.min(value, quantityLimits(product).max);
    }
  }

  return withDefaults({
    quantities,
    activeVariants: isPlainObject(payload.activeVariants) ? payload.activeVariants : {},
    openStepId: payload.openStepId ?? null,
  });
}
