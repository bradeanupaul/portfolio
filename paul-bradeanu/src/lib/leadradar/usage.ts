import { randomUUID } from "node:crypto";
import {
  AI_ACTIONS,
  calcUsageCostUsd,
  type AiAction,
} from "@/lib/leadradar/pricing";
import {
  getLeadRadarSecret,
  getLeadRadarSupabase,
} from "@/lib/leadradar/supabase-server";
import { leadRadarStoreMode } from "@/lib/leadradar/store";

export type AiUsageRow = {
  id: string;
  action: string;
  model: string;
  provider: string;
  inputTokens: number;
  outputTokens: number;
  costUsd: string;
  businessId: string | null;
  jobId: string | null;
  keySlot: string | null;
  note: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
};

type DbUsageRow = {
  id: string;
  action: string;
  model: string;
  provider: string;
  input_tokens: number;
  output_tokens: number;
  cost_usd: number | string;
  business_id: string | null;
  job_id: string | null;
  key_slot: string | null;
  note: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
};

const demoUsage: AiUsageRow[] = [
  {
    id: "b1000000-0000-4000-8000-000000000001",
    action: "outreach",
    model: "gemini-2.5-flash",
    provider: "gemini",
    inputTokens: 1842,
    outputTokens: 611,
    costUsd: calcUsageCostUsd("gemini-2.5-flash", 1842, 611),
    businessId: "a1000000-0000-4000-8000-000000000001",
    jobId: null,
    keySlot: "OUTREACH",
    note: "Draft email Casa Munții",
    metadata: {},
    createdAt: "2026-12-08T09:12:00.000Z",
  },
  {
    id: "b1000000-0000-4000-8000-000000000002",
    action: "audit",
    model: "gemini-2.5-flash",
    provider: "gemini",
    inputTokens: 4200,
    outputTokens: 980,
    costUsd: calcUsageCostUsd("gemini-2.5-flash", 4200, 980),
    businessId: "a1000000-0000-4000-8000-000000000003",
    jobId: null,
    keySlot: "AUDIT",
    note: "Audit Hotel Meridian",
    metadata: {},
    createdAt: "2026-12-08T11:40:00.000Z",
  },
  {
    id: "b1000000-0000-4000-8000-000000000003",
    action: "score",
    model: "gemini-2.0-flash",
    provider: "gemini",
    inputTokens: 920,
    outputTokens: 120,
    costUsd: calcUsageCostUsd("gemini-2.0-flash", 920, 120),
    businessId: "a1000000-0000-4000-8000-000000000002",
    jobId: null,
    keySlot: "SCORE",
    note: "Rescorare Vatra Café",
    metadata: {},
    createdAt: "2026-12-09T08:05:00.000Z",
  },
  {
    id: "b1000000-0000-4000-8000-000000000004",
    action: "summary",
    model: "gemini-2.5-flash",
    provider: "gemini",
    inputTokens: 1500,
    outputTokens: 240,
    costUsd: calcUsageCostUsd("gemini-2.5-flash", 1500, 240),
    businessId: "a1000000-0000-4000-8000-000000000004",
    jobId: null,
    keySlot: "SUMMARY",
    note: "Rezumat Pensiunea Codrului",
    metadata: {},
    createdAt: "2026-12-09T10:22:00.000Z",
  },
];

function mapRow(row: DbUsageRow): AiUsageRow {
  return {
    id: row.id,
    action: row.action,
    model: row.model,
    provider: row.provider,
    inputTokens: row.input_tokens ?? 0,
    outputTokens: row.output_tokens ?? 0,
    costUsd:
      typeof row.cost_usd === "number"
        ? row.cost_usd.toFixed(8)
        : String(row.cost_usd),
    businessId: row.business_id,
    jobId: row.job_id,
    keySlot: row.key_slot,
    note: row.note,
    metadata: row.metadata ?? {},
    createdAt: row.created_at,
  };
}

export type UsageListFilters = {
  from?: string | null;
  to?: string | null;
  action?: string | null;
  model?: string | null;
  limit?: number;
};

export async function listAiUsage(
  filters: UsageListFilters = {},
): Promise<AiUsageRow[]> {
  if (leadRadarStoreMode() === "demo") {
    return demoUsage
      .filter((u) => {
        if (filters.action && u.action !== filters.action) return false;
        if (filters.model && u.model !== filters.model) return false;
        if (filters.from && u.createdAt < filters.from) return false;
        if (filters.to && u.createdAt > filters.to) return false;
        return true;
      })
      .slice(0, filters.limit ?? 200);
  }

  const supabase = getLeadRadarSupabase();
  const { data, error } = await supabase.rpc("lr_list_ai_usage", {
    p_secret: getLeadRadarSecret(),
    p_from: filters.from ?? null,
    p_to: filters.to ?? null,
    p_action: filters.action ?? null,
    p_model: filters.model ?? null,
    p_limit: filters.limit ?? 200,
  });
  if (error) throw error;
  return ((data ?? []) as DbUsageRow[]).map(mapRow);
}

