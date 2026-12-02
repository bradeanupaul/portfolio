import Link from "next/link";
import { cn } from "@/lib/utils";

type BrandLockupProps = {
  className?: string;
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  compact?: boolean;
  showWordmark?: boolean;
};

const sizeMap = {
  sm: { mark: 28, word: "text-sm" },
  md: { mark: 32, word: "text-[15px]" },
  lg: { mark: 44, word: "text-lg" },
};

export function BrandLockup({
  className,
  variant = "light",
  size = "md",
  compact = false,
  showWordmark = true,
}: BrandLockupProps) {
  const dims = sizeMap[size];
  const markSrc =
    variant === "light"
      ? "/branding/pb-mark.svg"
      : "/branding/pb-mark-dark.svg";

  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-deep)]",
        className,
      )}
      aria-label="Paul Brădeanu, pagina principală"
    >
      {/* SVG mark stays tiny on the wire (~0.5KB) vs the old 108KB PNG. */}
      <img
        src={markSrc}
        alt=""
        width={dims.mark}
        height={dims.mark}
        className="shrink-0 object-contain"
        style={{ width: dims.mark, height: dims.mark, maxWidth: dims.mark }}
        decoding="async"
      />
      {!compact && showWordmark ? (
        <span
          className={cn(
            "hidden font-display font-semibold tracking-[-0.03em] sm:inline",
            dims.word,
            variant === "light" ? "text-[var(--text-primary)]" : "text-[var(--bg-ink)]",
          )}
        >
          Paul Brădeanu
        </span>
      ) : null}
    </Link>
  );
}
