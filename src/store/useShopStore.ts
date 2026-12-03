import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, Product } from "../types/product";

export type ThemeMode = "light" | "dark";

interface ShopState {
  theme: ThemeMode;
  cart: CartItem[];
  favoriteIds: number[];
  toggleTheme: () => void;
  addToCart: (product: Product) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  toggleFavorite: (productId: number) => void;
}

export const useShopStore = create<ShopState>()(
  persist(
    (set) => ({
      theme: "light",
      cart: [],
      favoriteIds: [],

      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === "light" ? "dark" : "light",
        })),

      addToCart: (product) =>
        set((state) => {
          const existing = state.cart.find(
            (item) => item.product.id === product.id
          );
          if (existing) {
            return {
              cart: state.cart.map((item) =>
                item.product.id === product.id
                  ? { ...item, quantity: item.quantity + 1 }
                  : item
              ),
            };
          }
          return {
            cart: [...state.cart, { product, quantity: 1 }],
          };
        }),

      updateQuantity: (productId, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              cart: state.cart.filter((item) => item.product.id !== productId),
            };
          }
          return {
            cart: state.cart.map((item) =>
              item.product.id === productId ? { ...item, quantity } : item
            ),
          };
        }),

      removeFromCart: (productId) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.product.id !== productId),
        })),

      clearCart: () => set({ cart: [] }),

      toggleFavorite: (productId) =>
        set((state) => ({
          favoriteIds: state.favoriteIds.includes(productId)
            ? state.favoriteIds.filter((id) => id !== productId)
            : [...state.favoriteIds, productId],
        })),
    }),
    {
      name: "mini-shop-storage",
    }
  )
);
