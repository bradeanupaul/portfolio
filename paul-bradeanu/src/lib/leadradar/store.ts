import { randomUUID } from "node:crypto";
import { DEMO_BUSINESSES } from "@/lib/leadradar/demo-data";
import {
  getLeadRadarSecret,
  getLeadRadarSupabase,
  isLeadRadarSupabaseConfigured,
} from "@/lib/leadradar/supabase-server";
import type {
  Business,
  CreateBusinessInput,
  UpdateBusinessInput,
} from "@/lib/leadradar/types";

type DbBusinessRow = {
  id: string;
  name: string;
  industry: string | null;
  city: string | null;
  county: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  website_status?: string | null;
  crm_status: string;
  source: string | null;
  tags: string[] | null;
  score: number;
  data_confidence?: number | null;
  next_follow_up?: string | null;
  notes_preview?: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
};

const demoStore: { businesses: Business[] } = {
  businesses: structuredClone(DEMO_BUSINESSES),
};

function rowToBusiness(row: DbBusinessRow): Business {
  return {
    id: row.id,
    name: row.name,
    industry: row.industry,
    city: row.city,
    county: row.county,
    phone: row.phone,
    email: row.email,
    website: row.website,
    crmStatus: row.crm_status as Business["crmStatus"],
    source: row.source,
    tags: row.tags ?? [],
    score: row.score ?? 0,
    metadata: {
      ...(row.metadata ?? {}),
      websiteStatus: row.website_status ?? "UNKNOWN",
      dataConfidence: row.data_confidence ?? 50,
      nextFollowUp: row.next_follow_up ?? null,
      notesPreview: row.notes_preview ?? null,
    },
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toUpsertPayload(
  input: Partial<CreateBusinessInput> & { id?: string },
  existing?: Business,
): Record<string, unknown> {
  return {
    id: input.id ?? existing?.id ?? randomUUID(),
    name: input.name ?? existing?.name,
    industry: input.industry ?? existing?.industry ?? null,
    city: input.city ?? existing?.city ?? null,
    county: input.county ?? existing?.county ?? null,
    phone: input.phone ?? existing?.phone ?? null,
    email: input.email === "" ? null : (input.email ?? existing?.email ?? null),
    website: input.website ?? existing?.website ?? null,
    website_status:
      (existing?.metadata?.websiteStatus as string | undefined) ??
      (input.website || existing?.website ? "UNKNOWN" : "WEBSITE_NOT_FOUND"),
    crm_status: input.crmStatus ?? existing?.crmStatus ?? "nou",
    source: input.source ?? existing?.source ?? "manual",
    tags: input.tags ?? existing?.tags ?? [],
    score: input.score ?? existing?.score ?? 0,
    data_confidence:
      (existing?.metadata?.dataConfidence as number | undefined) ?? 50,
    next_follow_up:
      (existing?.metadata?.nextFollowUp as string | null | undefined) ?? null,
    notes_preview:
      (existing?.metadata?.notesPreview as string | null | undefined) ?? null,
    metadata: {
      ...(existing?.metadata ?? {}),
      ...(input.metadata ?? {}),
    },
  };
}

export function leadRadarStoreMode(): "demo" | "supabase" {
  return isLeadRadarSupabaseConfigured() ? "supabase" : "demo";
}

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const supabase = getLeadRadarSupabase();
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw error;
  return data as T;
}

export async function listBusinesses(): Promise<Business[]> {
  if (leadRadarStoreMode() === "demo") {
    return [...demoStore.businesses].sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt),
    );
  }
  const rows = await rpc<DbBusinessRow[] | null>("lr_list_businesses", {
    p_secret: getLeadRadarSecret(),
  });
  return (rows ?? []).map(rowToBusiness);
}

export async function getBusinessById(id: string): Promise<Business | null> {
  if (leadRadarStoreMode() === "demo") {
    return demoStore.businesses.find((b) => b.id === id) ?? null;
  }
  const row = await rpc<DbBusinessRow | null>("lr_get_business", {
    p_secret: getLeadRadarSecret(),
    p_id: id,
  });
  return row ? rowToBusiness(row) : null;
}

export async function createBusiness(
  input: CreateBusinessInput,
): Promise<Business> {
  const now = new Date().toISOString();
  if (leadRadarStoreMode() === "demo") {
    const item: Business = {
      id: randomUUID(),
      name: input.name,
      industry: input.industry ?? null,
      city: input.city ?? null,
      county: input.county ?? null,
      phone: input.phone ?? null,
      email: input.email === "" ? null : (input.email ?? null),
      website: input.website ?? null,
      crmStatus: input.crmStatus ?? "nou",
      source: input.source ?? "manual",
      tags: input.tags ?? [],
      score: input.score ?? 0,
      metadata: input.metadata ?? {},
      createdAt: now,
      updatedAt: now,
    };
    demoStore.businesses.unshift(item);
    return item;
  }
  const row = await rpc<DbBusinessRow>("lr_upsert_business", {
    p_secret: getLeadRadarSecret(),
    p_row: toUpsertPayload(input),
  });
  return rowToBusiness(row);
}

