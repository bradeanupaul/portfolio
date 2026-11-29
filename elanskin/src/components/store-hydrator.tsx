"use client";

import { useEffect } from "react";
import { useCartStore } from "@/store/cart-store";
import { useProfileStore } from "@/store/profile-store";
import { useWishlistStore } from "@/store/wishlist-store";

export function StoreHydrator() {
  useEffect(() => {
    void (async () => {
      await Promise.all([
        useCartStore.persist.rehydrate(),
        useWishlistStore.persist.rehydrate(),
        useProfileStore.persist.rehydrate(),
      ]);
      if (typeof window !== "undefined") {
        (window as unknown as { __elanHydrated?: boolean }).__elanHydrated = true;
      }
    })();
  }, []);
  return null;
}
