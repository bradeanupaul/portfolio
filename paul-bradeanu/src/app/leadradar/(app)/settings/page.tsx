import { PageHeader } from "@/components/leadradar/PageHeader";
import { PageMotion } from "@/components/leadradar/ui/PageMotion";
import { isLeadRadarAuthConfigured } from "@/lib/leadradar/auth";
import { leadRadarStoreMode } from "@/lib/leadradar/store";

export const instant = false;

export default function LeadRadarSettingsPage() {
  const mode = leadRadarStoreMode();
  const authConfigured = isLeadRadarAuthConfigured();

  return (
    <PageMotion>
      <div className="mx-auto max-w-3xl space-y-6">
        <PageHeader
          kicker="Sistem"
          title="Setări"
          subtitle="Starea serviciilor. Secretele stau doar în Vercel / .env."
        />

        <dl className="grid gap-3 sm:grid-cols-2">
          <SettingRow
            label="Bază de date"
            value={mode === "demo" ? "Local (memorie)" : "Cloud"}
          />
          <SettingRow
            label="Login admin"
            value={authConfigured ? "Configurat" : "Lipsesc variabile .env"}
          />
          <SettingRow
            label="Chei Gemini"
            value={
              process.env.GEMINI_API_KEY_OUTREACH || process.env.GEMINI_API_KEY
                ? "Setate"
                : "Lipsă"
            }
          />
          <SettingRow
            label="Places / PageSpeed"
            value={
              process.env.GOOGLE_PLACES_API_KEY || process.env.PAGESPEED_API_KEY
                ? "Setate"
                : "Lipsă"
            }
          />
          <SettingRow
            label="Worker"
            value="Vezi statusul live în sidebar"
          />
          <SettingRow label="Indexare" value="noindex pe /leadradar" />
        </dl>
      </div>
    </PageMotion>
  );
}

function SettingRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="lr-panel px-4 py-3.5">
      <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--lr-muted)]">
        {label}
      </dt>
      <dd className="mt-1.5 text-sm font-semibold">{value}</dd>
    </div>
  );
}
