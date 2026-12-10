import { getSession } from "@/lib/leadradar/auth";
import {
  isPageSpeedConfigured,
  runPageSpeed,
  type PageSpeedResult,
} from "@/lib/leadradar/pagespeed";
import {
  buildQueries,
  isPlacesConfigured,
  searchPlacesText,
  type PlacesHit,
} from "@/lib/leadradar/places";
import { normalizeWebsiteUrl } from "@/lib/leadradar/phone";
import {
  computeOpportunityScore,
  hasUsableContact,
} from "@/lib/leadradar/scoring";
import { createBusiness, listBusinesses } from "@/lib/leadradar/store";
import { z } from "zod";

export const instant = false;
export const maxDuration = 300;

const PSI_CONCURRENCY = 4;

const bodySchema = z.object({
  presetId: z.string().min(1).max(40),
  cities: z.array(z.string().min(1).max(80)).min(1).max(8),
  customQuery: z.string().max(120).optional(),
  importToCrm: z.boolean().optional().default(true),
  maxPerQuery: z.number().int().min(5).max(20).optional().default(10),
});

type SseEvent =
  | { type: "status"; message: string; stage?: string }
  | { type: "query_start"; query: string; index: number; total: number }
  | {
      type: "hit";
      hit: PlacesHit;
      imported: boolean;
      skipped: boolean;
      ignored?: boolean;
      reason?: string;
      score?: number;
      pagespeed?: PageSpeedResult | null;
    }
  | { type: "query_done"; query: string; found: number }
  | { type: "error"; message: string }
  | {
      type: "done";
      found: number;
      imported: number;
      skipped: number;
      ignored: number;
      queries: number;
    };

function encode(event: SseEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`;
}

async function mapPool<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  async function run() {
    while (next < items.length) {
      const i = next;
      next += 1;
      results[i] = await worker(items[i]!, i);
    }
  }
  const runners = Array.from(
    { length: Math.min(concurrency, Math.max(items.length, 1)) },
    () => run(),
  );
  await Promise.all(runners);
  return results;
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

  const psiReady = isPageSpeedConfigured();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: SseEvent) => {
        controller.enqueue(new TextEncoder().encode(encode(event)));
      };

      let found = 0;
      let imported = 0;
      let skipped = 0;
      let ignored = 0;
      const seen = new Set<string>();

      async function finalizeHit(hit: PlacesHit, pagespeed: PageSpeedResult | null) {
        const site = normalizeWebsiteUrl(hit.website);
        const score = computeOpportunityScore({
          hasWebsite: Boolean(site),
          rating: hit.rating,
          reviewCount: hit.userRatingCount,
          pagespeed: pagespeed && !pagespeed.rawError ? pagespeed.scores : null,
        });

        let didImport = false;
        if (importToCrm) {
          try {
            await createBusiness({
              name: hit.name,
              industry: presetId === "custom" ? "general" : presetId,
              city: hit.city ?? cities[0] ?? undefined,
              county: hit.county ?? undefined,
              phone: hit.phone ?? undefined,
              website: hit.website ?? undefined,
              crmStatus: "nou",
              source: "google-places",
              tags: [
                presetId,
                "places",
                site ? "has-site" : "no-site",
                `opp-${score}`,
              ],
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
                opportunity: {
                  noWebsite: !site,
                  scoredAt: new Date().toISOString(),
                },
                ...(pagespeed && !pagespeed.rawError
                  ? {
                      pagespeed: {
                        ...pagespeed,
                        checkedAt: new Date().toISOString(),
                        checkedBy: "discover",
                      },
                    }
                  : {}),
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
          score,
          pagespeed: pagespeed && !pagespeed.rawError ? pagespeed : null,
        });
      }

      try {
        send({
          type: "status",
          stage: "boot",
          message: `Pornesc ${queries.length} interogări pe Google Places`,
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

          const queue: PlacesHit[] = [];
          let queryFound = 0;

          for (const hit of result.hits) {
            const idKey = `id:${hit.placeId}`;
            const nameKey = `name:${hit.name.toLowerCase()}|${(hit.city ?? "").toLowerCase()}`;
            if (seen.has(idKey) || seen.has(nameKey)) {
              skipped += 1;
              send({
                type: "hit",
                hit,
                imported: false,
                skipped: true,
                reason: "duplicat",
              });
              continue;
            }

            if (!hasUsableContact(hit)) {
              ignored += 1;
              send({
                type: "hit",
                hit,
                imported: false,
                skipped: false,
                ignored: true,
                reason: "fără contact",
              });
              continue;
            }

            seen.add(idKey);
            seen.add(nameKey);
            found += 1;
            queryFound += 1;
            queue.push(hit);
          }

          const withoutSite = queue.filter((h) => !normalizeWebsiteUrl(h.website));
          const withSite = queue.filter((h) => Boolean(normalizeWebsiteUrl(h.website)));

          for (const hit of withoutSite) {
            await finalizeHit(hit, null);
          }

          if (withSite.length > 0) {
            if (psiReady) {
              send({
                type: "status",
                stage: "pagespeed",
                message: `Audit paralel pe ${withSite.length} site-uri (×${Math.min(PSI_CONCURRENCY, withSite.length)})`,
              });
              await mapPool(withSite, PSI_CONCURRENCY, async (hit) => {
                send({
                  type: "status",
                  stage: "pagespeed",
                  message: `Măsor viteza · ${hit.name}`,
                });
                const site = normalizeWebsiteUrl(hit.website)!;
                const pagespeed = await runPageSpeed(site, "mobile");
                if (pagespeed.rawError) {
                  send({
                    type: "error",
                    message: `Audit „${hit.name}”: ${pagespeed.rawError}`,
                  });
                }
                await finalizeHit(hit, pagespeed);
              });
            } else {
              send({
                type: "status",
                stage: "pagespeed",
                message: "Audit indisponibil — scor fără PageSpeed",
              });
              for (const hit of withSite) {
                await finalizeHit(hit, null);
              }
            }
          }

          send({ type: "query_done", query, found: queryFound });
        }

        send({
          type: "done",
          found,
          imported,
          skipped,
          ignored,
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
          ignored,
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
