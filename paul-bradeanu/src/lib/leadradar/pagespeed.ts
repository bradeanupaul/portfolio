export type PageSpeedScores = {
  performance: number | null;
  accessibility: number | null;
  bestPractices: number | null;
  seo: number | null;
};

export type PageSpeedResult = {
  url: string;
  strategy: "mobile" | "desktop";
  scores: PageSpeedScores;
  fetchTime: string | null;
  lighthouseVersion: string | null;
  rawError?: string;
};

function pagespeedKey(): string {
  return (
    process.env.PAGESPEED_API_KEY?.trim() ||
    process.env.GOOGLE_PLACES_API_KEY?.trim() ||
    ""
  );
}

export function isPageSpeedConfigured(): boolean {
  return pagespeedKey().length > 8;
}

function categoryScore(
  categories: Record<string, { score?: number | null }> | undefined,
  key: string,
): number | null {
  const score = categories?.[key]?.score;
  if (typeof score !== "number" || Number.isNaN(score)) return null;
  return Math.round(score * 100);
}

export async function runPageSpeed(
  url: string,
  strategy: "mobile" | "desktop" = "mobile",
): Promise<PageSpeedResult> {
  const key = pagespeedKey();
  if (!key) {
    return {
      url,
      strategy,
      scores: {
        performance: null,
        accessibility: null,
        bestPractices: null,
        seo: null,
      },
      fetchTime: null,
      lighthouseVersion: null,
      rawError: "PAGESPEED_API_KEY lipsește pe server.",
    };
  }

  const endpoint = new URL(
    "https://www.googleapis.com/pagespeedonline/v5/runPagespeed",
  );
  endpoint.searchParams.set("url", url);
  endpoint.searchParams.set("strategy", strategy);
  endpoint.searchParams.set("category", "performance");
  endpoint.searchParams.append("category", "accessibility");
  endpoint.searchParams.append("category", "best-practices");
  endpoint.searchParams.append("category", "seo");
  endpoint.searchParams.set("key", key);

  const res = await fetch(endpoint.toString(), { method: "GET" });
  const json = (await res.json()) as {
    error?: { message?: string };
    lighthouseResult?: {
      categories?: Record<string, { score?: number | null }>;
      fetchTime?: string;
      lighthouseVersion?: string;
    };
  };

  if (!res.ok) {
    return {
      url,
      strategy,
      scores: {
        performance: null,
        accessibility: null,
        bestPractices: null,
        seo: null,
      },
      fetchTime: null,
      lighthouseVersion: null,
      rawError: json.error?.message ?? `PageSpeed HTTP ${res.status}`,
    };
  }

  const cats = json.lighthouseResult?.categories;
  return {
    url,
    strategy,
    scores: {
      performance: categoryScore(cats, "performance"),
      accessibility: categoryScore(cats, "accessibility"),
      bestPractices: categoryScore(cats, "best-practices"),
      seo: categoryScore(cats, "seo"),
    },
    fetchTime: json.lighthouseResult?.fetchTime ?? null,
    lighthouseVersion: json.lighthouseResult?.lighthouseVersion ?? null,
  };
}
