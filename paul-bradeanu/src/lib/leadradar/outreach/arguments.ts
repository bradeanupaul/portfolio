import type {
  ArgumentId,
  WebsiteStatus,
} from "@/lib/leadradar/outreach/types";

export type CommercialArgument = {
  id: ArgumentId;
  industries: string[] | "*";
  statuses: WebsiteStatus[] | "*";
  weight: number;
  explanationRo: string;
  prohibitedClaims: string[];
};

export const ARGUMENT_CATALOG: CommercialArgument[] = [
  {
    id: "PROFESSIONAL_TRUST",
    industries: "*",
    statuses: "*",
    weight: 90,
    explanationRo:
      "Un website profesional transmite mai multă încredere celor care vă descoperă online.",
    prohibitedClaims: ["lipsă de încredere", "nu sunteți credibili"],
  },
  {
    id: "BRAND_DIFFERENTIATION",
    industries: ["hotel", "hospitality", "restaurant", "cafe", "salon", "wedding"],
    statuses: "*",
    weight: 82,
    explanationRo:
      "Într-un domeniu în care oamenii compară mai multe opțiuni, o prezentare online profesională vă poate ajuta să ieșiți în evidență.",
    prohibitedClaims: [],
  },
  {
    id: "GOOGLE_DISCOVERABILITY",
    industries: "*",
    statuses: "*",
    weight: 78,
    explanationRo:
      "Un website bine construit și optimizat v-ar putea ajuta să fiți mai ușor de găsit pe Google de persoanele care caută servicii similare.",
    prohibitedClaims: ["prima pagină", "poziția 1", "garanție trafic"],
  },
  {
    id: "INDEPENDENT_ONLINE_PRESENCE",
    industries: "*",
    statuses: [
      "WEBSITE_NOT_FOUND",
      "SOCIAL_PRIMARY",
      "BOOKING_PLATFORM_PRIMARY",
      "WEBSITE_NO_BOOKING",
    ],
    weight: 76,
    explanationRo:
      "Un website propriu vă oferă control asupra prezentării afacerii, independent de platformele pe care le folosiți deja.",
    prohibitedClaims: ["renunțați la Booking", "renunțați la Instagram"],
  },
  {
    id: "DIRECT_BOOKINGS",
    industries: ["hotel", "hospitality", "restaurant", "cafe"],
    statuses: [
      "WEBSITE_NOT_FOUND",
      "WEBSITE_NO_BOOKING",
      "BOOKING_PLATFORM_PRIMARY",
      "WEBSITE_MODERNIZE",
    ],
    weight: 88,
    explanationRo:
      "Un website propriu vă poate oferi un canal pentru rezervări sau solicitări directe, fără să treceți întotdeauna prin intermediari.",
    prohibitedClaims: ["eliminați toate comisioanele"],
  },
  {
    id: "REDUCED_INTERMEDIARY_COMMISSIONS",
    industries: ["hotel", "hospitality", "restaurant", "cafe"],
    statuses: [
      "WEBSITE_NOT_FOUND",
      "WEBSITE_NO_BOOKING",
      "BOOKING_PLATFORM_PRIMARY",
      "WEBSITE_MODERNIZE",
    ],
    weight: 84,
    explanationRo:
      "Rezervările sau comenzile obținute direct prin website pot reduce dependența de platformele care percep comisioane.",
    prohibitedClaims: ["% comision", "economisiți X"],
  },
  {
    id: "SOCIAL_MEDIA_COMPLEMENT",
    industries: "*",
    statuses: ["SOCIAL_PRIMARY", "WEBSITE_NOT_FOUND", "WEBSITE_UNCERTAIN"],
    weight: 70,
    explanationRo:
      "Un website propriu poate completa prezența de pe rețelele sociale, oferind un loc clar cu toate informațiile importante.",
    prohibitedClaims: ["renunțați la Instagram"],
  },
  {
    id: "MOBILE_EXPERIENCE",
    industries: "*",
    statuses: ["WEBSITE_PERF_ISSUES", "WEBSITE_MODERNIZE"],
    weight: 80,
    explanationRo:
      "Mulți vizitatori intră de pe telefon; o experiență rapidă și clară pe mobil face informațiile mai ușor de citit.",
    prohibitedClaims: [],
  },
  {
    id: "WEBSITE_PERFORMANCE",
    industries: "*",
    statuses: ["WEBSITE_PERF_ISSUES"],
    weight: 75,
    explanationRo:
      "Îmbunătățirea vitezei de încărcare poate face navigarea mai plăcută, mai ales pe telefon.",
    prohibitedClaims: ["scor PageSpeed exact"],
  },
  {
    id: "TECHNICAL_SEO",
    industries: "*",
    statuses: ["WEBSITE_PERF_ISSUES", "WEBSITE_MODERNIZE"],
    weight: 72,
    explanationRo:
      "Optimizarea pentru căutări poate contribui la vizibilitatea în căutările relevante, fără a garanta poziții.",
    prohibitedClaims: ["prima pagină", "top Google"],
  },
  {
    id: "PHOTOGRAPHY_PRESENTATION",
    industries: ["hotel", "hospitality", "restaurant", "cafe", "salon", "wedding"],
    statuses: "*",
    weight: 68,
    explanationRo:
      "Un website vă permite să prezentați atmosfera și fotografiile într-un mod organizat, care reflectă mai bine calitatea serviciilor.",
    prohibitedClaims: [],
  },
  {
    id: "CLEAR_SERVICE_INFORMATION",
    industries: ["dental", "clinic", "legal", "accounting", "salon", "auto"],
    statuses: "*",
    weight: 85,
    explanationRo:
      "Un website clar ajută potențialii clienți să înțeleagă serviciile și să găsească rapid informațiile de care au nevoie.",
    prohibitedClaims: [],
  },
  {
    id: "DIRECT_CONTACT",
    industries: "*",
    statuses: ["WEBSITE_NOT_FOUND", "SOCIAL_PRIMARY", "WEBSITE_UNCERTAIN"],
    weight: 65,
    explanationRo:
      "Un website face contactul mai simplu: telefon, formular sau mesaj, într-un singur loc.",
    prohibitedClaims: [],
  },
  {
    id: "ONLINE_APPOINTMENTS",
    industries: ["dental", "clinic", "salon", "auto", "gym"],
    statuses: "*",
    weight: 80,
    explanationRo:
      "Programările online pe site reduc mesajele repetitive și fac agenda mai ușor de gestionat.",
    prohibitedClaims: [],
  },
  {
    id: "DIGITAL_MENU",
    industries: ["restaurant", "cafe", "bakery", "bar"],
    statuses: ["WEBSITE_NOT_FOUND", "WEBSITE_MODERNIZE", "SOCIAL_PRIMARY"],
    weight: 86,
    explanationRo:
      "Un meniu clar pe website ajută clienții să descopere oferta înainte să sune sau să treacă pe la locație.",
    prohibitedClaims: [],
  },
  {
    id: "DIRECT_ORDERING",
    industries: ["restaurant", "cafe", "bakery"],
    statuses: [
      "WEBSITE_NOT_FOUND",
      "WEBSITE_NO_BOOKING",
      "BOOKING_PLATFORM_PRIMARY",
    ],
    weight: 74,
    explanationRo:
      "Pentru comenzile pe care le puteți gestiona direct, un website poate reduce dependența de platformele intermediare.",
    prohibitedClaims: ["eliminați Glovo"],
  },
  {
    id: "PROPERTY_LISTINGS",
    industries: ["realestate"],
    statuses: "*",
    weight: 88,
    explanationRo:
      "Un website cu listări clare vă ajută să prezentați proprietățile și să primiți solicitări directe.",
    prohibitedClaims: [],
  },
  {
    id: "PROJECT_PORTFOLIO",
    industries: ["construction", "furniture", "salon", "tattoo"],
    statuses: "*",
    weight: 84,
    explanationRo:
      "Un portofoliu de proiecte pe site arată munca anterioară și crește încrederea înainte de o discuție.",
    prohibitedClaims: [],
  },
  {
    id: "QUOTATION_REQUESTS",
    industries: ["construction", "furniture", "legal", "accounting", "auto"],
    statuses: "*",
    weight: 70,
    explanationRo:
      "Un formular de solicitare ofertă pe site filtrează lead-urile și reduce telefoanele necalificate.",
    prohibitedClaims: [],
  },
];

