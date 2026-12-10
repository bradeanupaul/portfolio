"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  Kanban,
  LayoutDashboard,
  LogOut,
  Moon,
  Radar,
  Receipt,
  Search,
  Settings,
  Sun,
  Target,
} from "lucide-react";
import { GlobalSearch } from "@/components/leadradar/GlobalSearch";
import {
  LeadRadarSessionProvider,
  useDiscoverSession,
} from "@/components/leadradar/session";
import { WorkerStatus } from "@/components/leadradar/WorkerStatus";
import { PageMotion } from "@/components/leadradar/ui/PageMotion";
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
    href: "/leadradar/costs",
    label: "Costuri AI",
    icon: Receipt,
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
  return (
    <LeadRadarSessionProvider>
      <LeadRadarShellInner email={email} storeMode={storeMode}>
        {children}
      </LeadRadarShellInner>
    </LeadRadarSessionProvider>
  );
}

function LeadRadarShellInner({
  email,
  storeMode,
  children,
}: LeadRadarShellProps) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useLeadRadarTheme();
  const { running: discoverRunning, results: discoverResults } =
    useDiscoverSession();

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
        const showDiscoverLive =
          item.href === "/leadradar/discover" &&
          (discoverRunning || discoverResults.length > 0);
        return (
          <Link
            key={item.href}
            href={item.href}
            data-active={active}
            className="lr-nav-item"
          >
            <Icon
              className="h-[18px] w-[18px] shrink-0"
              aria-hidden
              strokeWidth={2.1}
            />
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            {showDiscoverLive ? (
              <span
                className={`lr-nav-live ${discoverRunning ? "is-running" : ""}`}
                title={
                  discoverRunning
                    ? "Căutare în curs"
                    : "Ai rezultate din sesiunea curentă"
                }
              />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen antialiased">
      <div className="flex min-h-screen w-full">
        <aside className="relative z-10 hidden w-[220px] shrink-0 flex-col px-2 py-4 xl:w-[248px] xl:px-3 xl:py-5 lg:flex">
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
            <div className="mt-auto space-y-2 pt-3">
              <WorkerStatus />
              <p className="truncate px-3 text-[11px] font-medium text-[var(--lr-fg)]">
                {email}
              </p>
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

        <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0">
          <header
            className="sticky top-0 z-20 mx-2 mt-2 flex h-12 items-center gap-2 rounded-full px-3 backdrop-blur-xl sm:mx-3 sm:mt-3 sm:h-14 sm:gap-3 sm:px-4 lg:mx-4"
            style={{
              background:
                "color-mix(in srgb, var(--lr-bg-raised) 78%, transparent)",
              border: "1px solid var(--lr-line-soft)",
              boxShadow: "var(--lr-shadow)",
            }}
          >
            <GlobalSearch />
            <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
              {discoverRunning ? (
                <Link
                  href="/leadradar/discover"
                  className="lr-chip hidden items-center gap-1.5 sm:inline-flex"
                >
                  <span className="lr-nav-live is-running" />
                  Căutare live
                </Link>
              ) : null}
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

          <main className="w-full flex-1 overflow-x-clip px-2 py-4 sm:px-3 sm:py-5 md:px-4 lg:px-5 lg:py-6">
            <PageMotion>{children}</PageMotion>
          </main>
        </div>
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--lr-line-soft)] bg-[color-mix(in_srgb,var(--lr-bg-raised)_92%,transparent)] px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
        aria-label="Navigare mobil"
      >
        <ul className="mx-auto flex max-w-lg items-stretch justify-between gap-0.5 py-1.5">
          {NAV.filter((n) =>
            [
              "/leadradar",
              "/leadradar/discover",
              "/leadradar/leads",
              "/leadradar/pipeline",
              "/leadradar/costs",
            ].includes(n.href),
          ).map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            const Icon = item.icon;
            const showLive =
              item.href === "/leadradar/discover" && discoverRunning;
            return (
              <li key={item.href} className="min-w-0 flex-1">
                <Link
                  href={item.href}
                  className={`relative flex flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-medium ${
                    active
                      ? "text-[var(--lr-accent-hover)]"
                      : "text-[var(--lr-muted)]"
                  }`}
                >
                  <Icon
                    className="h-[18px] w-[18px]"
                    strokeWidth={2.1}
                    aria-hidden
                  />
                  <span className="truncate">{item.label.split(" ")[0]}</span>
                  {showLive ? (
                    <span className="lr-nav-live is-running absolute right-2 top-1" />
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
