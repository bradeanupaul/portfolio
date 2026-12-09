import type { Metadata } from "next";
import { LeadRadarThemeProvider } from "@/components/leadradar/theme";
import "./leadradar.css";

/** Auth + Supabase = per-request; skip instant-navigation validation. */
export const instant = false;

export const metadata: Metadata = {
  title: "LeadRadar",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function LeadRadarRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <LeadRadarThemeProvider>{children}</LeadRadarThemeProvider>;
}
