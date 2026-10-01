import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem } from "@/lib/types";

const CART_KEY = "lensh_cart";
let stagedBuyNow: CartItem | null = null;

export function takeBuyNow() {
  return stagedBuyNow;
}

export function lineId(item: { id: string; size?: string }) {
  return `${item.id}::${item.size || ""}`;
}

type CartState = {
  items: CartItem[];
  count: number;
  buyNowItem: CartItem | null;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  setQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clear: () => void;
  startBuyNow: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  clearBuyNow: () => void;
};

const CartContext = createContext<CartState | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [buyNowItem, setBuyNowItem] = useState<CartItem | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CART_KEY)
      .then((saved) => {
        const parsed = saved ? JSON.parse(saved) : [];
        if (Array.isArray(parsed)) setItems(parsed);
      })
      .catch(() => setItems([]))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(CART_KEY, JSON.stringify(items)).catch(() => undefined);
  }, [items, ready]);

  const value = useMemo<CartState>(() => ({
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    buyNowItem,
    addItem(item, quantity = 1) {
      const size = item.size || "";
      setItems((current) => {
        const existing = current.find((entry) => lineId(entry) === lineId({ ...item, size }));
        if (!existing) return [...current, { ...item, size, quantity: Math.min(quantity, item.stock || quantity) }];
        return current.map((entry) => lineId(entry) === lineId({ ...item, size })
          ? { ...entry, quantity: Math.min(entry.stock || entry.quantity + quantity, entry.quantity + quantity) }
          : entry);
      });
    },
    setQuantity(id, quantity) {
      setItems((current) => current.flatMap((entry) => {
        if (lineId(entry) !== id) return [entry];
        if (quantity <= 0) return [];
        return [{ ...entry, quantity }];
      }));
    },
    removeItem(id) {
      setItems((current) => current.filter((entry) => lineId(entry) !== id));
    },
    clear() {
      setItems([]);
    },
    startBuyNow(item, quantity = 1) {
      const next = { ...item, size: item.size || "", quantity: Math.max(1, Math.min(quantity, item.stock || quantity)) };
      stagedBuyNow = next;
      setBuyNowItem(next);
    },
    clearBuyNow() {
      stagedBuyNow = null;
      setBuyNowItem(null);
    },
  }), [buyNowItem, items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("Cart is unavailable");
  return value;
}
