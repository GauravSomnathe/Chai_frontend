import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product, quantity = 1) => {
        const items = get().items;
        const existing = items.find((i) => i._id === product._id);
        if (existing) {
          set({
            items: items.map((i) =>
              i._id === product._id
                ? { ...i, quantity: Math.min(i.quantity + quantity, product.stock || 99) }
                : i
            ),
          });
        } else {
          set({ items: [...items, { ...product, quantity }] });
        }
      },
      updateQuantity: (id, quantity) => {
        if (!Number.isFinite(quantity) || quantity <= 0) {
          set({ items: get().items.filter((i) => i._id !== id) });
        } else {
          set({
            items: get().items.map((item) =>
              item._id === id
                ? { ...item, quantity: Math.min(Math.floor(quantity), item.stock || 99) }
                : item
            ),
          });
        }
      },
      removeItem: (id) => set({ items: get().items.filter((i) => i._id !== id) }),
      clearCart: () => set({ items: [] }),
      getTotalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
      getSubtotal: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    { name: 'chai-cart-storage' }
  )
);
