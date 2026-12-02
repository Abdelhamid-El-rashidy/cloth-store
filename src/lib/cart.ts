"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  size?: string | null;
  color?: string | null;
  quantity: number;
  stock: number;
};

type CartState = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  clear: () => void;
};

export function cartItemKey(item: {
  productId: string;
  size?: string | null;
  color?: string | null;
}): string {
  return `${item.productId}::${item.size ?? ""}::${item.color ?? ""}`;
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item, quantity = 1) =>
        set((state) => {
          const key = cartItemKey(item);
          const existing = state.items.find((i) => cartItemKey(i) === key);
          if (existing) {
            const nextQty = Math.min(existing.quantity + quantity, item.stock);
            return {
              items: state.items.map((i) =>
                cartItemKey(i) === key ? { ...i, quantity: nextQty } : i
              )
            };
          }
          return {
            items: [
              ...state.items,
              { ...item, quantity: Math.min(Math.max(quantity, 1), item.stock) }
            ]
          };
        }),
      removeItem: (key) =>
        set((state) => ({
          items: state.items.filter((i) => cartItemKey(i) !== key)
        })),
      setQuantity: (key, quantity) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              cartItemKey(i) === key
                ? { ...i, quantity: Math.min(Math.max(quantity, 0), i.stock) }
                : i
            )
            .filter((i) => i.quantity > 0)
        })),
      clear: () => set({ items: [] })
    }),
    { name: "veclous-cart", skipHydration: true }
  )
);
