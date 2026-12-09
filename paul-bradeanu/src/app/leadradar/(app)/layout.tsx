import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LeadRadarShell } from "@/components/leadradar/shell/LeadRadarShell";
import { getSession } from "@/lib/leadradar/auth";
import { leadRadarStoreMode, seedDemoIfEmpty } from "@/lib/leadradar/store";

export const instant = false;

async function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) {
    redirect("/leadradar/login");
  }

  try {
    await seedDemoIfEmpty();
  } catch {
    // Seed is best-effort.
  }

  return (
    <LeadRadarShell email={session.email} storeMode={leadRadarStoreMode()}>
      {children}
    </LeadRadarShell>
  );
}

export default function LeadRadarAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-[var(--lr-muted)]">
          Se încarcă…
        </div>
      }
    >
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
