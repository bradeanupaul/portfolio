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
};

export type DiscoverPreset = {
  id: string;
  label: string;
  queries: string[]; // use {oras}
};

export const DISCOVER_PRESETS: DiscoverPreset[] = [
  {
    id: "restaurant",
    label: "Restaurante",
    queries: ["restaurant {oras}", "pizzerie {oras}"],
  },
  {
    id: "cafe",
    label: "Cafenele & coffee shop",
    queries: ["cafenea {oras}", "coffee shop {oras}"],
  },
  {
    id: "hotel",
    label: "Hoteluri & pensiuni",
    queries: ["hotel {oras}", "pensiune {oras}"],
  },
  {
    id: "bar",
    label: "Baruri & pub-uri",
    queries: ["bar {oras}", "pub {oras}"],
  },
  {
    id: "salon",
    label: "Salowane & beauty",
    queries: ["salon frizerie {oras}", "salon unghii {oras}"],
  },
  {
    id: "custom",
    label: "Căutare liberă",
    queries: ["{query} {oras}"],
  },
];

export const DISCOVER_CITIES = [
  "Cluj-Napoca",
  "București",
  "Timișoara",
  "Iași",
  "Brașov",
  "Constanța",
  "Sibiu",
  "Oradea",
  "Craiova",
  "Arad",
  "Ploiești",
  "Târgu Mureș",
  "Baia Mare",
  "Suceava",
  "Galați",
] as const;

function placesKey(): string {
  return process.env.GOOGLE_PLACES_API_KEY?.trim() ?? "";
}

export function isPlacesConfigured(): boolean {
  return placesKey().length > 8;
}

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
  addressComponents?: Array<{
    longText?: string;
    shortText?: string;
    types?: string[];
  }>;
};

function pickComponent(
  place: GooglePlace,
  type: string,
): string | null {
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
  return {
    placeId,
    name,
    address: place.formattedAddress ?? null,
    city,
    county,
    phone:
      place.nationalPhoneNumber ?? place.internationalPhoneNumber ?? null,
    website: place.websiteUri ?? null,
    mapsUrl: place.googleMapsUri ?? null,
    types: place.types ?? [],
    rating: typeof place.rating === "number" ? place.rating : null,
    userRatingCount:
      typeof place.userRatingCount === "number" ? place.userRatingCount : null,
  };
}

export async function searchPlacesText(
  textQuery: string,
  opts?: { pageSize?: number; pageToken?: string },
): Promise<{ hits: PlacesHit[]; nextPageToken: string | null; rawError?: string }> {
  const key = placesKey();
  if (!key) {
    return { hits: [], nextPageToken: null, rawError: "GOOGLE_PLACES_API_KEY lipsește" };
  }

  const cityGuess =
    DISCOVER_CITIES.find((c) =>
      textQuery.toLowerCase().includes(c.toLowerCase()),
    ) ?? "";

  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask":
        "places.id,places.displayName,places.formattedAddress,places.addressComponents,places.nationalPhoneNumber,places.internationalPhoneNumber,places.websiteUri,places.googleMapsUri,places.types,places.rating,places.userRatingCount,nextPageToken",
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
      rawError:
        json.error?.message ??
        `Places HTTP ${res.status}`,
    };
  }

  const hits = (json.places ?? [])
    .map((p) => mapPlace(p, cityGuess))
    .filter((h): h is PlacesHit => Boolean(h));

  return {
    hits,
    nextPageToken: json.nextPageToken ?? null,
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