export async function updateBusiness(
  id: string,
  patch: UpdateBusinessInput,
): Promise<Business | null> {
  if (leadRadarStoreMode() === "demo") {
    const idx = demoStore.businesses.findIndex((b) => b.id === id);
    if (idx === -1) return null;
    const existing = demoStore.businesses[idx]!;
    const updated: Business = {
      ...existing,
      ...patch,
      email: patch.email === "" ? null : (patch.email ?? existing.email),
      metadata: {
        ...(existing.metadata ?? {}),
        ...(patch.metadata ?? {}),
      },
      updatedAt: new Date().toISOString(),
    };
    demoStore.businesses[idx] = updated;
    return updated;
  }
  const existing = await getBusinessById(id);
  if (!existing) return null;
  const row = await rpc<DbBusinessRow>("lr_upsert_business", {
    p_secret: getLeadRadarSecret(),
    p_row: toUpsertPayload({ ...patch, id }, existing),
  });
  return rowToBusiness(row);
}

export async function deleteBusiness(id: string): Promise<boolean> {
  if (leadRadarStoreMode() === "demo") {
    const before = demoStore.businesses.length;
    demoStore.businesses = demoStore.businesses.filter((b) => b.id !== id);
    return demoStore.businesses.length < before;
  }
  const row = await rpc<DbBusinessRow | null>("lr_delete_business", {
    p_secret: getLeadRadarSecret(),
    p_id: id,
  });
  return Boolean(row);
}

export async function deleteBusinesses(
  ids: string[],
): Promise<{ deleted: string[]; failed: string[] }> {
  const unique = [...new Set(ids.filter(Boolean))];
  const deleted: string[] = [];
  const failed: string[] = [];
  for (const id of unique) {
    try {
      const ok = await deleteBusiness(id);
      if (ok) deleted.push(id);
      else failed.push(id);
    } catch {
      failed.push(id);
    }
  }
  return { deleted, failed };
}

export type NoteRow = {
  id: string;
  business_id: string;
  body: string;
  pinned: boolean;
  created_by: string | null;
  created_at: string;
};

export type ActivityRow = {
  id: string;
  business_id: string;
  activity_type: string;
  summary: string;
  details: Record<string, unknown>;
  created_by: string | null;
  created_at: string;
};

export async function listNotes(businessId: string): Promise<NoteRow[]> {
  if (leadRadarStoreMode() === "demo") return [];
  const rows = await rpc<NoteRow[] | null>("lr_list_notes", {
    p_secret: getLeadRadarSecret(),
    p_business_id: businessId,
  });
  return rows ?? [];
}

export async function addNote(
  businessId: string,
  body: string,
  createdBy?: string,
): Promise<NoteRow> {
  if (leadRadarStoreMode() === "demo") {
    return {
      id: randomUUID(),
      business_id: businessId,
      body,
      pinned: false,
      created_by: createdBy ?? null,
      created_at: new Date().toISOString(),
    };
  }
  return rpc<NoteRow>("lr_add_note", {
    p_secret: getLeadRadarSecret(),
    p_business_id: businessId,
    p_body: body,
    p_created_by: createdBy ?? null,
  });
}

export async function listActivities(
  businessId: string,
): Promise<ActivityRow[]> {
  if (leadRadarStoreMode() === "demo") return [];
  const rows = await rpc<ActivityRow[] | null>("lr_list_activities", {
    p_secret: getLeadRadarSecret(),
    p_business_id: businessId,
  });
  return rows ?? [];
}

export async function addActivity(
  businessId: string,
  type: string,
  summary: string,
  createdBy?: string,
): Promise<ActivityRow> {
  if (leadRadarStoreMode() === "demo") {
    return {
      id: randomUUID(),
      business_id: businessId,
      activity_type: type,
      summary,
      details: {},
      created_by: createdBy ?? null,
      created_at: new Date().toISOString(),
    };
  }
  return rpc<ActivityRow>("lr_add_activity", {
    p_secret: getLeadRadarSecret(),
    p_business_id: businessId,
    p_type: type,
    p_summary: summary,
    p_created_by: createdBy ?? null,
    p_details: {},
  });
}

export async function seedDemoIfEmpty(): Promise<number> {
  if (leadRadarStoreMode() === "demo") return 0;
  const existing = await listBusinesses();
  if (existing.length > 0) return 0;
  let count = 0;
  for (const b of DEMO_BUSINESSES) {
    await rpc("lr_upsert_business", {
      p_secret: getLeadRadarSecret(),
      p_row: {
        id: b.id,
        name: b.name,
        industry: b.industry,
        city: b.city,
        county: b.county,
        phone: b.phone,
        email: b.email,
        website: b.website,
        website_status: b.website ? "VERIFIED_OFFICIAL_WEBSITE" : "WEBSITE_NOT_FOUND",
        crm_status: b.crmStatus,
        source: b.source,
        tags: b.tags,
        score: b.score,
        data_confidence: 70,
        metadata: { demo: true },
      },
    });
    count += 1;
  }
  return count;
}
