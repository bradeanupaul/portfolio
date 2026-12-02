"use client";

import {
  Children,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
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
  /** Peek layout is active (mobile / tablet breakpoint). */
  peek: boolean;
  /** Track has entered the viewport — child Reveals should open. */
  trackInView: boolean;
};

const SnapCarouselContext = createContext<SnapCarouselContextValue>({
  peek: false,
  trackInView: false,
});

export function useSnapCarousel() {
  return useContext(SnapCarouselContext);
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
  const [peekOn, setPeekOn] = useState(true);
  const labelId = useId();
  const trackInView = useInView(trackRef, {
    once: true,
    amount: 0.15,
    margin: "0px 0px -8% 0px",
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
      });
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const trackRect = track.getBoundingClientRect();
    const focusX = trackRect.left + trackRect.width * 0.36;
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

      // 0 at focus → 1 about one slide away — peek stays readable, just soft.
      const proximity = Math.max(0, 1 - dist / Math.max(rect.width * 0.9, 1));
      const blurPx = reduceMotion ? 0 : (1 - proximity) * 3.5;
      const opacity = 0.72 + proximity * 0.28;
      const scale = reduceMotion ? 1 : 0.97 + proximity * 0.03;
      slide.style.filter = blurPx < 0.25 ? "none" : `blur(${blurPx.toFixed(2)}px)`;
      slide.style.opacity = opacity.toFixed(3);
      slide.style.transform = scale === 1 ? "" : `scale(${scale.toFixed(3)})`;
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
    track.scrollTo({
      left: slide.offsetLeft,
      behavior: "smooth",
    });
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

  return (
    <SnapCarouselContext.Provider
      value={{ peek: peekOn, trackInView: trackInView || !peekOn }}
    >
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
            peekOn && "scroll-pl-0 pe-3",
            trackClassName,
          )}
        >
          {items.map((child, index) => (
            <div
              key={index}
              data-snap-slide
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} din ${items.length}`}
              style={peekSlideStyle}
              className={cn(
                "mobile-snap-slide shrink-0 origin-center transition-[filter,opacity,transform] duration-200 will-change-[filter,opacity,transform] [&>*]:h-full [&>*]:min-w-0 [&>*]:max-w-full",
                peekOn ? "snap-start" : "snap-none",
                slideClassName,
              )}
            >
              {child}
            </div>
          ))}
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
