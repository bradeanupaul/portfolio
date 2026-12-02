"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

/**
 * Soft aurora field — luminous orbs + slow light sweep.
 * No stripe ribbons, no particle dots.
 */
export function HeroArt() {
  const reduceMotion = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (reduceMotion) return;
    // Desktop pointer only — looping blurred orbs on mobile make the page feel like it shakes.
    const fine = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 1024px)",
    );
    const sync = () => setLive(fine.matches);
    sync();
    fine.addEventListener("change", sync);
    if (!fine.matches) return () => fine.removeEventListener("change", sync);

    const onMove = (event: MouseEvent) => {
      const x = (event.clientX / window.innerWidth - 0.5) * 18;
      const y = (event.clientY / window.innerHeight - 0.5) * 10;
      setOffset({ x, y });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      fine.removeEventListener("change", sync);
      window.removeEventListener("mousemove", onMove);
    };
  }, [reduceMotion]);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden
    >
      {/* Deep vignette wash */}
      <div className="absolute inset-0 bg-[radial-gradient(1200px_700px_at_72%_18%,rgba(37,140,255,0.07),transparent_58%),radial-gradient(900px_560px_at_12%_70%,rgba(15,79,154,0.05),transparent_55%)]" />

      <div
        className="absolute inset-0"
        style={
          live
            ? { transform: `translate3d(${offset.x * 0.35}px, ${offset.y * 0.35}px, 0)` }
            : undefined
        }
      >
        {/* Primary aurora orb */}
        <motion.div
          className="absolute right-[-8%] top-[-12%] h-[min(72vw,620px)] w-[min(72vw,620px)] rounded-full"
          style={{
            background:
              "radial-gradient(circle at 40% 40%, rgba(126,200,255,0.22), rgba(37,140,255,0.1) 42%, transparent 68%)",
            filter: "blur(8px)",
          }}
          animate={
            live
              ? {
                  x: [0, -28, 12, 0],
                  y: [0, 22, -14, 0],
                  scale: [1, 1.06, 0.97, 1],
                }
              : undefined
          }
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Secondary cool orb */}
        <motion.div
          className="absolute bottom-[-18%] left-[8%] h-[min(58vw,480px)] w-[min(58vw,480px)] rounded-full"
          style={{
            background:
              "radial-gradient(circle at 55% 45%, rgba(85,182,255,0.16), rgba(11,63,138,0.08) 48%, transparent 70%)",
            filter: "blur(10px)",
          }}
          animate={
            live
              ? {
                  x: [0, 24, -16, 0],
                  y: [0, -18, 10, 0],
                  scale: [1, 0.94, 1.05, 1],
                }
              : undefined
          }
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Accent highlight */}
        <motion.div
          className="absolute right-[18%] top-[38%] h-[min(36vw,280px)] w-[min(36vw,280px)] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(234,244,255,0.14), rgba(37,140,255,0.06) 45%, transparent 70%)",
            filter: "blur(6px)",
          }}
          animate={
            live
              ? { opacity: [0.45, 0.85, 0.5], scale: [0.92, 1.08, 0.95] }
              : undefined
          }
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Slow rotating light sweep */}
        <motion.div
          className="absolute left-[20%] top-[-20%] h-[140%] w-[140%] opacity-[0.35]"
          style={{
            background:
              "conic-gradient(from 180deg at 55% 45%, transparent 0deg, rgba(37,140,255,0.12) 50deg, transparent 110deg, rgba(126,200,255,0.08) 200deg, transparent 280deg)",
            filter: "blur(20px)",
          }}
          animate={live ? { rotate: [0, 360] } : undefined}
          transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
        />

        {/* Soft bloom pulse — no hard ring strokes */}
        <motion.div
          className="absolute right-[14%] top-[24%] h-[min(42vw,340px)] w-[min(42vw,340px)] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(126,200,255,0.1) 0%, transparent 68%)",
          }}
          animate={
            live
              ? { scale: [1, 1.12, 1], opacity: [0.35, 0.7, 0.4] }
              : undefined
          }
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    </div>
  );
}
