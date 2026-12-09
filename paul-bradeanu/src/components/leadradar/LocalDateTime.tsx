"use client";

/** Format ISO timestamps in the browser — avoids Date.now/new Date in RSC prerender. */
export function LocalDateTime({ value }: { value: string }) {
  if (!value) return <>—</>;
  const formatted = new Date(value).toLocaleString("ro-RO");
  return <time dateTime={value}>{formatted}</time>;
}
