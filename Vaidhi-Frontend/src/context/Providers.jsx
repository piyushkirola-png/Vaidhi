"use client";

import { createContext, useContext, useMemo } from "react";
import { Toaster } from "sonner";
import { AuthProvider, useAuth, useRequireAuth } from "./AuthContext";
import { CartProvider, useCart } from "./CartContext";
import { WishlistProvider, useWishlist } from "./WishlistContext";

const AppContext = createContext(null);

function AppBridge({ children }) {
  const auth = useAuth();
  const cart = useCart();
  const wishlist = useWishlist();
  const value = useMemo(
    () => ({ ...auth, ...cart, ...wishlist }),
    [auth, cart, wishlist],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function Providers({ children }) {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <AppBridge>{children}</AppBridge>
          <Toaster position="bottom-right" richColors closeButton />
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within Providers");
  return context;
}

export { useAuth, useRequireAuth, useCart, useWishlist };
