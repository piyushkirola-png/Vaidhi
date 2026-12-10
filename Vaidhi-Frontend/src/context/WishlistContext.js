"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { wishlistService } from "@/services/cartService";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [wishlistIds, setWishlistIds] = useState([]);

  const refreshWishlist = useCallback(async () => {
    try {
      const data = await wishlistService.get();
      setWishlistIds(data.productIds || []);
    } catch {
      setWishlistIds([]);
    }
  }, []);

  useEffect(() => {
    if (user) void refreshWishlist();
    else setWishlistIds([]);
  }, [user, refreshWishlist]);

  const value = useMemo(
    () => ({ wishlistIds, refreshWishlist }),
    [wishlistIds, refreshWishlist],
  );
  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context)
    throw new Error("useWishlist must be used within WishlistProvider");
  return context;
}
