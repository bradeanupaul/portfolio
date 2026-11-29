"use client";

import { useEffect, useState } from "react";
import { useCartStore } from "@/store/cart-store";
import { useProfileStore } from "@/store/profile-store";
import { useWishlistStore } from "@/store/wishlist-store";

export function useStoresReady() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const update = () => {
      if (
        !cancelled &&
        useCartStore.persist.hasHydrated() &&
        useWishlistStore.persist.hasHydrated() &&
        useProfileStore.persist.hasHydrated()
      ) {
        setReady(true);
      }
    };
    const stops = [
      useCartStore.persist.onFinishHydration(update),
      useWishlistStore.persist.onFinishHydration(update),
      useProfileStore.persist.onFinishHydration(update),
    ];
    // Rehydrate here too — skipHydration stores can miss StoreHydrator timing in headless.
    void Promise.all([
      useCartStore.persist.rehydrate(),
      useWishlistStore.persist.rehydrate(),
      useProfileStore.persist.rehydrate(),
    ]).then(update);
    update();
    return () => {
      cancelled = true;
      stops.forEach((stop) => stop());
    };
  }, []);

  return ready;
}
