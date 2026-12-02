"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const OPEN_FRAMES = 72;
const FILES_FRAMES = 119;
const FPS = 24;
const FRAME_W = 1010;
const FRAME_H = 584;
/** Closed laptop — never show the open end-frame as a placeholder. */
const POSTER = "/videos/hero/open/f-001.webp";

type Phase = "loading" | "intro" | "scrub" | "done";

function frameSrc(kind: "open" | "files", index1: number) {
  return `/videos/hero/${kind}/f-${String(index1).padStart(3, "0")}.webp`;
}

function preloadFrames(kind: "open" | "files", count: number) {
  const images: HTMLImageElement[] = new Array(count);
  const jobs = Array.from({ length: count }, (_, i) => {
    return new Promise<void>((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => resolve();
      img.onerror = () => resolve();
      img.src = frameSrc(kind, i + 1);
      images[i] = img;
    });
  });
  return { images, ready: Promise.all(jobs) };
}

export function HeroLaptopSequence({
  pinRef,
  className,
}: {
  pinRef: RefObject<HTMLElement | null>;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const openFramesRef = useRef<HTMLImageElement[] | null>(null);
  const filesFramesRef = useRef<HTMLImageElement[] | null>(null);
  const phaseRef = useRef<Phase>("loading");
  const frameRef = useRef(0);
  const scrubTargetRef = useRef(0);
  const rafRef = useRef(0);
  const [phase, setPhase] = useState<Phase>("loading");
  const [ready, setReady] = useState(false);

  const drawFrame = useCallback((img: HTMLImageElement | undefined) => {
    const canvas = canvasRef.current;
    if (!canvas || !img || !img.complete || img.naturalWidth === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (canvas.width !== FRAME_W || canvas.height !== FRAME_H) {
      canvas.width = FRAME_W;
      canvas.height = FRAME_H;
    }
    ctx.clearRect(0, 0, FRAME_W, FRAME_H);
    ctx.drawImage(img, 0, 0, FRAME_W, FRAME_H);
  }, []);

  // Reserve canvas buffer immediately so first paint has stable size
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = FRAME_W;
    canvas.height = FRAME_H;
  }, []);

  // Preload open clip first. Files/scrub frames load only after intro (saves ~7MB on first paint).
  useEffect(() => {
    if (reduceMotion) {
      setPhase("done");
      setReady(true);
      return;
    }

    let cancelled = false;
    const open = preloadFrames("open", OPEN_FRAMES);
    openFramesRef.current = open.images;

    // First frame ASAP — same slot as final canvas, no layout jump
    const first = open.images[0];
    if (first.complete && first.naturalWidth > 0) {
      drawFrame(first);
    } else {
      first.addEventListener(
        "load",
        () => {
          if (!cancelled) drawFrame(first);
        },
        { once: true },
      );
    }

    void open.ready.then(() => {
      if (cancelled) return;
      frameRef.current = 0;
      scrubTargetRef.current = 0;
      drawFrame(open.images[0]);
      setReady(true);
      setPhase("intro");
      phaseRef.current = "intro";
    });

    return () => {
      cancelled = true;
    };
  }, [drawFrame, reduceMotion]);

  // Warm scrub frames after open intro finishes (or in idle time once intro starts)
  useEffect(() => {
    if (reduceMotion || !ready) return;
    if (filesFramesRef.current) return;

    let cancelled = false;
    const start = () => {
      if (cancelled || filesFramesRef.current) return;
      const files = preloadFrames("files", FILES_FRAMES);
      filesFramesRef.current = files.images;
    };

    if (phase === "scrub" || phase === "done") {
      start();
      return;
    }

    let idleId: number | undefined;
    let timeoutId: number | undefined;
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(start, { timeout: 2500 });
    } else {
      timeoutId = window.setTimeout(start, 1200);
    }

    return () => {
      cancelled = true;
      if (idleId !== undefined && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [phase, ready, reduceMotion]);

  // Intro playback
  useEffect(() => {
    if (!ready || reduceMotion || phase !== "intro") return;

    const frames = openFramesRef.current;
    if (!frames) return;

    let index = 0;
    let last = performance.now();
    const frameDuration = 1000 / FPS;

    const tick = (now: number) => {
      const elapsed = now - last;
      if (elapsed >= frameDuration) {
        const steps = Math.max(1, Math.floor(elapsed / frameDuration));
        last += steps * frameDuration;
        index = Math.min(index + steps, OPEN_FRAMES - 1);
        frameRef.current = index;
        drawFrame(frames[index]);

        if (index >= OPEN_FRAMES - 1) {
          frameRef.current = 0;
          scrubTargetRef.current = 0;
          phaseRef.current = "scrub";
          setPhase("scrub");
          // Prefer first scrub frame; fall back to last open frame while files warm up.
          drawFrame(filesFramesRef.current?.[0] ?? frames[OPEN_FRAMES - 1]);
          return;
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [drawFrame, phase, ready, reduceMotion]);

  // Block scroll during intro without toggling overflow (overflow:hidden hides the
  // scrollbar and shifts the whole page sideways — felt like the screen "jumping").
  useEffect(() => {
    if (reduceMotion || phase !== "intro") return;

    const block = (event: Event) => {
      event.preventDefault();
    };
    const blockKey = (event: KeyboardEvent) => {
      const keys = [
        " ",
        "ArrowUp",
        "ArrowDown",
        "PageUp",
        "PageDown",
        "Home",
        "End",
      ];
      if (keys.includes(event.key)) event.preventDefault();
    };

    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" as ScrollBehavior : "auto" });
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });
    window.addEventListener("keydown", blockKey, { passive: false });

    return () => {
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
      window.removeEventListener("keydown", blockKey);
    };
  }, [phase, reduceMotion]);

  // Scroll scrub
  useEffect(() => {
    if (reduceMotion || !ready) return;

    const onScroll = () => {
      if (phaseRef.current === "intro" || phaseRef.current === "loading") return;
      const pin = pinRef.current;
      if (!pin) return;
      const rect = pin.getBoundingClientRect();
      const range = pin.offsetHeight - window.innerHeight;
      if (range <= 1) return;
      const progress = Math.min(Math.max(-rect.top / range, 0), 1);
      scrubTargetRef.current = progress * (FILES_FRAMES - 1);

      if (progress >= 0.995) {
        if (phaseRef.current !== "done") {
          phaseRef.current = "done";
          setPhase("done");
        }
      } else if (phaseRef.current === "done") {
        phaseRef.current = "scrub";
        setPhase("scrub");
      }
    };

    let raf = 0;
    let lastDrawn = -1;
    const loop = () => {
      if (phaseRef.current === "scrub" || phaseRef.current === "done") {
        const current = frameRef.current;
        const target = scrubTargetRef.current;
        const next =
          Math.abs(target - current) < 0.4
            ? target
            : current + (target - current) * 0.32;
        const idx = Math.round(Math.min(Math.max(next, 0), FILES_FRAMES - 1));
        frameRef.current = next;
        if (idx !== lastDrawn) {
          lastDrawn = idx;
          drawFrame(filesFramesRef.current?.[idx]);
        }
      }
      raf = requestAnimationFrame(loop);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    raf = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [drawFrame, pinRef, ready, reduceMotion]);

  const showPoster = reduceMotion || !ready;

  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-[min(100%,920px)]",
        className,
      )}
      style={{ aspectRatio: `${FRAME_W} / ${FRAME_H}` }}
      aria-hidden
    >
      {/* Fixed aspect box — poster/canvas occupy the same slot (no layout jump) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={POSTER}
        alt=""
        width={FRAME_W}
        height={FRAME_H}
        className={cn(
          "absolute inset-0 h-full w-full object-contain",
          showPoster ? "opacity-100" : "opacity-0",
        )}
        draggable={false}
      />
      {!reduceMotion ? (
        <canvas
          ref={canvasRef}
          width={FRAME_W}
          height={FRAME_H}
          className={cn(
            "absolute inset-0 h-full w-full object-contain",
            ready ? "opacity-100" : "opacity-0",
          )}
        />
      ) : null}
    </div>
  );
}