export async function recordAiUsage(input: {
  action: AiAction | string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  businessId?: string | null;
  jobId?: string | null;
  keySlot?: string | null;
  note?: string | null;
  metadata?: Record<string, unknown>;
}): Promise<AiUsageRow> {
  const action = AI_ACTIONS.includes(input.action as AiAction)
    ? input.action
    : "other";
  const costUsd = calcUsageCostUsd(
    input.model,
    input.inputTokens,
    input.outputTokens,
  );

  if (leadRadarStoreMode() === "demo") {
    const row: AiUsageRow = {
      id: randomUUID(),
      action,
      model: input.model,
      provider: "gemini",
      inputTokens: input.inputTokens,
      outputTokens: input.outputTokens,
      costUsd,
      businessId: input.businessId ?? null,
      jobId: input.jobId ?? null,
      keySlot: input.keySlot ?? null,
      note: input.note ?? null,
      metadata: input.metadata ?? {},
      createdAt: new Date().toISOString(),
    };
    demoUsage.unshift(row);
    return row;
  }

  const supabase = getLeadRadarSupabase();
  const { data, error } = await supabase.rpc("lr_insert_ai_usage", {
    p_secret: getLeadRadarSecret(),
    p_row: {
      action,
      model: input.model,
      provider: "gemini",
      input_tokens: input.inputTokens,
      output_tokens: input.outputTokens,
      cost_usd: costUsd,
      business_id: input.businessId ?? null,
      job_id: input.jobId ?? null,
      key_slot: input.keySlot ?? null,
      note: input.note ?? null,
      metadata: input.metadata ?? {},
    },
  });
  if (error) throw error;
  return mapRow(data as DbUsageRow);
}

export type WorkerStatus = {
  online: boolean;
  label: string;
  detail: string;
  lastRunAt: string | null;
  workerKey: string | null;
};

export async function getWorkerStatus(): Promise<WorkerStatus> {
  if (leadRadarStoreMode() === "demo") {
    return {
      online: true,
      label: "Worker local",
      detail: "Mod demo — fără cron cloud",
      lastRunAt: new Date().toISOString(),
      workerKey: "demo",
    };
  }

  try {
    const supabase = getLeadRadarSupabase();
    const { data, error } = await supabase.rpc("lr_get_worker_status", {
      p_secret: getLeadRadarSecret(),
    });
    if (error) throw error;
    const payload = data as {
      heartbeat?: { last_run_at?: string; worker_key?: string };
      workers?: Array<{ last_run_at?: string; worker_key?: string; display_name?: string }>;
    };
    const lastRunAt =
      payload.heartbeat?.last_run_at ??
      payload.workers?.[0]?.last_run_at ??
      null;
    const workerKey =
      payload.heartbeat?.worker_key ??
      payload.workers?.[0]?.worker_key ??
      null;

    if (!lastRunAt) {
      return {
        online: false,
        label: "Worker offline",
        detail: "Nicio rulare încă — așteaptă cron-ul sau pornește worker-ul local",
        lastRunAt: null,
        workerKey: null,
      };
    }

    const ageMs = Date.now() - new Date(lastRunAt).getTime();
    // Hobby cron = 1×/zi → online dacă a bătut în ultimele 26h
    const online = Number.isFinite(ageMs) && ageMs >= 0 && ageMs < 26 * 60 * 60 * 1000;
    return {
      online,
      label: online ? "Worker online" : "Worker offline",
      detail: online
        ? workerKey === "vercel-cron"
          ? "Cron Vercel activ"
          : "Heartbeat recent"
        : "Ultima rulare e prea veche",
      lastRunAt,
      workerKey,
    };
  } catch {
    return {
      online: false,
      label: "Worker offline",
      detail: "Status indisponibil",
      lastRunAt: null,
      workerKey: null,
    };
  }
}

export async function touchWorker(opts: {
  workerKey: string;
  displayName?: string;
  role?: string;
}): Promise<void> {
  if (leadRadarStoreMode() === "demo") return;
  const supabase = getLeadRadarSupabase();
  const { error } = await supabase.rpc("lr_touch_worker", {
    p_secret: getLeadRadarSecret(),
    p_worker_key: opts.workerKey,
    p_display_name: opts.displayName ?? opts.workerKey,
    p_role: opts.role ?? "cron",
  });
  if (error) throw error;
}
