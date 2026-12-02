"use client";

import {
  Children,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useInView } from "motion/react";
import { cn } from "@/lib/utils";

type SnapCarouselProps = {
  children: ReactNode;
  trackClassName?: string;
  slideClassName?: string;
  dotsHideFrom?: "md" | "lg" | "xl";
  className?: string;
  ariaLabel?: string;
};

type SnapCarouselContextValue = {
  /** True for any node under SnapCarousel — disables entrance Reveals. */
  suppressReveal: boolean;
  /** Peek layout is active (mobile / tablet breakpoint). */
  peek: boolean;
  /** Track has entered the viewport. */
  trackInView: boolean;
  /** Index of the sharp / focused slide. */
  activeIndex: number;
};

type SnapSlideContextValue = {
  index: number;
  active: boolean;
};

const SnapCarouselContext = createContext<SnapCarouselContextValue>({
  suppressReveal: false,
  peek: false,
  trackInView: false,
  activeIndex: 0,
});

const SnapSlideContext = createContext<SnapSlideContextValue>({
  index: 0,
  active: true,
});

export function useSnapCarousel() {
  return useContext(SnapCarouselContext);
}

export function useSnapSlide() {
  return useContext(SnapSlideContext);
}

const PEEK_QUERY: Record<
  NonNullable<SnapCarouselProps["dotsHideFrom"]>,
  string
> = {
  md: "(max-width: 767px)",
  lg: "(max-width: 1023px)",
  xl: "(max-width: 1279px)",
};

/** Leave ~30% of the track for the next card so it peeks blurred. */
const SLIDE_PCT = 70;

