import { cartReducer, createInitialState } from './cart';
import { loadSystem, saveSystem, STORAGE_KEY } from './persistence';

describe('persistence', () => {
  it('returns null when nothing is saved', () => {
    expect(loadSystem()).toBeNull();
  });

  it('restores exactly what was saved', () => {
    let state = createInitialState();
    state = cartReducer(state, { type: 'setQuantity', productId: 'wyze-cam-v4', variantId: 'black', quantity: 3 });
    state = cartReducer(state, { type: 'selectVariant', productId: 'wyze-cam-v4', variantId: 'black' });
    state = cartReducer(state, { type: 'openStep', stepId: 'sensors' });

    expect(saveSystem(state)).toBe(true);
    expect(loadSystem()).toEqual(state);
  });

  it('ignores saves from another schema version', () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 999, quantities: {} }));
    expect(loadSystem()).toBeNull();
  });

  it.each([null, [], 'text'])('ignores a save whose quantities are %j instead of crashing', (quantities) => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, quantities }));
    expect(loadSystem()).toBeNull();
  });

  it('ignores corrupt JSON', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not json');
    expect(loadSystem()).toBeNull();
  });

  it('drops lines the catalog no longer has and re-applies limits', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        quantities: { 'discontinued-cam': 4, 'wyze-cam-v4:white': 2, 'cam-unlimited': 7, 'wyze-cam-v4:grey': -1 },
        activeVariants: { 'wyze-cam-v4': 'purple', 'discontinued-cam': 'red' },
        openStepId: 'nope',
      }),
    );

    const restored = loadSystem();
    expect(restored.quantities).toEqual({ 'wyze-cam-v4:white': 2, 'cam-unlimited': 1, 'wyze-sense-hub': 1 });
    expect(restored.activeVariants['wyze-cam-v4']).toBe('white');
    expect(restored.activeVariants).not.toHaveProperty('discontinued-cam');
    expect(restored.openStepId).toBeNull();
  });
});
