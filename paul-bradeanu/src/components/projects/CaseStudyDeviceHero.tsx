"use client";

import {
  LaptopFrame,
  PhoneFrame,
  useDeviceActive,
} from "@/components/ui/DeviceFrames";
import { cn } from "@/lib/utils";

type Media = {
  src: string;
  alt: string;
  poster?: string;
};

export function CaseStudyDeviceHero({
  desktop,
  mobile,
  accent,
}: {
  desktop: Media;
  mobile?: Media | null;
  accent: string;
}) {
  const { ref, active } = useDeviceActive(0.28);

  return (
    <div ref={ref} className="relative overflow-visible">
      <div
        className="pointer-events-none absolute -inset-4 rounded-full opacity-70 blur-2xl sm:-inset-10 sm:blur-3xl"
        style={{
          background: `radial-gradient(circle at 40% 30%, ${accent}40, transparent 62%)`,
        }}
        aria-hidden
      />

      <div className="relative z-10 mx-auto w-full max-w-none">
        <LaptopFrame
          image={{ ...desktop, priority: true }}
          sizes="(max-width: 1024px) 100vw, 54vw"
          active={active}
          appearFrom="right"
          className="mx-auto max-md:max-w-[min(100%,22rem)]"
        />

        {mobile ? (
          <div
            className={cn(
              "pointer-events-none absolute z-30 w-[52%] max-w-[180px] sm:w-[58%] sm:max-w-[260px] lg:w-[48%] lg:max-w-[250px]",
              "bottom-[14%] right-[4%] sm:bottom-[16%] sm:right-[8%] lg:bottom-[18%] lg:right-[2%]",
            )}
          >
            <PhoneFrame
              image={mobile}
              sizes="(max-width: 1024px) 260px, 250px"
              active={active}
              appearDelay={0.14}
              appearFrom="up"
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
