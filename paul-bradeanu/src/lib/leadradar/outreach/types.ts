export type OutreachChannel = "whatsapp" | "email" | "call";

export type MessageLength = "short" | "standard" | "detailed";
export type MessageTone =
  | "friendly_professional"
  | "professional"
  | "relaxed"
  | "formal";
export type Addressing = "auto" | "formal" | "informal";
export type MessageType =
  | "initial_introduction"
  | "no_website"
  | "modernization"
  | "audit_based"
  | "direct_booking"
  | "follow_up"
  | "offer_intro";

export type WebsiteStatus =
  | "WEBSITE_NOT_FOUND"
  | "WEBSITE_OK"
  | "WEBSITE_MODERNIZE"
  | "WEBSITE_PERF_ISSUES"
  | "WEBSITE_NO_BOOKING"
  | "SOCIAL_PRIMARY"
  | "BOOKING_PLATFORM_PRIMARY"
  | "WEBSITE_EXCELLENT"
  | "WEBSITE_UNCERTAIN";

export type ArgumentId =
  | "PROFESSIONAL_TRUST"
  | "BRAND_DIFFERENTIATION"
  | "GOOGLE_DISCOVERABILITY"
  | "INDEPENDENT_ONLINE_PRESENCE"
  | "DIRECT_BOOKINGS"
  | "REDUCED_INTERMEDIARY_COMMISSIONS"
  | "SOCIAL_MEDIA_COMPLEMENT"
  | "MOBILE_EXPERIENCE"
  | "WEBSITE_PERFORMANCE"
  | "TECHNICAL_SEO"
  | "PHOTOGRAPHY_PRESENTATION"
  | "CLEAR_SERVICE_INFORMATION"
  | "DIRECT_CONTACT"
  | "ONLINE_APPOINTMENTS"
  | "DIGITAL_MENU"
  | "DIRECT_ORDERING"
  | "PROPERTY_LISTINGS"
  | "PROJECT_PORTFOLIO"
  | "QUOTATION_REQUESTS";

export type OutreachSettings = {
  channel: OutreachChannel;
  length: MessageLength;
  tone: MessageTone;
  addressing: Addressing;
  messageType: MessageType;
  includeAccessiblePricing: boolean;
  includeIndependentNote: boolean;
  includePortfolio: boolean;
  includeDemoLink: boolean;
  includeEmoji: boolean;
  includeTechnicalMetrics: boolean;
  includeConcretePrices: boolean;
  selectedArguments?: ArgumentId[];
  customObservation?: string;
  customInstruction?: string;
  excludedArguments?: ArgumentId[];
  useAi: boolean;
};

export type VerifiedObservation = {
  id: string;
  text: string;
};

export type OutreachContext = {
  businessName: string;
  industry: string;
  businessType: string;
  city: string | null;
  websiteStatus: WebsiteStatus;
  websiteConfidence: "high" | "medium" | "low";
  websiteUrl: string | null;
  verifiedObservations: VerifiedObservation[];
  verifiedPlatforms: string[];
  selectedArguments: ArgumentId[];
  psi?: {
    performance?: number | null;
    seo?: number | null;
  };
  settings: OutreachSettings;
  portfolioUrl: string;
  demoUrl: string | null;
  /** Short Romanian phrase describing the recommended portfolio demo */
  demoLabel: string | null;
};

export const DEFAULT_OUTREACH_SETTINGS: OutreachSettings = {
  channel: "whatsapp",
  length: "standard",
  tone: "friendly_professional",
  addressing: "auto",
  messageType: "initial_introduction",
  includeAccessiblePricing: true,
  includeIndependentNote: true,
  includePortfolio: true,
  includeDemoLink: false,
  includeEmoji: false,
  includeTechnicalMetrics: false,
  includeConcretePrices: false,
  useAi: true,
};

export const PORTFOLIO_URL = "https://www.paulbradeanu.com/";

export type PortfolioDemo = {
  url: string;
  /** Used in outreach copy when “Include demo relevant” is on */
  blurb: string;
};

/** Live demos on paulbradeanu.com — pick by lead industry. */
export const PORTFOLIO_DEMOS = {
  bellaNotte: {
    url: "https://www.paulbradeanu.com/bella-notte",
    blurb:
      "un website demonstrativ de restaurant (Bella Notte), cu meniu și rezervări online",
  },
  veltra: {
    url: "https://www.paulbradeanu.com/veltra",
    blurb:
      "un website demonstrativ pentru unități de cazare (VELTRA), cu prezentare pe etaje și rezervări pe camere",
  },
  aureliaEstates: {
    url: "https://www.paulbradeanu.com/aurelia-estates",
    blurb:
      "un website demonstrativ de agenție imobiliară (Aurelia Estates), cu listări și programare vizionare",
  },
  elanSkin: {
    url: "https://www.paulbradeanu.com/elan-skin",
    blurb:
      "un website demonstrativ de e-commerce beauty (ÉLAN Skin), cu catalog și checkout",
  },
  vantaInk: {
    url: "https://www.paulbradeanu.com/vanta-ink",
    blurb:
      "un website demonstrativ de studio tattoo (VANTA INK), cu portofoliu și programare consultație",
  },
  kernAutomotive: {
    url: "https://www.paulbradeanu.com/kern-automotive",
    blurb:
      "un website demonstrativ pentru service auto (KERN Automotive), cu prezentare de servicii",
  },
} as const satisfies Record<string, PortfolioDemo>;

/**
 * Industry id (discover / lead.industry) → portfolio demo.
 * Bars/pubs/cafes/bakeries → Bella Notte; hotels → Veltra; etc.
 */
export const DEMO_BY_INDUSTRY: Record<string, PortfolioDemo> = {
  hotel: PORTFOLIO_DEMOS.veltra,
  hospitality: PORTFOLIO_DEMOS.veltra,
  restaurant: PORTFOLIO_DEMOS.bellaNotte,
  bar: PORTFOLIO_DEMOS.bellaNotte,
  cafe: PORTFOLIO_DEMOS.bellaNotte,
  bakery: PORTFOLIO_DEMOS.bellaNotte,
  salon: PORTFOLIO_DEMOS.elanSkin,
  retail: PORTFOLIO_DEMOS.elanSkin,
  realestate: PORTFOLIO_DEMOS.aureliaEstates,
  auto: PORTFOLIO_DEMOS.kernAutomotive,
  tattoo: PORTFOLIO_DEMOS.vantaInk,
};

export const WORD_TARGETS: Record<
  MessageLength,
  { min: number; max: number }
> = {
  short: { min: 80, max: 120 },
  standard: { min: 140, max: 210 },
  detailed: { min: 210, max: 280 },
};
