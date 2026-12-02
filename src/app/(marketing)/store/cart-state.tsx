"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { CartView } from "@/lib/store/types";

type State = { cart: CartView | null; pending: boolean; failed: boolean; reload: () => void };
const CartContext = createContext<State | null>(null);

export function useStoreCart() {
  const state = useContext(CartContext);
  if (!state) throw new Error("Falta el estado de la tienda.");
  return state;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({ cart: null as CartView | null, pending: true, failed: false });
  const reload = useCallback(() => setRevision(value => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/store/cart/data", { signal: controller.signal, cache: "no-store" })
      .then(async response => {
        if (!response.ok) throw new Error();
        const cart: CartView | null = await response.json();
        if (!controller.signal.aborted) setState({ cart, pending: false, failed: false });
      })
      .catch(() => {
        if (!controller.signal.aborted) setState(old => ({ ...old, pending: false, failed: true }));
      });
    return () => controller.abort();
  }, [revision]);

  return (
    <CartContext.Provider value={{ ...state, reload }}>
      {children}
    </CartContext.Provider>
  );
}
