"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  CalendarClock,
  Kanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Radar,
  Search,
  Settings,
  Sun,
  Target,
  WifiOff,
  X,
} from "lucide-react";
import { useState } from "react";
import { useLeadRadarTheme } from "@/components/leadradar/theme";

const NAV = [
  { href: "/leadradar", label: "Dashboard", icon: LayoutDashboard, exact: true },
  {
    href: "/leadradar/discover",
    label: "Căutare firme",
    icon: Search,
    exact: false,
  },
  { href: "/leadradar/leads", label: "Prospecte", icon: Target, exact: false },
  { href: "/leadradar/pipeline", label: "Pipeline", icon: Kanban, exact: false },
  {
    href: "/leadradar/tasks",
    label: "Follow-up",
    icon: CalendarClock,
    exact: false,
  },
  {
    href: "/leadradar/settings",
    label: "Setări",
    icon: Settings,
    exact: false,
  },
] as const;

type LeadRadarShellProps = {
  email: string;
  storeMode: "demo" | "supabase";
  children: React.ReactNode;
};

export function LeadRadarShell({
  email,
  storeMode,
  children,
}: LeadRadarShellProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useLeadRadarTheme();

  async function handleLogout() {
    await fetch("/api/leadradar/auth/logout", { method: "POST" });
    window.location.assign("/leadradar/login");
  }

  const nav = (
    <nav className="flex flex-1 flex-col gap-1" aria-label="LeadRadar">
      <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--lr-muted)]">
        Navigare
      </p>
      {NAV.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            data-active={active}
            className="lr-nav-item"
          >
            <Icon
              className="h-[18px] w-[18px] shrink-0"
              aria-hidden
              strokeWidth={2.1}
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen antialiased">
      <div className="mx-auto flex min-h-screen w-full max-w-[1440px]">
        <aside className="relative z-10 hidden w-[248px] shrink-0 flex-col px-3 py-5 lg:flex">
          <div className="mb-6 flex items-center gap-3 px-2">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-[0_10px_28px_rgba(37,140,255,0.4)]"
              style={{
                background:
                  "linear-gradient(145deg, #3ea0ff 0%, #258cff 50%, #1476ef 100%)",
              }}
            >
              <Radar className="h-5 w-5" aria-hidden strokeWidth={2.25} />
            </span>
            <div className="min-w-0">
              <p className="truncate font-[family-name:var(--lr-display)] text-[15px] font-bold tracking-tight">
                LeadRadar
              </p>
              <p className="truncate text-[11px] text-[var(--lr-muted)]">
                CRM · prospectare
              </p>
            </div>
          </div>

          <div className="lr-panel flex min-h-0 flex-1 flex-col p-2.5">
            {nav}
            <div className="mt-auto space-y-1 pt-3">
              <div className="rounded-2xl bg-[var(--lr-bg-soft)] px-3 py-2.5">
                <p className="flex items-center gap-2 text-[11px] text-[var(--lr-muted)]">
                  <WifiOff className="h-3.5 w-3.5 shrink-0 text-[var(--lr-warn)]" />
                  Worker offline
                </p>
                <p className="mt-1 truncate text-[11px] font-medium text-[var(--lr-fg)]">
                  {email}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="lr-nav-item w-full"
              >
                <LogOut
                  className="h-[18px] w-[18px]"
                  aria-hidden
                  strokeWidth={2.1}
                />
                Ieșire
              </button>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header
            className="sticky top-0 z-20 mx-3 mt-3 flex h-12 items-center justify-between rounded-full px-3 backdrop-blur-xl sm:h-14 sm:px-4 md:mx-5"
            style={{
              background:
                "color-mix(in srgb, var(--lr-bg-raised) 78%, transparent)",
              border: "1px solid var(--lr-line-soft)",
              boxShadow: "var(--lr-shadow)",
            }}
          >
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                className="lr-icon-btn lg:hidden"
                onClick={() => setOpen(true)}
                aria-label="Meniu"
              >
                <Menu className="h-5 w-5" strokeWidth={2} />
              </button>
              <p className="truncate text-sm text-[var(--lr-muted)]">
                {storeMode === "supabase" ? "Date sincronizate" : "Mod local"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="lr-icon-btn"
                aria-label={
                  theme === "dark" ? "Trece pe light" : "Trece pe dark"
                }
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" strokeWidth={2.1} />
                ) : (
                  <Moon className="h-4 w-4" strokeWidth={2.1} />
                )}
              </button>
              <span className="lr-chip hidden sm:inline-flex">
                {storeMode === "supabase" ? "Cloud" : "Local"}
              </span>
            </div>
          </header>

          <main className="flex-1 overflow-x-clip px-3 py-5 sm:px-5 sm:py-7 md:px-6">
            {children}
          </main>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-40 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-black/55 backdrop-blur-sm"
              aria-label="Închide meniul"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ x: -24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -16, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 left-0 flex w-[min(300px,88vw)] flex-col bg-[var(--lr-bg)] p-3 shadow-[var(--lr-shadow-lg)]"
            >
              <div className="mb-3 flex items-center justify-between px-2">
                <span className="text-sm font-semibold">Meniu</span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="lr-icon-btn"
                  aria-label="Închide"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="lr-panel flex flex-1 flex-col p-2.5">{nav}</div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
