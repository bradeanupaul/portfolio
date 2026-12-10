"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RouteScrollReset } from "@/components/motion/RouteScrollReset";

export { useLenis };

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onStoreChange) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/** Lenis + syncTouch routinely breaks phone scrolling; keep native there. */
function usePreferNativeScroll() {
  return useSyncExternalStore(
    (onStoreChange) => {
      const coarse = window.matchMedia("(pointer: coarse)");
      const narrow = window.matchMedia("(max-width: 1023px)");
      coarse.addEventListener("change", onStoreChange);
      narrow.addEventListener("change", onStoreChange);
      return () => {
        coarse.removeEventListener("change", onStoreChange);
        narrow.removeEventListener("change", onStoreChange);
      };
    },
    () =>
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(max-width: 1023px)").matches,
    () => true,
  );
}

function LenisScrollTriggerBridge() {
  const lenis = useLenis();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const w = window as Window & {
      __lenis?: typeof lenis;
      ScrollTrigger?: typeof ScrollTrigger;
    };
    w.ScrollTrigger = ScrollTrigger;

    if (!lenis) {
      const onWinScroll = () => ScrollTrigger.update();
      window.addEventListener("scroll", onWinScroll, { passive: true });
      ScrollTrigger.refresh();
      return () => window.removeEventListener("scroll", onWinScroll);
    }

    w.__lenis = lenis;

    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();

    return () => {
      lenis.off("scroll", onScroll);
      gsap.ticker.remove(tick);
      if (w.__lenis === lenis) delete w.__lenis;
    };
  }, [lenis]);

  return null;
}

function NativeScrollBridge({ children }: { children: ReactNode }) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const onWinScroll = () => ScrollTrigger.update();
    window.addEventListener("scroll", onWinScroll, { passive: true });
    ScrollTrigger.refresh();
    return () => window.removeEventListener("scroll", onWinScroll);
  }, []);

  return (
    <>
      <RouteScrollReset />
      {children}
    </>
  );
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const native = usePreferNativeScroll();

  if (reduced || native) {
    return <NativeScrollBridge>{children}</NativeScrollBridge>;
  }

  return (
    <ReactLenis
      root
      options={{
        autoRaf: false,
        lerp: 0.12,
        wheelMultiplier: 0.95,
        touchMultiplier: 1,
        syncTouch: false,
        anchors: false,
        prevent: (node) => {
          if (!(node instanceof HTMLElement)) return false;
          return Boolean(node.closest("[data-lenis-prevent]"));
        },
      }}
    >
      <LenisScrollTriggerBridge />
      <RouteScrollReset />
      {children}
    </ReactLenis>
  );
}
