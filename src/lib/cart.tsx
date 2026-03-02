"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  product_id: string;
  title: string;
  price: number;
  image_url?: string;
};

export type AddItemResult = "added" | "exists" | "inactive";

type CartContextValue = {
  items: CartItem[];
  addItem: (item: CartItem, isActive?: boolean) => AddItemResult;
  removeItem: (productId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") return [];
    const saved = window.localStorage.getItem("arsalas-cart");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("arsalas-cart", JSON.stringify(items));
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      addItem: (item: CartItem, isActive = true) => {
        if (!isActive) return "inactive";
        const exists = items.some((x) => x.product_id === item.product_id);
        if (exists) return "exists";
        setItems((prev) => [...prev, item]);
        return "added";
      },
      removeItem: (productId: string) => setItems((prev) => prev.filter((x) => x.product_id !== productId)),
      clearCart: () => setItems([]),
    }),
    [items],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CartProvider");
  return value;
}
