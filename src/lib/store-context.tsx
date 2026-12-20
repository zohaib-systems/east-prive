"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type CartItem = {
  productId: string;
  quantity: number;
};

type CartSnapshot = {
  cart: CartItem[];
  ready: boolean;
};

type StoreContextValue = CartSnapshot & {
  addToCart: (productId: string, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
};

const CART_STORAGE_KEY = "east-prive-cart";
const EMPTY_CART: CartItem[] = [];
const SERVER_SNAPSHOT: CartSnapshot = { cart: EMPTY_CART, ready: false };
const listeners = new Set<() => void>();
let snapshot = SERVER_SNAPSHOT;
const StoreContext = createContext<StoreContextValue | null>(null);

function readCart(): CartItem[] {
  const saved = window.localStorage.getItem(CART_STORAGE_KEY);
  if (!saved) return [];

  try {
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new Error("Cart data is not an array.");
    return parsed.filter(
      (item): item is CartItem =>
        typeof item?.productId === "string" &&
        Number.isInteger(item?.quantity) &&
        item.quantity > 0,
    );
  } catch (error) {
    console.error("Could not restore the saved cart.", error);
    window.localStorage.removeItem(CART_STORAGE_KEY);
    return [];
  }
}

function getSnapshot(): CartSnapshot {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  if (!snapshot.ready) snapshot = { cart: readCart(), ready: true };
  return snapshot;
}

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === CART_STORAGE_KEY) {
      snapshot = { cart: readCart(), ready: true };
      notifyListeners();
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function commitCart(cart: CartItem[]) {
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  snapshot = { cart, ready: true };
  notifyListeners();
}

function updateCart(updater: (cart: CartItem[]) => CartItem[]) {
  commitCart(updater(getSnapshot().cart));
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, () => SERVER_SNAPSHOT);

  const addToCart = useCallback((productId: string, quantity = 1) => {
    updateCart((cart) => {
      const existing = cart.find((item) => item.productId === productId);
      if (existing) {
        return cart.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      }
      return [...cart, { productId, quantity }];
    });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    updateCart((cart) =>
      quantity < 1
        ? cart.filter((item) => item.productId !== productId)
        : cart.map((item) =>
            item.productId === productId ? { ...item, quantity } : item,
          ),
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    updateCart((cart) => cart.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => commitCart([]), []);

  const value = useMemo(
    () => ({ ...state, addToCart, updateQuantity, removeFromCart, clearCart }),
    [state, addToCart, updateQuantity, removeFromCart, clearCart],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used within StoreProvider.");
  return context;
}
