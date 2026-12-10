import { explanationsFor } from "@/lib/leadradar/outreach/arguments";
import type { OutreachContext } from "@/lib/leadradar/outreach/types";

function pick<T>(items: T[], seed: number): T {
  return items[Math.abs(seed) % items.length]!;
}

function seedFrom(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i += 1) h = (h * 31 + name.charCodeAt(i)) | 0;
  return h;
}

function formal(ctx: OutreachContext): boolean {
  if (ctx.settings.addressing === "formal") return true;
  if (ctx.settings.addressing === "informal") return false;
  // auto — default formal when uncertain
  return true;
}

function subjectPhrase(ctx: OutreachContext): string {
  const map: Record<string, string> = {
    hotel: "locația",
    hospitality: "locația",
    restaurant: "restaurantul",
    cafe: "cafeneaua",
    bar: "barul",
    salon: "salonul",
    dental: "cabinetul",
    clinic: "cabinetul",
    gym: "sala",
    auto: "service-ul",
    bakery: "patiseria",
    pharmacy: "farmacia",
    realestate: "agenția",
    construction: "firma",
    legal: "cabinetul",
    accounting: "cabinetul",
    education: "centrul",
    retail: "magazinul",
  };
  return map[ctx.industry] ?? "afacerea";
}

function yourOf(ctx: OutreachContext): string {
  return formal(ctx) ? "dumneavoastră" : "voastră";
}

function intro(ctx: OutreachContext, seed: number): string {
  const emoji =
    ctx.settings.includeEmoji &&
    !["dental", "clinic", "legal"].includes(ctx.industry)
      ? " 😊"
      : "";
  const variants = [
    `Bună ziua${emoji}!\n\nMă numesc Paul Brădeanu, sunt dezvoltator software și lucrez ca freelancer, realizând website-uri și aplicații web personalizate pentru diverse afaceri.`,
    `Bună ziua${emoji}!\n\nSunt Paul Brădeanu, dezvoltator software și freelancer. Mă ocup de realizarea de website-uri și aplicații web personalizate pentru afaceri.`,
    `Bună ziua${emoji}!\n\nSunt Paul Brădeanu, dezvoltator software independent, iar activitatea mea se concentrează pe realizarea de website-uri și aplicații adaptate nevoilor fiecărei afaceri.`,
  ];
  return pick(variants, seed);
}

function contextParagraph(ctx: OutreachContext, seed: number): string {
  const your = yourOf(ctx);
  const subject = subjectPhrase(ctx);
  const obs = ctx.verifiedObservations[0]?.text;

  if (ctx.websiteStatus === "WEBSITE_NOT_FOUND") {
    return pick(
      [
        `Am descoperit activitatea ${your} și am observat că nu am reușit să găsesc un website propriu de prezentare. M-am gândit că un astfel de site v-ar putea ajuta să puneți mai bine în valoare ceea ce oferiți.`,
        `Am descoperit ${subject} ${your} online și, din informațiile pe care le-am găsit, nu am reușit să identific un website dedicat. Cred că o prezentare proprie ar completa foarte bine imaginea afacerii.`,
      ],
      seed,
    );
  }

  if (ctx.websiteStatus === "WEBSITE_PERF_ISSUES") {
    return `Am descoperit activitatea ${your} și am analizat puțin website-ul actual. ${obs ?? "Am observat câteva aspecte care ar putea fi îmbunătățite, în special experiența pe telefon."} Cred că există potențial pentru o prezentare online mai plăcută și mai clară.`;
  }

  return pick(
    [
      `Am descoperit activitatea ${your} și am aruncat o privire asupra website-ului actual. Cred că există potențial pentru o prezentare online mai modernă, care să pună mai bine în valoare serviciile pe care le oferiți.`,
      `Am descoperit ${subject} ${your} și m-am gândit că o modernizare a website-ului ar putea oferi vizitatorilor o experiență mai clară, mai ales pe telefon.`,
    ],
    seed + 1,
  );
}

function benefitsParagraph(ctx: OutreachContext): string {
  const lines = explanationsFor(ctx.selectedArguments).slice(0, 3);
  if (lines.length === 0) {
    return "Consider că un website profesional transmite mai multă încredere celor care vă descoperă online și vă poate ajuta să prezentați mai clar serviciile.";
  }
  if (lines.length === 1) return lines[0]!;
  if (lines.length === 2) return `${lines[0]} ${lines[1]}`;
  return `${lines[0]} ${lines[1]} De asemenea, ${lines[2]!.charAt(0).toLowerCase()}${lines[2]!.slice(1)}`;
}

