import {
  POPULAR_CITIES,
  ROMANIA_CITIES,
} from "@/lib/leadradar/romania-cities";

export type PlacesHit = {
  placeId: string;
  name: string;
  address: string | null;
  city: string | null;
  county: string | null;
  phone: string | null;
  website: string | null;
  mapsUrl: string | null;
  types: string[];
  rating: number | null;
  userRatingCount: number | null;
  photoName: string | null;
  photoUrl: string | null;
};

export type DiscoverPreset = {
  id: string;
  label: string;
  emoji: string;
  queries: string[]; // use {oras}
};

export const DISCOVER_PRESETS: DiscoverPreset[] = [
  {
    id: "restaurant",
    label: "Restaurante",
    emoji: "🍽️",
    queries: [
      "restaurant {oras}",
      "pizzerie {oras}",
      "bistro {oras}",
      "trattoria {oras}",
    ],
  },
  {
    id: "cafe",
    label: "Cafenele & coffee shop",
    emoji: "☕",
    queries: ["cafenea {oras}", "coffee shop {oras}", "patiserie {oras}"],
  },
  {
    id: "hotel",
    label: "Hoteluri & pensiuni",
    emoji: "🏨",
    queries: ["hotel {oras}", "pensiune {oras}", "apartament hotel {oras}"],
  },
  {
    id: "bar",
    label: "Baruri & pub-uri",
    emoji: "🍸",
    queries: ["bar {oras}", "pub {oras}", "wine bar {oras}"],
  },
  {
    id: "salon",
    label: "Saloane & beauty",
    emoji: "💇",
    queries: [
      "salon frizerie {oras}",
      "salon unghii {oras}",
      "salon coafor {oras}",
    ],
  },
  {
    id: "dental",
    label: "Stomatologie",
    emoji: "🦷",
    queries: [
      "cabinet stomatologic {oras}",
      "clinică dentară {oras}",
      "dentist {oras}",
    ],
  },
  {
    id: "clinic",
    label: "Clinici & medical",
    emoji: "🏥",
    queries: [
      "clinică medicală {oras}",
      "cabinet medical {oras}",
      "policlinică {oras}",
    ],
  },
  {
    id: "gym",
    label: "Fitness & sală",
    emoji: "🏋️",
    queries: ["sală fitness {oras}", "gym {oras}", "sala de sport {oras}"],
  },
  {
    id: "auto",
    label: "Service auto",
    emoji: "🚗",
    queries: [
      "service auto {oras}",
      "vulcanizare {oras}",
      "spălătorie auto {oras}",
    ],
  },
  {
    id: "bakery",
    label: "Patiserii & brutării",
    emoji: "🥐",
    queries: ["patiserie {oras}", "brutărie {oras}", "cofetărie {oras}"],
  },
  {
    id: "pharmacy",
    label: "Farmacii",
    emoji: "💊",
    queries: ["farmacie {oras}"],
  },
  {
    id: "realestate",
    label: "Imobiliare",
    emoji: "🏠",
    queries: [
      "agenție imobiliară {oras}",
      "imobiliare {oras}",
    ],
  },
  {
    id: "construction",
    label: "Construcții & renovări",
    emoji: "🧱",
    queries: [
      "firmă construcții {oras}",
      "renovări {oras}",
      "amenajări interioare {oras}",
    ],
  },
  {
    id: "legal",
    label: "Avocați & juridic",
    emoji: "⚖️",
    queries: ["cabinet avocat {oras}", "birou notarial {oras}"],
  },
  {
    id: "accounting",
    label: "Contabilitate",
    emoji: "📊",
    queries: ["cabinet contabilitate {oras}", "expert contabil {oras}"],
  },
  {
    id: "education",
    label: "Educație & cursuri",
    emoji: "📚",
    queries: [
      "afterschool {oras}",
      "centru de cursuri {oras}",
      "școală particulară {oras}",
    ],
  },
  {
    id: "retail",
    label: "Magazine & retail",
    emoji: "🛍️",
    queries: ["magazin {oras}", "butic {oras}"],
  },
  {
    id: "custom",
    label: "Căutare liberă",
    emoji: "🔎",
    queries: ["{query} {oras}"],
  },
];

/** @deprecated use ROMANIA_CITIES — kept as alias for popular chips */
export const DISCOVER_CITIES = POPULAR_CITIES;

export { ROMANIA_CITIES, POPULAR_CITIES };

function placesKey(): string {
  return process.env.GOOGLE_PLACES_API_KEY?.trim() ?? "";
}

export function isPlacesConfigured(): boolean {
  return placesKey().length > 8;
}

type GooglePhoto = {
  name?: string;
  widthPx?: number;
  heightPx?: number;
};

type GooglePlace = {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  websiteUri?: string;
  googleMapsUri?: string;
  types?: string[];
  rating?: number;
  userRatingCount?: number;
  photos?: GooglePhoto[];
  addressComponents?: Array<{
    longText?: string;
    shortText?: string;
    types?: string[];
  }>;
};

function pickComponent(place: GooglePlace, type: string): string | null {
  const hit = place.addressComponents?.find((c) => c.types?.includes(type));
  return hit?.longText ?? hit?.shortText ?? null;
}