function industryMatch(arg: CommercialArgument, industry: string): boolean {
  if (arg.industries === "*") return true;
  return arg.industries.includes(industry);
}

function statusMatch(arg: CommercialArgument, status: WebsiteStatus): boolean {
  if (arg.statuses === "*") return true;
  return arg.statuses.includes(status);
}

export function selectArguments(input: {
  industry: string;
  websiteStatus: WebsiteStatus;
  limit?: number;
  forced?: ArgumentId[];
  excluded?: ArgumentId[];
}): ArgumentId[] {
  const limit = input.limit ?? 3;
  const excluded = new Set(input.excluded ?? []);
  if (input.forced?.length) {
    return input.forced.filter((id) => !excluded.has(id)).slice(0, limit);
  }

  const ranked = ARGUMENT_CATALOG.filter(
    (a) =>
      !excluded.has(a.id) &&
      industryMatch(a, input.industry) &&
      statusMatch(a, input.websiteStatus),
  ).sort((a, b) => b.weight - a.weight);

  const picked: ArgumentId[] = [];
  for (const arg of ranked) {
    if (picked.includes(arg.id)) continue;
    picked.push(arg.id);
    if (picked.length >= limit) break;
  }
  return picked;
}

export function explanationsFor(ids: ArgumentId[]): string[] {
  return ids
    .map((id) => ARGUMENT_CATALOG.find((a) => a.id === id)?.explanationRo)
    .filter((x): x is string => Boolean(x));
}