function pricingParagraph(ctx: OutreachContext, seed: number): string {
  if (!ctx.settings.includeAccessiblePricing) return "";
  const variants = [
    "În această perioadă îmi doresc să dezvolt noi colaborări, iar faptul că lucrez independent îmi permite să ofer prețuri accesibile, adaptate fiecărui proiect.",
    "Fiind freelancer și lucrând direct cu clienții, pot oferi prețuri destul de accesibile, în funcție de complexitatea proiectului.",
    "În prezent îmi extind portofoliul de colaborări, iar faptul că mă ocup personal de fiecare proiect îmi permite să ofer prețuri adaptate nevoilor fiecărei afaceri.",
    "Lucrez independent, fără structura de costuri a unei agenții, ceea ce îmi permite să ofer prețuri competitive pentru proiectele pe care le realizez.",
  ];
  return pick(variants, seed + 3);
}

function portfolioParagraph(ctx: OutreachContext, seed: number): string {
  if (!ctx.settings.includePortfolio) return "";
  const demoBlurb =
    ctx.demoUrl && ctx.settings.includeDemoLink
      ? ctx.demoLabel
        ? ` Am realizat inclusiv ${ctx.demoLabel}, pe care îl puteți găsi aici: ${ctx.demoUrl}.`
        : pick(
            [
              " Am și un exemplu demonstrativ dedicat acestui tip de afacere în portofoliu.",
              " Am realizat inclusiv un website demonstrativ relevant pentru acest tip de afacere, pe care îl puteți găsi în portofoliu.",
            ],
            seed,
          )
      : "";
  const intro = pick(
    [
      `Vă las aici portofoliul meu, unde puteți vedea mai multe exemple și stilul în care lucrez.${demoBlurb}`,
      `Vă las mai jos portofoliul meu, unde puteți vedea atât website-uri de prezentare, cât și proiecte cu funcționalități mai complexe.${demoBlurb}`,
    ],
    seed + 2,
  );
  const links = [
    ctx.portfolioUrl,
    ctx.demoUrl && ctx.settings.includeDemoLink && !ctx.demoLabel ? ctx.demoUrl : null,
  ]
    .filter(Boolean)
    .join("\n");
  return `${intro}\n\n${links}`;
}

function closing(ctx: OutreachContext, seed: number): string {
  const your = yourOf(ctx);
  const subject = subjectPhrase(ctx);
  const variants = [
    `Dacă vă place ceea ce fac și considerați că un astfel de website ar fi util și pentru ${subject} ${your}, mi-ar face plăcere să discutăm mai multe.\n\nO zi frumoasă!`,
    `Dacă aveți puțin timp, vă invit să aruncați o privire, iar dacă vi se pare interesant, poate povestim mai multe despre ce am putea realiza.\n\nO zi frumoasă!`,
    `Dacă vi se pare interesantă abordarea mea, mi-ar face plăcere să discutăm câteva idei potrivite pentru afacerea ${your}.\n\nO zi frumoasă!`,
  ];
  return pick(variants, seed + 5);
}

function trimToLength(text: string, maxWords: number): string {
  const words = text.split(/\s+/);
  if (words.length <= maxWords) return text;
  return `${words.slice(0, maxWords).join(" ").replace(/[,:;]$/, "")}…`;
}

export function generateDeterministicMessage(ctx: OutreachContext): string {
  const seed = seedFrom(ctx.businessName);
  const parts = [
    intro(ctx, seed),
    contextParagraph(ctx, seed),
    benefitsParagraph(ctx),
    pricingParagraph(ctx, seed),
    portfolioParagraph(ctx, seed),
    closing(ctx, seed),
  ].filter(Boolean);

  let text = parts.join("\n\n");

  if (ctx.settings.channel === "email") {
    const subject =
      ctx.websiteStatus === "WEBSITE_NOT_FOUND"
        ? `Website pentru ${ctx.businessType}`
        : `Modernizare website — ${ctx.businessName}`;
    text = `Subiect: ${subject}\n\n${text}`;
  }

  if (ctx.settings.channel === "call") {
    // Spoken adaptation — keep structure but strip email subject style
    text = text
      .replace(/^Subiect:.*\n\n/, "")
      .replace(ctx.portfolioUrl, "portofoliul meu, paulbradeanu.com")
      .replace(/\n{3,}/g, "\n\n");
  }

  const max =
    ctx.settings.length === "short"
      ? 120
      : ctx.settings.length === "detailed"
        ? 280
        : 210;
  const min =
    ctx.settings.length === "short"
      ? 80
      : ctx.settings.length === "detailed"
        ? 210
        : 140;

  const count = text.split(/\s+/).filter(Boolean).length;
  if (count > max) text = trimToLength(text, max);
  // If too short for standard/detailed, add a soft benefit line
  if (count < min && ctx.settings.length !== "short") {
    text = text.replace(
      /\n\nO zi frumoasă!/,
      `\n\nPe lângă partea de prezentare, un website propriu vă oferă control asupra imaginii afacerii și un canal direct de contact.\n\nO zi frumoasă!`,
    );
  }

  if (ctx.settings.customInstruction?.trim()) {
    // Instruction is for AI; deterministic ignores content commands beyond observation.
  }

  return text.trim();
}
