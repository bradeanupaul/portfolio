import { PageHeader } from "@/components/leadradar/PageHeader";
import { RiseGroup, RiseItem } from "@/components/leadradar/ui/rise";
import { isLeadRadarAuthConfigured } from "@/lib/leadradar/auth";
import { leadRadarStoreMode } from "@/lib/leadradar/store";

export const instant = false;

export default function LeadRadarSettingsPage() {
  const mode = leadRadarStoreMode();
  const authConfigured = isLeadRadarAuthConfigured();

  return (
    <div className="lr-page-scroll max-w-4xl">
      <PageHeader
        kicker="Sistem"
        title="Setări"
        subtitle="Starea serviciilor. Secretele stau doar în Vercel / .env."
      />

      <RiseGroup className="grid gap-4 sm:grid-cols-2">
        <RiseItem>
          <SettingRow
            label="Bază de date"
            value={mode === "demo" ? "Local (memorie)" : "Cloud"}
          />
        </RiseItem>
        <RiseItem>
          <SettingRow
            label="Login admin"
            value={authConfigured ? "Configurat" : "Lipsesc variabile .env"}
          />
        </RiseItem>
        <RiseItem>
          <SettingRow
            label="Chei Gemini"
            value={
              process.env.GEMINI_API_KEY_OUTREACH || process.env.GEMINI_API_KEY
                ? "Setate"
                : "Lipsă"
            }
          />
        </RiseItem>
        <RiseItem>
          <SettingRow
            label="Places / PageSpeed"
            value={
              process.env.GOOGLE_PLACES_API_KEY || process.env.PAGESPEED_API_KEY
                ? "Setate"
                : "Lipsă"
            }
          />
        </RiseItem>
        <RiseItem>
          <SettingRow label="Worker" value="Vezi statusul live în sidebar" />
        </RiseItem>
        <RiseItem>
          <SettingRow label="Indexare" value="noindex pe /leadradar" />
        </RiseItem>
      </RiseGroup>
    </div>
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
