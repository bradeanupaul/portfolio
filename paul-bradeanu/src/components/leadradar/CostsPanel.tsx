"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { DateField } from "@/components/leadradar/ui/DateField";
import { Select } from "@/components/leadradar/ui/Select";
import {
  AI_ACTION_HINTS,
  AI_ACTION_LABELS,
  AI_ACTIONS,
  GEMINI_PRICING,
  formatUsd,
  sumUsd,
  type AiAction,
} from "@/lib/leadradar/pricing";
import type { AiUsageRow } from "@/lib/leadradar/usage";

type CostsPanelProps = {
  initialItems: AiUsageRow[];
};

const STAT_ART = {
  calls: "/leadradar/lr-stat-calls.jpg",
  input: "/leadradar/lr-stat-input.jpg",
  output: "/leadradar/lr-stat-output.jpg",
  cost: "/leadradar/lr-stat-cost.jpg",
} as const;

export function CostsPanel({ initialItems }: CostsPanelProps) {
  const [action, setAction] = useState<string>("all");
  const [model, setModel] = useState<string>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const filtered = useMemo(() => {
    return initialItems.filter((row) => {
      if (action !== "all" && row.action !== action) return false;
      if (model !== "all" && row.model !== model) return false;
      if (from && row.createdAt.slice(0, 10) < from) return false;
      if (to && row.createdAt.slice(0, 10) > to) return false;
      return true;
    });
  }, [initialItems, action, model, from, to]);

  const totals = useMemo(() => {
    const input = filtered.reduce((a, r) => a + r.inputTokens, 0);
    const output = filtered.reduce((a, r) => a + r.outputTokens, 0);
    const cost = sumUsd(filtered.map((r) => r.costUsd));
    const byAction = AI_ACTIONS.map((key) => {
      const rows = filtered.filter((r) => r.action === key);
      return {
        key,
        count: rows.length,
        input: rows.reduce((a, r) => a + r.inputTokens, 0),
        output: rows.reduce((a, r) => a + r.outputTokens, 0),
        cost: sumUsd(rows.map((r) => r.costUsd)),
      };
    }).filter((x) => x.count > 0);
    return { input, output, cost, byAction, calls: filtered.length };
  }, [filtered]);

  const modelOptions = useMemo(() => {
    const set = new Set(initialItems.map((i) => i.model));
    return [
      { value: "all", label: "Toate modelele" },
      ...[...set].map((m) => ({
        value: m,
        label: GEMINI_PRICING[m]?.label ?? m,
      })),
    ];
  }, [initialItems]);

  return (
    <div className="space-y-5">
      <div className="lr-panel relative z-30 grid gap-3 overflow-visible p-4 sm:grid-cols-2 lg:grid-cols-4">
        <DateField label="De la" value={from} onChange={setFrom} />
        <DateField label="Până la" value={to} onChange={setTo} />
        <Select
          label="Acțiune"
          value={action}
          onChange={setAction}
          className="relative z-[70]"
          options={[
            { value: "all", label: "Toate acțiunile" },
            ...AI_ACTIONS.map((a) => ({
              value: a,
              label: AI_ACTION_LABELS[a],
            })),
          ]}
        />
        <Select
          label="Model"
          value={model}
          onChange={setModel}
          className="relative z-[70]"
          options={modelOptions}
        />
      </div>

      <section className="relative z-0 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <ArtStat
          image={STAT_ART.calls}
          label="Apeluri AI"
          value={String(totals.calls)}
          hint="În filtrul curent"
        />
        <ArtStat
          image={STAT_ART.input}
          label="Tokeni input"
          value={totals.input.toLocaleString("ro-RO")}
          hint="Prompt + context"
        />
        <ArtStat
          image={STAT_ART.output}
          label="Tokeni output"
          value={totals.output.toLocaleString("ro-RO")}
          hint="Răspuns generat"
        />
        <ArtStat
          image={STAT_ART.cost}
          label="Cost total"
          value={formatUsd(totals.cost)}
          hint="USD, 8 zecimale"
        />
      </section>

      <section className="lr-panel p-5">
        <h2 className="lr-section-title">Unde s-au dus banii</h2>
        <p className="lr-section-hint mb-4">
          Cost pe tip de acțiune, după tarifele Gemini din listă
        </p>
        {totals.byAction.length === 0 ? (
          <p className="text-sm text-[var(--lr-muted)]">
            Nicio cheltuială pe filtrul ăsta.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {totals.byAction.map((row) => (
              <li
                key={row.key}
                className="lr-soft-row flex flex-col gap-1 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold">
                    {AI_ACTION_LABELS[row.key as AiAction]}
                  </p>
                  <p className="text-xs text-[var(--lr-muted)]">
                    {AI_ACTION_HINTS[row.key as AiAction]} · {row.count} apeluri ·{" "}
                    {(row.input + row.output).toLocaleString("ro-RO")} tokeni
                  </p>
                </div>
                <p className="tabular-nums text-sm font-bold text-[var(--lr-accent-hover)]">
                  {formatUsd(row.cost)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="lr-panel overflow-hidden p-0">
        <div className="border-b border-[var(--lr-line-soft)] px-4 py-3">
          <h2 className="lr-section-title">Jurnal apeluri</h2>
          <p className="lr-section-hint">
            Fiecare linie = un apel facturat, cu tokeni și cost exact
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-[11px] uppercase tracking-[0.06em] text-[var(--lr-muted)]">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Dată</th>
                <th className="px-4 py-2.5 font-semibold">Acțiune</th>
                <th className="px-4 py-2.5 font-semibold">Model</th>
                <th className="px-4 py-2.5 font-semibold">Key</th>
                <th className="px-4 py-2.5 font-semibold text-right">In</th>
                <th className="px-4 py-2.5 font-semibold text-right">Out</th>
                <th className="px-4 py-2.5 font-semibold text-right">Cost</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-[var(--lr-muted)]"
                  >
                    Nu există înregistrări pentru filtrele alese.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <tr
                    key={row.id}
                    className="border-t border-[var(--lr-line-soft)]"
                  >
                    <td className="px-4 py-2.5 tabular-nums text-xs text-[var(--lr-muted)]">
                      {row.createdAt.slice(0, 10)}
                    </td>
                    <td className="px-4 py-2.5">
                      <p className="font-medium">
                        {AI_ACTION_LABELS[row.action as AiAction] ?? row.action}
                      </p>
                      {row.note ? (
                        <p className="text-xs text-[var(--lr-muted)]">{row.note}</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-2.5 text-xs">
                      {GEMINI_PRICING[row.model]?.label ?? row.model}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-[var(--lr-muted)]">
                      {row.keySlot ?? "—"}
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums">
                      {row.inputTokens.toLocaleString("ro-RO")}
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums">
                      {row.outputTokens.toLocaleString("ro-RO")}
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums font-semibold">
                      {formatUsd(row.costUsd)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="lr-panel p-5">
        <h2 className="lr-section-title">Cum calculăm</h2>
        <ul className="mt-3 space-y-2 text-sm text-[var(--lr-muted)]">
          {Object.values(GEMINI_PRICING).map((p) => (
            <li key={p.model}>
              <span className="font-semibold text-[var(--lr-fg)]">{p.label}</span>
              : input ${p.inputPer1M.toFixed(2)} / 1M tokeni · output $
              {p.outputPer1M.toFixed(2)} / 1M tokeni
            </li>
          ))}
          <li>
            Formula:{" "}
            <code className="rounded-full bg-[var(--lr-chip-bg)] px-2 py-0.5 text-xs">
              (in×preț_in + out×preț_out) / 1.000.000
            </code>
            , rotunjită la 8 zecimale USD.
          </li>
        </ul>
      </section>
    </div>
  );
}

function ArtStat({
  image,
  label,
  value,
  hint,
}: {
  image: string;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="lr-art-stat">
      <div className="lr-art-stat-media">
        <Image
          src={image}
          alt=""
          fill
          sizes="120px"
          className="object-cover"
          priority={false}
        />
        <span className="lr-art-stat-glow" aria-hidden />
      </div>
      <div className="lr-art-stat-body">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--lr-muted)]">
          {label}
        </p>
        <p className="mt-1.5 text-2xl font-bold tabular-nums tracking-tight">
          {value}
        </p>
        <p className="mt-1 text-xs text-[var(--lr-muted)]">{hint}</p>
      </div>
    </div>
  );
}
