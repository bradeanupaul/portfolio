import { getSession } from "@/lib/leadradar/auth";
import {
  buildQueries,
  isPlacesConfigured,
  searchPlacesText,
  type PlacesHit,
} from "@/lib/leadradar/places";
import { createBusiness, listBusinesses } from "@/lib/leadradar/store";
import { z } from "zod";

export const instant = false;
export const maxDuration = 60;

const bodySchema = z.object({
  presetId: z.string().min(1).max(40),
  cities: z.array(z.string().min(1).max(80)).min(1).max(8),
  customQuery: z.string().max(120).optional(),
  importToCrm: z.boolean().optional().default(true),
  maxPerQuery: z.number().int().min(5).max(20).optional().default(12),
});

type SseEvent =
  | { type: "status"; message: string }
  | { type: "query_start"; query: string; index: number; total: number }
  | { type: "hit"; hit: PlacesHit; imported: boolean; skipped: boolean }
  | { type: "query_done"; query: string; found: number }
  | { type: "error"; message: string }
  | {
      type: "done";
      found: number;
      imported: number;
      skipped: number;
      queries: number;
    };

function encode(event: SseEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`;
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return new Response(
      JSON.stringify({ ok: false, message: "Neautentificat." }),
      { status: 401, headers: { "Content-Type": "application/json" } },
    );
  }

  if (!isPlacesConfigured()) {
    return new Response(
      JSON.stringify({
        ok: false,
        message: "GOOGLE_PLACES_API_KEY nu e setat pe Vercel.",
      }),
      { status: 503, headers: { "Content-Type": "application/json" } },
    );
  }

  let parsed;
  try {
    parsed = bodySchema.safeParse(await request.json());
  } catch {
    return new Response(
      JSON.stringify({ ok: false, message: "JSON invalid." }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }
  if (!parsed.success) {
    return new Response(
      JSON.stringify({ ok: false, message: "Filtre invalide." }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  const { presetId, cities, customQuery, importToCrm, maxPerQuery } =
    parsed.data;
  const queries = buildQueries({ presetId, cities, customQuery });
  if (queries.length === 0) {
    return new Response(
      JSON.stringify({
        ok: false,
        message: "Pentru căutare liberă, completează textul.",
      }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: SseEvent) => {
        controller.enqueue(new TextEncoder().encode(encode(event)));
      };

      let found = 0;
      let imported = 0;
      let skipped = 0;
      const seen = new Set<string>();

      try {
        send({
          type: "status",
          message: `Căutare live pe Google Places · ${queries.length} interogări`,
        });

        const existing = await listBusinesses();
        for (const b of existing) {
          const pid = b.metadata?.googlePlaceId;
          if (typeof pid === "string" && pid) seen.add(`id:${pid}`);
          seen.add(
            `name:${b.name.toLowerCase()}|${(b.city ?? "").toLowerCase()}`,
          );
        }

        for (let i = 0; i < queries.length; i += 1) {
          const query = queries[i]!;
          send({
            type: "query_start",
            query,
            index: i + 1,
            total: queries.length,
          });

          const result = await searchPlacesText(query, {
            pageSize: maxPerQuery,
          });

          if (result.rawError) {
            send({ type: "error", message: `${query}: ${result.rawError}` });
            send({ type: "query_done", query, found: 0 });
            continue;
          }

          let queryFound = 0;
          for (const hit of result.hits) {
            const idKey = `id:${hit.placeId}`;
            const nameKey = `name:${hit.name.toLowerCase()}|${(hit.city ?? "").toLowerCase()}`;
            if (seen.has(idKey) || seen.has(nameKey)) {
              skipped += 1;
              send({ type: "hit", hit, imported: false, skipped: true });
              continue;
            }

            seen.add(idKey);
            seen.add(nameKey);
            found += 1;
            queryFound += 1;

            let didImport = false;
            if (importToCrm) {
              try {
                const score = Math.min(
                  100,
                  Math.round(
                    (hit.rating ?? 3.5) * 12 +
                      Math.min(hit.userRatingCount ?? 0, 80) * 0.2 +
                      (hit.website ? 12 : 0) +
                      (hit.phone ? 8 : 0),
                  ),
                );
                await createBusiness({
                  name: hit.name,
                  industry: presetId === "custom" ? "general" : presetId,
                  city: hit.city ?? cities[0] ?? undefined,
                  county: hit.county ?? undefined,
                  phone: hit.phone ?? undefined,
                  website: hit.website ?? undefined,
                  crmStatus: "nou",
                  source: "google-places",
                  tags: [presetId, "places"],
                  score,
                  metadata: {
                    googlePlaceId: hit.placeId,
                    mapsUrl: hit.mapsUrl,
                    address: hit.address,
                    rating: hit.rating,
                    userRatingCount: hit.userRatingCount,
                    types: hit.types,
                    photoName: hit.photoName,
                    photoUrl: hit.photoUrl,
                  },
                });
                didImport = true;
                imported += 1;
              } catch {
                send({
                  type: "error",
                  message: `Nu am putut salva „${hit.name}” în CRM.`,
                });
              }
            }

            send({
              type: "hit",
              hit,
              imported: didImport,
              skipped: false,
            });
          }

          send({ type: "query_done", query, found: queryFound });
        }

        send({
          type: "done",
          found,
          imported,
          skipped,
          queries: queries.length,
        });
      } catch (err) {
        send({
          type: "error",
          message:
            err instanceof Error ? err.message : "Căutarea a eșuat pe server.",
        });
        send({
          type: "done",
          found,
          imported,
          skipped,
          queries: queries.length,
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
