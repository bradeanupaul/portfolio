"use client";

import {
  ClipboardList,
  Gauge,
  MessageSquareText,
  Sparkles,
  Target,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, type ComponentType } from "react";
import { useCostsSession } from "@/components/leadradar/session";
import { ArtStatCard } from "@/components/leadradar/ui/ArtStatCard";
import { DateField } from "@/components/leadradar/ui/DateField";
import { Rise, riseTransition } from "@/components/leadradar/ui/rise";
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
  calls: "/leadradar/lr-stat-calls-v3.jpg",
  input: "/leadradar/lr-stat-input.jpg",
  output: "/leadradar/lr-stat-output.jpg",
  cost: "/leadradar/lr-stat-cost.jpg",
} as const;

const ACTION_ICONS: Record<
  AiAction,
  ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  outreach: MessageSquareText,
  audit: Gauge,
  score: Target,
  summary: ClipboardList,
  other: Sparkles,
};

export function CostsPanel({ initialItems }: CostsPanelProps) {
  const { action, setAction, model, setModel, from, setFrom, to, setTo } =
    useCostsSession();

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
    <div className="lr-page-scroll">
      <Rise
        delay={0.04}
        className="lr-panel relative z-30 grid shrink-0 gap-3 overflow-visible p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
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
      </Rise>

      <section className="lr-stat-row relative z-0 grid shrink-0 gap-4 overflow-visible sm:grid-cols-2 lg:grid-cols-4">
        <ArtStatCard
          index={0}
          image={STAT_ART.calls}
          label="Apeluri AI"
          value={String(totals.calls)}
          hint="În filtrul curent"
        />
        <ArtStatCard
          index={1}
          image={STAT_ART.input}
          label="Tokeni input"
          value={totals.input.toLocaleString("ro-RO")}
          hint="Prompt + context"
        />
        <ArtStatCard
          index={2}
          image={STAT_ART.output}
          label="Tokeni output"
          value={totals.output.toLocaleString("ro-RO")}
          hint="Răspuns generat"
        />
        <ArtStatCard
          index={3}
          image={STAT_ART.cost}
          label="Cost total"
          value={formatUsd(totals.cost)}
          hint="USD, 8 zecimale"
        />
      </section>

      <Rise delay={0.1} className="shrink-0 overflow-visible">
        <div className="mb-3">
          <h2 className="lr-section-title">Unde s-au dus banii</h2>
          <p className="lr-section-hint">
            Cost pe tip de acțiune, după tarifele Gemini din listă
          </p>
        </div>
        {totals.byAction.length === 0 ? (
          <p className="px-1 py-4 text-sm text-[var(--lr-muted)]">
            Nicio cheltuială pe filtrul ăsta.
          </p>
        ) : (
          <div className="lr-spend-grid">
            {totals.byAction.map((row, index) => {
              const key = row.key as AiAction;
              const Icon = ACTION_ICONS[key] ?? Sparkles;
              return (
                <motion.article
                  key={row.key}
                  className="lr-spend-card lr-rise"
                  style={{ animationDelay: `${0.16 + index * 0.06}s` }}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={riseTransition(0.16 + index * 0.06)}
                >
                  <div className="lr-spend-card-top">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="lr-spend-icon">
                        <Icon className="h-4 w-4" strokeWidth={2.2} />
                      </span>
                      <p className="min-w-0 text-sm font-semibold leading-snug">
                        {AI_ACTION_LABELS[key]}
                      </p>
                    </div>
                    <p className="lr-spend-cost">
                      {formatUsd(row.cost)}
                    </p>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--lr-muted)]">
                    {AI_ACTION_HINTS[key]}
                  </p>
                  <div className="lr-spend-meta">
                    <span>
                      <em>Apeluri</em>
                      <strong>{row.count}</strong>
                    </span>
                    <span>
                      <em>Input</em>
                      <strong>{row.input.toLocaleString("ro-RO")}</strong>
                    </span>
                    <span>
                      <em>Output</em>
                      <strong>{row.output.toLocaleString("ro-RO")}</strong>
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </Rise>

      <div className="lr-costs-foot">
      <Rise delay={0.18} className="lr-journal">
        <header className="lr-journal-head">
          <h2 className="lr-section-title">Jurnal apeluri</h2>
          <p className="lr-section-hint">
            Fiecare linie = un apel facturat, cu tokeni și cost exact
          </p>
        </header>
        <div className="lr-journal-body">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="sticky top-0 z-[1] bg-[var(--lr-bg-raised)] text-[11px] uppercase tracking-[0.06em] text-[var(--lr-muted)]">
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
                        <p className="text-xs text-[var(--lr-muted)]">
                          {row.note}
                        </p>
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
      </Rise>

      <Rise delay={0.26} className="lr-formula">
        <h2 className="lr-section-title">Cum calculăm</h2>
        <p className="lr-section-hint">
          Tarifele aplicate pe fiecare linie din jurnal
        </p>
        <ul className="lr-formula-list">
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
      </Rise>
      </div>
    </div>
  );
}
