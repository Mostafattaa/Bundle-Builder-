import { createContext, useContext, useMemo, useReducer } from 'react';
import { cartReducer, createInitialState } from './cart';
import { loadSystem } from './persistence';

const CartContext = createContext(null);

function initState() {
  // A saved system wins over the seeded design state.
  return loadSystem() ?? createInitialState();
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, initState);

  const actions = useMemo(
    () => ({
      setQuantity: (productId, variantId, quantity) => dispatch({ type: 'setQuantity', productId, variantId, quantity }),
      selectVariant: (productId, variantId) => dispatch({ type: 'selectVariant', productId, variantId }),
      toggleStep: (stepId) => dispatch({ type: 'toggleStep', stepId }),
      openStep: (stepId) => dispatch({ type: 'openStep', stepId }),
    }),
    [],
  );

  const value = useMemo(() => ({ state, ...actions }), [state, actions]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside <CartProvider>');
  return context;
}
