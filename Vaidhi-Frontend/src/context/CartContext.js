"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { cartService } from "@/services/cartService";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cartCount, setCartCount] = useState(0);

  const refreshCart = useCallback(async () => {
    try {
      const data = await cartService.get();
      setCartCount(data.itemCount || 0);
    } catch {
      setCartCount(0);
    }
  }, []);

  useEffect(() => {
    if (user) void refreshCart();
    else setCartCount(0);
  }, [user, refreshCart]);

  const value = useMemo(
    () => ({ cartCount, refreshCart }),
    [cartCount, refreshCart],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