function mapPlace(place: GooglePlace, fallbackCity: string): PlacesHit | null {
  const placeId = place.id?.replace(/^places\//, "") ?? "";
  const name = place.displayName?.text?.trim();
  if (!placeId || !name) return null;
  const city =
    pickComponent(place, "locality") ||
    pickComponent(place, "postal_town") ||
    fallbackCity ||
    null;
  const county =
    pickComponent(place, "administrative_area_level_1") ||
    pickComponent(place, "administrative_area_level_2");
  const photoName = place.photos?.[0]?.name ?? null;
  return {
    placeId,
    name,
    address: place.formattedAddress ?? null,
    city,
    county,
    phone:
      place.nationalPhoneNumber?.trim() ||
      place.internationalPhoneNumber?.trim() ||
      null,
    website: place.websiteUri?.trim() || null,
    mapsUrl: place.googleMapsUri ?? null,
    types: place.types ?? [],
    rating: typeof place.rating === "number" ? place.rating : null,
    userRatingCount:
      typeof place.userRatingCount === "number" ? place.userRatingCount : null,
    photoName,
    photoUrl: null,
  };
}

/** Resolve a Places photo resource name to a displayable URI (no API key in img src). */
export async function resolvePlacePhotoUrl(
  photoName: string,
  size = 480,
): Promise<string | null> {
  const key = placesKey();
  if (!key || !photoName) return null;
  try {
    const url = new URL(`https://places.googleapis.com/v1/${photoName}/media`);
    url.searchParams.set("maxHeightPx", String(size));
    url.searchParams.set("maxWidthPx", String(size));
    url.searchParams.set("skipHttpRedirect", "true");
    const res = await fetch(url.toString(), {
      headers: { "X-Goog-Api-Key": key },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { photoUri?: string };
    return json.photoUri ?? null;
  } catch {
    return null;
  }
}

async function attachPhotos(hits: PlacesHit[]): Promise<PlacesHit[]> {
  return Promise.all(
    hits.map(async (hit) => {
      if (!hit.photoName) return hit;
      const photoUrl = await resolvePlacePhotoUrl(hit.photoName, 480);
      return { ...hit, photoUrl };
    }),
  );
}

export async function searchPlacesText(
  textQuery: string,
  opts?: { pageSize?: number; pageToken?: string },
): Promise<{ hits: PlacesHit[]; nextPageToken: string | null; rawError?: string }> {
  const key = placesKey();
  if (!key) {
    return {
      hits: [],
      nextPageToken: null,
      rawError: "GOOGLE_PLACES_API_KEY lipsește",
    };
  }

  const cityGuess =
    ROMANIA_CITIES.find((c) =>
      textQuery.toLowerCase().includes(c.toLowerCase()),
    ) ?? "";

  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask":
        "places.id,places.displayName,places.formattedAddress,places.addressComponents,places.nationalPhoneNumber,places.internationalPhoneNumber,places.websiteUri,places.googleMapsUri,places.types,places.rating,places.userRatingCount,places.photos,nextPageToken",
    },
    body: JSON.stringify({
      textQuery,
      languageCode: "ro",
      regionCode: "RO",
      pageSize: Math.min(Math.max(opts?.pageSize ?? 15, 1), 20),
      ...(opts?.pageToken ? { pageToken: opts.pageToken } : {}),
    }),
  });

  const json = (await res.json()) as {
    places?: GooglePlace[];
    nextPageToken?: string;
    error?: { message?: string; status?: string };
  };

  if (!res.ok) {
    return {
      hits: [],
      nextPageToken: null,
      rawError: json.error?.message ?? `Places HTTP ${res.status}`,
    };
  }

  const base = (json.places ?? [])
    .map((p) => mapPlace(p, cityGuess))
    .filter((h): h is PlacesHit => Boolean(h));

  const hits = await attachPhotos(base);

  return {
    hits,
    nextPageToken: json.nextPageToken ?? null,
  };
}

/**
 * Places Text Search returns max 20/page. Keep paging until we hit
 * `target` unique place IDs or run out of pages (Google soft-caps ~3).
 */
export async function searchPlacesPaged(
  textQuery: string,
  opts?: { target?: number; maxPages?: number },
): Promise<{ hits: PlacesHit[]; pages: number; rawError?: string }> {
  const target = Math.min(Math.max(opts?.target ?? 40, 1), 60);
  const maxPages = Math.min(Math.max(opts?.maxPages ?? 3, 1), 3);
  const byId = new Map<string, PlacesHit>();
  let pageToken: string | undefined;
  let pages = 0;
  let rawError: string | undefined;

  while (pages < maxPages && byId.size < target) {
    const remaining = target - byId.size;
    const pageSize = Math.min(20, Math.max(remaining, 5));
    const result = await searchPlacesText(textQuery, {
      pageSize,
      pageToken,
    });
    pages += 1;

    if (result.rawError) {
      rawError = result.rawError;
      break;
    }

    for (const hit of result.hits) {
      if (!byId.has(hit.placeId)) byId.set(hit.placeId, hit);
    }

    if (!result.nextPageToken) break;
    pageToken = result.nextPageToken;
    await new Promise((r) => setTimeout(r, 350));
  }

  return {
    hits: [...byId.values()].slice(0, target),
    pages,
    rawError,
  };
}

export function buildQueries(input: {
  presetId: string;
  cities: string[];
  customQuery?: string;
}): string[] {
  const preset =
    DISCOVER_PRESETS.find((p) => p.id === input.presetId) ??
    DISCOVER_PRESETS[0]!;
  const cities = input.cities.length > 0 ? input.cities : ["Cluj-Napoca"];
  const out: string[] = [];
  for (const city of cities) {
    for (const template of preset.queries) {
      const q = template
        .replaceAll("{oras}", city)
        .replaceAll("{query}", (input.customQuery ?? "").trim() || "firmă");
      if (preset.id === "custom" && !(input.customQuery ?? "").trim()) continue;
      out.push(q);
    }
  }
  return out;
}

export function presetOptionLabel(preset: DiscoverPreset): string {
  return `${preset.emoji} ${preset.label}`;
}
