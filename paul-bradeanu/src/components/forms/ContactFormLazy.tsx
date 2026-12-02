"use client";

import dynamic from "next/dynamic";

const ContactForm = dynamic(
  () =>
    import("@/components/forms/ContactForm").then((mod) => mod.ContactForm),
  {
    ssr: false,
    loading: () => (
      <p className="py-8 text-sm text-[var(--muted-on-dark)]">
        Se încarcă formularul...
      </p>
    ),
  },
);

export function ContactFormLazy() {
  return <ContactForm />;
}
