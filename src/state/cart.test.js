import {
  cartReducer,
  createInitialState,
  getQuantity,
  getReviewGroups,
  getSelectedCount,
  getSelectedLines,
  getTotals,
} from './cart';

const setQuantity = (state, productId, variantId, quantity) =>
  cartReducer(state, { type: 'setQuantity', productId, variantId, quantity });
const selectVariant = (state, productId, variantId) =>
  cartReducer(state, { type: 'selectVariant', productId, variantId });

describe('seeded state', () => {
  const state = createInitialState();

  it('matches the totals in the design', () => {
    expect(getTotals(state)).toMatchObject({ total: 18789, compareAtTotal: 23881, savings: 5092 });
  });

  it('opens step 1 and counts distinct products per step', () => {
    expect(state.openStepId).toBe('cameras');
    expect(getSelectedCount(state, 'cameras')).toBe(2);
    expect(getSelectedCount(state, 'plan')).toBe(1);
    expect(getSelectedCount(state, 'sensors')).toBe(2);
    expect(getSelectedCount(state, 'protection')).toBe(1);
  });

  it('groups review lines in the order Cameras, Sensors, Accessories, Plan', () => {
    expect(getReviewGroups(state).map((group) => group.category.id)).toEqual([
      'cameras',
      'sensors',
      'accessories',
      'plan',
    ]);
  });
});

describe('variants', () => {
  it('tracks a quantity per variant and binds the card to the active one', () => {
    let state = createInitialState();
    state = setQuantity(state, 'wyze-cam-v4', 'white', 2);
    state = selectVariant(state, 'wyze-cam-v4', 'grey');

    expect(state.activeVariants['wyze-cam-v4']).toBe('grey');
    expect(getQuantity(state, 'wyze-cam-v4', 'grey')).toBe(0);
    expect(getQuantity(state, 'wyze-cam-v4', 'white')).toBe(2);

    state = setQuantity(state, 'wyze-cam-v4', 'grey', 1);
    const camLines = getSelectedLines(state).filter((line) => line.product.id === 'wyze-cam-v4');
    expect(camLines.map((line) => [line.variant.id, line.quantity])).toEqual([
      ['white', 2],
      ['grey', 1],
    ]);
  });

  it('counts a product once in "N selected" however many variants it has', () => {
    let state = createInitialState();
    state = setQuantity(state, 'wyze-cam-v4', 'grey', 3);
    state = setQuantity(state, 'wyze-cam-v4', 'black', 1);
    expect(getSelectedCount(state, 'cameras')).toBe(2);
  });

  it('ignores unknown variants', () => {
    const state = createInitialState();
    expect(selectVariant(state, 'wyze-cam-v4', 'red')).toBe(state);
    expect(setQuantity(state, 'wyze-cam-v4', 'red', 4)).toBe(state);
  });
});

describe('quantity limits', () => {
  it('removes a line when it reaches zero', () => {
    const state = setQuantity(createInitialState(), 'wyze-microsd-256', null, 0);
    expect(state.quantities['wyze-microsd-256']).toBeUndefined();
    expect(getReviewGroups(state).map((group) => group.category.id)).not.toContain('accessories');
  });

  it('keeps the required hub at exactly one', () => {
    let state = createInitialState();
    state = setQuantity(state, 'wyze-sense-hub', null, 0);
    expect(getQuantity(state, 'wyze-sense-hub')).toBe(1);
    state = setQuantity(state, 'wyze-sense-hub', null, 5);
    expect(getQuantity(state, 'wyze-sense-hub')).toBe(1);
  });

  it('caps the plan at one', () => {
    const state = setQuantity(createInitialState(), 'cam-unlimited', null, 3);
    expect(getQuantity(state, 'cam-unlimited')).toBe(1);
  });

  it('recalculates the total as quantities change', () => {
    const state = setQuantity(createInitialState(), 'wyze-duo-cam-doorbell', null, 2);
    expect(getTotals(state).total).toBe(18789 + 2 * 6998);
  });
});

describe('accordion', () => {
  it('toggles the open step and allows all steps to be closed', () => {
    let state = createInitialState();
    state = cartReducer(state, { type: 'toggleStep', stepId: 'plan' });
    expect(state.openStepId).toBe('plan');
    state = cartReducer(state, { type: 'toggleStep', stepId: 'plan' });
    expect(state.openStepId).toBeNull();
  });
});