export function SnapCarousel({
  children,
  trackClassName,
  slideClassName,
  dotsHideFrom = "lg",
  className,
  ariaLabel = "Carusel",
}: SnapCarouselProps) {
  const items = Children.toArray(children);
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  // Always start false so SSR + first client paint match; media query runs in effect.
  const [peekOn, setPeekOn] = useState(false);
  const labelId = useId();
  const trackInView = useInView(trackRef, {
    once: true,
    amount: 0.12,
    margin: "80px 0px",
  });

  useEffect(() => {
    const mq = window.matchMedia(PEEK_QUERY[dotsHideFrom]);
    const apply = () => setPeekOn(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [dotsHideFrom]);

  const getSlides = useCallback(() => {
    const track = trackRef.current;
    if (!track) return [] as HTMLElement[];
    return Array.from(track.querySelectorAll<HTMLElement>("[data-snap-slide]"));
  }, []);

  const paintPeek = useCallback(() => {
    const track = trackRef.current;
    const slides = getSlides();
    if (!track || !slides.length) return;

    if (!peekOn) {
      slides.forEach((slide) => {
        slide.style.filter = "";
        slide.style.opacity = "";
        slide.style.transform = "";
        delete slide.dataset.peekBlur;
      });
      return;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const trackRect = track.getBoundingClientRect();
    // Bias toward the left so the lead card is considered active.
    const focusX = trackRect.left + trackRect.width * 0.34;
    let best = 0;
    let bestDist = Number.POSITIVE_INFINITY;

    slides.forEach((slide, index) => {
      const rect = slide.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const dist = Math.abs(center - focusX);
      if (dist < bestDist) {
        bestDist = dist;
        best = index;
      }
    });

    // At the end of the rail, force the last slide sharp when it sits flush
    // left (or scroll is maxed) — focus bias alone can keep preferring n-1.
    const maxScroll = track.scrollWidth - track.clientWidth;
    const lastRect = slides[slides.length - 1]?.getBoundingClientRect();
    const lastFlush =
      !!lastRect && lastRect.left <= trackRect.left + 28;
    if (
      lastFlush ||
      (maxScroll > 0 && track.scrollLeft >= maxScroll - 8)
    ) {
      best = slides.length - 1;
    }

    slides.forEach((slide, index) => {
      const isActive = index === best;
      if (isActive || reduceMotion) {
        slide.style.filter = "none";
        slide.style.opacity = "1";
        slide.style.transform = "none";
        delete slide.dataset.peekBlur;
        return;
      }

      // Soft peek only — never lower opacity enough to hide content.
      slide.style.filter = "blur(3.25px)";
      slide.style.opacity = "0.88";
      slide.style.transform = "scale(0.975)";
      slide.dataset.peekBlur = "1";
    });

    setActive((prev) => (prev === best ? prev : best));
  }, [getSlides, peekOn]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollLeft = 0;
    paintPeek();
    track.addEventListener("scroll", paintPeek, { passive: true });
    window.addEventListener("resize", paintPeek);
    return () => {
      track.removeEventListener("scroll", paintPeek);
      window.removeEventListener("resize", paintPeek);
    };
  }, [paintPeek, items.length, peekOn]);

  const scrollTo = (index: number) => {
    const track = trackRef.current;
    const slides = getSlides();
    const slide = slides[index];
    if (!track || !slide) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    // offsetLeft is relative to the track padding edge — correct snap target.
    const left =
      index >= slides.length - 1
        ? maxScroll
        : Math.min(Math.max(0, slide.offsetLeft), maxScroll);
    track.scrollTo({ left, behavior: "smooth" });
  };

  const dotsHidden =
    dotsHideFrom === "md"
      ? "md:hidden"
      : dotsHideFrom === "xl"
        ? "xl:hidden"
        : "lg:hidden";

  const peekSlideStyle: CSSProperties | undefined = peekOn
    ? {
        flex: `0 0 ${SLIDE_PCT}%`,
        width: `${SLIDE_PCT}%`,
        maxWidth: `${SLIDE_PCT}%`,
        minWidth: `${SLIDE_PCT}%`,
      }
    : undefined;

  const ctx = useMemo(
    () => ({
      suppressReveal: true,
      peek: peekOn,
      trackInView: !peekOn || trackInView,
      activeIndex: active,
    }),
    [peekOn, trackInView, active],
  );

  return (
    <SnapCarouselContext.Provider value={ctx}>
      <div className={cn("relative", className)} aria-labelledby={labelId}>
        <span id={labelId} className="sr-only">
          {ariaLabel}
        </span>
        <div
          ref={trackRef}
          role="region"
          aria-roledescription="carousel"
          aria-label={ariaLabel}
          tabIndex={0}
          data-peek={dotsHideFrom}
          data-peek-on={peekOn ? "1" : "0"}
          className={cn(
            "mobile-snap-track flex gap-3 overflow-x-auto overscroll-x-contain pb-1 [-ms-overflow-style:none] [scrollbar-width:none] snap-x snap-mandatory [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden sm:gap-4",
            trackClassName,
          )}
          style={peekOn ? ({ scrollPaddingInline: 0 } as CSSProperties) : undefined}
        >
          {items.map((child, index) => (
            <SnapSlideContext.Provider
              key={index}
              value={{ index, active: index === active }}
            >
              <div
                data-snap-slide
                data-active={index === active ? "1" : "0"}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} din ${items.length}`}
                style={peekSlideStyle}
                className={cn(
                  "mobile-snap-slide shrink-0 origin-center transition-[filter,opacity,transform] duration-200 will-change-[filter,opacity,transform] [&>*]:h-full [&>*]:min-w-0 [&>*]:max-w-full",
                  // snap-always = one card per swipe; spacer below lets the last snap flush left
                  peekOn ? "snap-start snap-always" : "snap-none",
                  slideClassName,
                )}
              >
                {child}
              </div>
            </SnapSlideContext.Provider>
          ))}
          {peekOn ? (
            <div
              aria-hidden
              data-snap-spacer
              className="pointer-events-none shrink-0 snap-none"
              style={{
                flex: `0 0 ${100 - SLIDE_PCT}%`,
                width: `${100 - SLIDE_PCT}%`,
                minWidth: `${100 - SLIDE_PCT}%`,
              }}
            />
          ) : null}
        </div>

        {items.length > 1 ? (
          <div
            className={cn(
              "mt-4 flex items-center justify-center gap-1.5 md:mt-5",
              dotsHidden,
            )}
            role="tablist"
            aria-label="Navigare carusel"
          >
            {items.map((_, index) => (
              <button
                key={index}
                type="button"
                role="tab"
                aria-selected={active === index}
                aria-label={`Slide ${index + 1}`}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  active === index
                    ? "w-5 bg-[var(--accent)]"
                    : "w-1.5 bg-[var(--text-muted)]/40 hover:bg-[var(--text-muted)]/65",
                )}
                onClick={() => scrollTo(index)}
              />
            ))}
          </div>
        ) : null}
      </div>
    </SnapCarouselContext.Provider>
  );
}
