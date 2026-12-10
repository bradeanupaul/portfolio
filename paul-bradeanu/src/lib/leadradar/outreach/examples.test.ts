import { prepareOutreach, generateFallbackOutreach } from "@/lib/leadradar/outreach";
import type { Business } from "@/lib/leadradar/types";

function fakeLead(partial: Partial<Business> & Pick<Business, "name">): Business {
  const now = new Date().toISOString();
  return {
    id: "00000000-0000-4000-8000-000000000001",
    name: partial.name,
    industry: partial.industry ?? "hotel",
    city: partial.city ?? "Brașov",
    county: null,
    phone: partial.phone ?? "0744000000",
    email: null,
    website: partial.website ?? null,
    crmStatus: "nou",
    source: "test",
    tags: [],
    score: partial.score ?? 80,
    metadata: partial.metadata ?? {},
    createdAt: now,
    updatedAt: now,
  };
}

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

const cases = [
  {
    title: "Cabină fără website",
    lead: fakeLead({
      name: "Cabana Bradul",
      industry: "hotel",
      website: null,
    }),
  },
  {
    title: "Hotel cu site (modernizare)",
    lead: fakeLead({
      name: "Hotel Carpați",
      industry: "hotel",
      website: "https://hotel-carpatti.example",
    }),
  },
  {
    title: "Pensiune cu performanță slabă",
    lead: fakeLead({
      name: "Pensiunea Poiana",
      industry: "hotel",
      website: "https://poiana.example",
      metadata: {
        pagespeed: { scores: { performance: 28, seo: 41 } },
      },
    }),
  },
  {
    title: "Restaurant fără website",
    lead: fakeLead({
      name: "Restaurant Valea",
      industry: "restaurant",
      website: null,
    }),
  },
  {
    title: "Cabinet stomatologic",
    lead: fakeLead({
      name: "Dental Smile",
      industry: "dental",
      website: null,
    }),
  },
];

for (const c of cases) {
  const ctx = prepareOutreach(c.lead, {
    length: "standard",
    useAi: false,
    includePortfolio: true,
    includeAccessiblePricing: true,
  });
  const out = generateFallbackOutreach(ctx);
  assert(out.text.includes("Paul Brădeanu"), `${c.title}: missing name`);
  assert(/paulbradeanu\.com/i.test(out.text), `${c.title}: missing portfolio`);
  assert(
    /(accesibil|independent|freelancer|colaborări)/i.test(out.text),
    `${c.title}: missing pricing angle`,
  );
  assert(!/student|masterand|facultate|LeadRadar/i.test(out.text), `${c.title}: banned`);
  const words = out.text.split(/\s+/).filter(Boolean).length;
  assert(words >= 90, `${c.title}: too short (${words})`);
  console.log(`OK · ${c.title} · ${words} cuvinte\n---\n${out.text}\n`);
}

console.log("All outreach deterministic examples passed.");
