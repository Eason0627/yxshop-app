import { createContext, useContext, useState, ReactNode, useEffect, useMemo } from 'react';
import { cartApi, getToken } from '../api';
import type { CartItemDto, CartItemVo, CartSummaryVo, ID } from '../types/backend';

export type CartItem = CartItemVo;

interface CartContextType {
  cartCount: number;
  cartItems: CartItem[];
  cartSummary: CartSummaryVo | null;
  loading: boolean;
  refreshCart: () => Promise<void>;
  addToCart: (item: CartItemDto) => Promise<void>;
  removeFromCart: (id: ID) => Promise<void>;
  updateQuantity: (id: ID, quantity: number) => Promise<void>;
  updateItemSpecs: (id: ID, specsText: string) => Promise<void>;
  toggleSelect: (id: ID) => Promise<void>;
  selectAll: (selected: boolean) => Promise<void>;
  clearCart: () => Promise<void>;
  clearInvalid: () => Promise<void>;
}

const emptySummary: CartSummaryVo = {
  shops: [],
  totalCount: 0,
  selectedCount: 0,
  selectedAmount: 0,
  discountAmount: 0,
  payAmount: 0,
  availableCoupons: [],
  promotionDiscounts: [],
};

const CartContext = createContext<CartContextType | undefined>(undefined);

function flattenItems(summary: CartSummaryVo | null) {
  return summary?.shops?.flatMap((shop) => shop.items || []) || [];
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartSummary, setCartSummary] = useState<CartSummaryVo | null>(null);
  const [loading, setLoading] = useState(false);

  const cartItems = useMemo(() => flattenItems(cartSummary), [cartSummary]);
  const cartCount = cartSummary?.totalCount || 0;

  const refreshCart = async () => {
    if (!getToken()) {
      setCartSummary(emptySummary);
      return;
    }
    setLoading(true);
    try {
      setCartSummary(await cartApi.list());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshCart();
  }, []);

  const addToCart = async (item: CartItemDto) => {
    setCartSummary(await cartApi.add({
      productId: item.productId,
      specsText: item.specsText,
      quantity: item.quantity || 1,
      selected: item.selected ?? 1,
    }));
  };

  const removeFromCart = async (id: ID) => {
    setCartSummary(await cartApi.delete([id]));
  };

  const updateQuantity = async (id: ID, quantity: number) => {
    setCartSummary(await cartApi.update(id, { quantity }));
  };

  const updateItemSpecs = async (id: ID, specsText: string) => {
    setCartSummary(await cartApi.update(id, { specsText }));
  };

  const toggleSelect = async (id: ID) => {
    const item = cartItems.find((cartItem) => String(cartItem.id) === String(id));
    if (!item) return;
    setCartSummary(await cartApi.update(id, { selected: item.selected === 1 ? 0 : 1 }));
  };

  const selectAll = async (selected: boolean) => {
    const ids = cartItems.filter((item) => item.invalid !== 1).map((item) => item.id);
    if (ids.length === 0) return;
    setCartSummary(await cartApi.selection({ cartItemIds: ids, selected: selected ? 1 : 0 }));
  };

  const clearCart = async () => {
    const ids = cartItems.map((item) => item.id);
    if (ids.length === 0) return;
    setCartSummary(await cartApi.delete(ids));
  };

  const clearInvalid = async () => {
    setCartSummary(await cartApi.clearInvalid());
  };

  return (
    <CartContext.Provider
      value={{
        cartCount,
        cartItems,
        cartSummary,
        loading,
        refreshCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        updateItemSpecs,
        toggleSelect,
        selectAll,
        clearCart,
        clearInvalid,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
