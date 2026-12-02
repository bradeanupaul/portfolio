export type AuditResult = {
  testedUrl: string;
  testedAt: string;
  device: "mobile" | "desktop";
  lighthouse?: {
    performance?: number;
    accessibility?: number;
    bestPractices?: number;
    seo?: number;
  };
  metrics?: {
    lcpMs?: number;
    cls?: number;
    inpMs?: number;
  };
  reportUrl?: string;
  notes?: string;
  source: "pagespeed" | "lighthouse";
};

export type ProjectCategory =
  | "Hospitality"
  | "Creative"
  | "Real Estate"
  | "E-commerce";

export type ProjectScreenshot = {
  src: string;
  alt: string;
  kind: "hero" | "detail" | "mobile";
};

export type Project = {
  slug: string;
  name: string;
  category: ProjectCategory;
  filterLabel: string;
  order: number;
  tagline: string;
  summary: string;
  context: string;
  visualDirection: string;
  features: string[];
  engineeringNotes: string[];
  challenges: { title: string; solution: string }[];
  stack: string[];
  screenshots: ProjectScreenshot[];
  liveUrl: string | null;
  repositoryUrl: string | null;
  audit: AuditResult | null;
  status: "demo-local" | "deployed";
  relatedProjects: string[];
  accent: string;
  capabilities: { title: string; subtitle: string }[];
};

export const projects: Project[] = [
  {
    slug: "bella-notte",
    name: "Bella Notte",
    category: "Hospitality",
    filterLabel: "Hospitality",
    order: 1,
    tagline:
      "Restaurant italian. Meniu interactiv, galerie, rezervare demonstrativă.",
    summary:
      "Restaurant italian. Meniu interactiv, galerie, rezervare demonstrativă.",
    context:
      "Proiect de portofoliu. Identitate, meniu și rezervare: alegere oră, apoi confirmare.",
    visualDirection:
      "Paletă închisă, accente aurii, fotografie culinară. Meniul și rezervarea rămân lizibile pe mobil.",
    features: [
      "Homepage cu prezentare de brand",
      "Meniu pe categorii, filtre, căutare și pagini detaliu",
      "Galerie cu lightbox accesibil din tastatură",
      "Rezervări demo cu validare, capacitate pe slot și anulare pe token",
      "Formulare contact și evenimente private",
      "SEO local: metadata, sitemap, robots, Open Graph, JSON-LD Restaurant",
    ],
    engineeringNotes: [
      "Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4",
      "Framer Motion cu respect pentru prefers-reduced-motion",
      "React Hook Form + Zod pe client și server",
      "Prisma + SQLite pentru rezervări, contact și evenimente demo",
      "date-fns cu locale română pentru program și sloturi",
    ],
    challenges: [
      {
        title: "Rezervări demo, fără backend comercial",
        solution:
          "Sloturi, capacitate și anulare pe token în SQLite. Validare Zod pe client și server. Date locale.",
      },
      {
        title: "Fotografie și motion pe lângă navigare",
        solution:
          "Fotografia și animațiile stau în afara conținutului. Meniul, rezervarea și contactul rămân accesibile pe mobil.",
      },
    ],
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Framer Motion",
      "Prisma",
      "SQLite",
      "Zod",
    ],
    screenshots: [
      {
        src: "/projects/bella-notte/preview-desktop.mp4",
        alt: "Bella Notte: mockup desktop cu scroll pe homepage",
        kind: "hero",
      },
      {
        src: "/projects/bella-notte/preview-mobile.mp4",
        alt: "Bella Notte: mockup mobil cu scroll pe homepage",
        kind: "mobile",
      },
      {
        src: "/projects/bella-notte/showcase-menu.png",
        alt: "Bella Notte: pagina Meniu cu categorii și preparate",
        kind: "detail",
      },
      {
        src: "/projects/bella-notte/showcase-booking.png",
        alt: "Bella Notte: fluxul de rezervare",
        kind: "detail",
      },
      {
        src: "/projects/bella-notte/showcase-gallery.png",
        alt: "Bella Notte: galeria culinară",
        kind: "detail",
      },
      {
        src: "/projects/bella-notte/screen-desktop.png",
        alt: "Bella Notte: homepage desktop",
        kind: "detail",
      },
    ],
    liveUrl: null,
    repositoryUrl: null,
    audit: null,
    status: "deployed",
    relatedProjects: ["veltra", "elan-skin"],
    accent: "#C4A574",
    capabilities: [
      {
        title: "Meniu interactiv",
        subtitle: "Categorii, căutare, pagină de detaliu per fel.",
      },
      {
        title: "Flux de rezervare",
        subtitle: "Sloturi, capacitate, confirmare demo.",
      },
      {
        title: "Galerie foto",
        subtitle: "Lightbox accesibil din tastatură.",
      },
      {
        title: "Metadata și sitemap",
        subtitle: "SEO local, Open Graph și JSON-LD Restaurant.",
      },
    ],
  },
  {
    slug: "veltra",
    name: "VELTRA Alpine Hideaway & Spa",
    category: "Hospitality",
    filterLabel: "Hospitality",
    order: 2,
    tagline:
      "Retreat montan. Camere, verificare de disponibilitate, panou admin demonstrativ.",
    summary:
      "Retreat montan. Camere, verificare de disponibilitate, panou admin demonstrativ.",
    context:
      "Concept hideaway și spa alpin. Pagini de camere, rezervare demo, administrare.",
    visualDirection:
      "Lumină caldă, materiale naturale, tipografie lizibilă. Animație de construcție pe scroll.",
    features: [
      "Homepage cu animație de construcție sincronizată pe scroll",
      "Catalog camere cu pagini detaliu",
      "Spa, restaurant, galerie, împrejurimi și experiențe",
      "Rezervări demo cu verificare de disponibilitate",
      "Panou admin pentru rezervări, camere și mesaje",
      "FAQ, contact și pagini legale complete",
    ],
    engineeringNotes: [
      "Next.js App Router, TypeScript, Tailwind CSS v4",
      "Motion + GSAP ScrollTrigger pentru secvența de construcție",
      "Prisma + SQLite, seed pentru camere și date demo",
      "Zod + React Hook Form pentru rezervări și contact",
      "Vitest pentru overlap rezervări, pricing și validări",
      "Cadre WebP + Canvas pentru animația pe scroll, cu fallback reduced-motion",
    ],
    challenges: [
      {
        title: "Animație pe scroll",
        solution:
          "Cadre WebP pre-exportate, sincronizate pe Canvas. La reduced-motion: poster static.",
      },
      {
        title: "Rezervare și admin pe aceleași date",
        solution:
          "Disponibilitate, overlap și admin sunt testate unitar. Datele rămân locale, pentru demo.",
      },
    ],
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Motion",
      "GSAP",
      "Prisma",
      "SQLite",
      "Vitest",
    ],
    screenshots: [
      {
        src: "/projects/veltra/preview-desktop.mp4",
        alt: "VELTRA: captură homepage desktop",
        kind: "hero",
      },
      {
        src: "/projects/veltra/preview-mobile.mp4",
        alt: "VELTRA: captură homepage mobil",
        kind: "mobile",
      },
      {
        src: "/projects/veltra/showcase-rooms.png",
        alt: "VELTRA: detaliu cameră",
        kind: "detail",
      },
      {
        src: "/projects/veltra/showcase-booking.png",
        alt: "VELTRA: rezervări și calendar",
        kind: "detail",
      },
      {
        src: "/projects/veltra/showcase-spa.png",
        alt: "VELTRA: pagina Spa",
        kind: "detail",
      },
      {
        src: "/projects/veltra/highlight-admin.png",
        alt: "VELTRA: panou admin",
        kind: "detail",
      },
    ],
    liveUrl: null,
    repositoryUrl: null,
    audit: null,
    status: "deployed",
    relatedProjects: ["bella-notte", "aurelia-estates"],
    accent: "#B7C4B1",
    capabilities: [
      {
        title: "Rezervări și calendar",
        subtitle: "Disponibilitate, camere și confirmări demo.",
      },
      {
        title: "Camere și spa",
        subtitle: "Pagini de detaliu pentru sejur și spa.",
      },
      {
        title: "Panou admin",
        subtitle: "Rezervări, camere și mesaje.",
      },
      {
        title: "Animație pe scroll",
        subtitle: "Secvență de construcție sincronizată pe scroll.",
      },
    ],
  },
  {
    slug: "vanta-ink",
    name: "VANTA INK",
    category: "Creative",
    filterLabel: "Creative",
    order: 3,
    tagline:
      "Studio de tatuaje. Portofoliu pe stiluri, pagini de artiști, programare consultație demo. UI dark.",
    summary:
      "Studio de tatuaje. Portofoliu pe stiluri, pagini de artiști, programare consultație demo. UI dark.",
    context:
      "Portofoliu pe stiluri, pagini de artiști, programare de consultație demonstrativă.",
    visualDirection:
      "UI întunecat, contrast ridicat, galerii dense. Identitatea After Dark e aceeași pe toate rutele.",
    features: [
      "Portofoliu pe stiluri și lucrări individuale",
      "Pagini artiști cu biografii de proiect",
      "Servicii, proces și întrebări frecvente",
      "Flux de programare consultație și contact",
      "API demo pentru sloturi și consultații",
      "Asset-uri WebP locale și brand vectorial",
    ],
    engineeringNotes: [
      "Next.js 16, React 19, TypeScript, Tailwind CSS 4",
      "Motion for React pentru microinteracțiuni",
      "Prisma + SQLite pentru mesaje, consultații și sloturi",
      "Vitest pentru filtre, validări și logica de sloturi",
      "Structură pe route groups (site) și API separate",
    ],
    challenges: [
      {
        title: "Galerie densă, imagini locale",
        solution:
          "WebP locale, organizate pe stiluri și rute. Validări de asset în proiect.",
      },
      {
        title: "Consultație demo, date locale",
        solution:
          "Sloturile și consultațiile se salvează local. UI-ul marchează fluxul ca demo.",
      },
    ],
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Motion",
      "Prisma",
      "SQLite",
      "Vitest",
    ],
    screenshots: [
      {
        src: "/projects/vanta-ink/preview-desktop.mp4",
        alt: "VANTA INK: captură homepage desktop",
        kind: "hero",
      },
      {
        src: "/projects/vanta-ink/preview-mobile.mp4",
        alt: "VANTA INK: captură homepage mobil",
        kind: "mobile",
      },
      {
        src: "/projects/vanta-ink/showcase-portfolio.png",
        alt: "VANTA INK: portofoliu pe stiluri",
        kind: "detail",
      },
      {
        src: "/projects/vanta-ink/showcase-artists.png",
        alt: "VANTA INK: pagini artiști",
        kind: "detail",
      },
      {
        src: "/projects/vanta-ink/showcase-booking.png",
        alt: "VANTA INK: solicitare programare",
        kind: "detail",
      },
      {
        src: "/projects/vanta-ink/screen-desktop.png",
        alt: "VANTA INK: homepage desktop",
        kind: "detail",
      },
    ],
    liveUrl: null,
    repositoryUrl: null,
    audit: null,
    status: "deployed",
    relatedProjects: ["bella-notte", "elan-skin"],
    accent: "#9AA4B2",
    capabilities: [
      {
        title: "Portofoliu artiști",
        subtitle: "Pagină per artist: lucrări și biografie.",
      },
      {
        title: "Galerie pe stiluri",
        subtitle: "Filtre pe stil și piesă.",
      },
      {
        title: "Solicitări de programare",
        subtitle: "Consultații și sloturi demo.",
      },
      {
        title: "Identitate vizuală",
        subtitle: "After Dark pe toate rutele.",
      },
    ],
  },
  {
    slug: "aurelia-estates",
    name: "Aurelia Estates",
    category: "Real Estate",
    filterLabel: "Real Estate",
    order: 4,
    tagline:
      "Catalog imobiliar. Filtre, pagini de proprietăți, favorite, hartă.",
    summary:
      "Catalog imobiliar. Filtre, pagini de proprietăți, favorite, hartă.",
    context:
      "Concept de agenție imobiliară. Catalog, pagină de proprietate, formulare: vizionare, vânzare, contact.",
    visualDirection:
      "Fundaluri reci, navy, accent cobalt. Fotografie de arhitectură.",
    features: [
      "Catalog proprietăți cu filtre persistente în URL",
      "Vizualizări grid, listă și hartă Leaflet",
      "Pagini detaliu cu galerie foto",
      "Favorite locale în browser",
      "Colecții, echipă, servicii și lead forms",
      "Programare vizionare și flux vinde cu noi",
    ],
    engineeringNotes: [
      "Next.js 16, React 19, TypeScript, Tailwind CSS 4",
      "Motion for React",
      "Leaflet + OpenStreetMap pentru hartă",
      "React Hook Form + Zod pentru lead forms",
      "Seed TypeScript pentru 24 proprietăți, consultanți și colecții",
      "Prisma pregătit pentru SQLite; inquiries salvate local pentru demo",
    ],
    challenges: [
      {
        title: "Filtre pe un catalog de 24 proprietăți",
        solution:
          "Filtrele stau în URL. Grid, listă și hartă folosesc același set de date.",
      },
      {
        title: "Hartă demo, nu inventar real",
        solution:
          "Pinurile sunt aproximative și marcate ca demo. Formularele validează și salvează local. Fără email real.",
      },
    ],
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Motion",
      "Leaflet",
      "Zod",
      "Prisma",
    ],
    screenshots: [
      {
        src: "/projects/aurelia-estates/preview-desktop.mp4",
        alt: "Aurelia Estates: mockup desktop cu scroll pe homepage",
        kind: "hero",
      },
      {
        src: "/projects/aurelia-estates/preview-mobile.mp4",
        alt: "Aurelia Estates: mockup mobil cu scroll pe homepage",
        kind: "mobile",
      },
      {
        src: "/projects/aurelia-estates/showcase-catalog.png",
        alt: "Aurelia Estates: catalog proprietăți",
        kind: "detail",
      },
      {
        src: "/projects/aurelia-estates/showcase-filters.png",
        alt: "Aurelia Estates: filtre pe catalog",
        kind: "detail",
      },
      {
        src: "/projects/aurelia-estates/showcase-map.png",
        alt: "Aurelia Estates: hartă proprietăți",
        kind: "detail",
      },
      {
        src: "/projects/aurelia-estates/screen-desktop.png",
        alt: "Aurelia Estates: homepage desktop",
        kind: "detail",
      },
    ],
    liveUrl: null,
    repositoryUrl: null,
    audit: null,
    status: "deployed",
    relatedProjects: ["veltra", "elan-skin"],
    accent: "#6B8CFF",
    capabilities: [
      {
        title: "Filtre și căutare",
        subtitle: "Filtre în URL. Grid și listă.",
      },
      {
        title: "Favorite locale",
        subtitle: "Listă în browser. Fără cont.",
      },
      {
        title: "Hartă interactivă",
        subtitle: "Pinuri demo pe Leaflet / OSM.",
      },
      {
        title: "Formulare de interes",
        subtitle: "Vizionare, vânzare, contact. Validare Zod.",
      },
    ],
  },
  {
    slug: "elan-skin",
    name: "ÉLAN SKIN",
    category: "E-commerce",
    filterLabel: "E-commerce",
    order: 5,
    tagline:
      "Magazin online. Catalog, pagini de produs, wishlist, coș, checkout demo, constructor de rutină.",
    summary:
      "Magazin online. Catalog, pagini de produs, wishlist, coș, checkout demo, constructor de rutină.",
    context:
      "Brand fictiv de îngrijire a pielii. Catalog, coș, checkout demo, constructor de rutină pe tip de piele.",
    visualDirection:
      "Fundaluri pearl și cream. Packshot-uri cu fundal transparent și variantă pe pearl. Tipografie lizibilă.",
    features: [
      "Magazin, colecții și pagini produs",
      "Wishlist și coș cu stare locală Zustand",
      "Checkout demo: ramburs sau transfer, fără câmpuri de card",
      "Constructor de rutină pe tip de piele",
      "Jurnal și pagină de ingrediente",
      "Confirmare comandă cu cod local",
    ],
    engineeringNotes: [
      "Next.js 16 App Router, React 19, TypeScript",
      "Tailwind CSS 4, Motion, Lucide",
      "Zustand pentru coș, wishlist și profil local",
      "Zod + React Hook Form pentru checkout și contact",
      "Prisma + SQLite pentru comenzi demo",
      "Vitest pentru catalog, rutină, pricing și schema checkout",
    ],
    challenges: [
      {
        title: "Checkout demo, fără plăți reale",
        solution:
          "Schema acceptă ramburs sau transfer. Prețurile se recalculează pe server. Comanda rămâne locală.",
      },
      {
        title: "Packshot-uri pe același fundal",
        solution:
          "Fundal transparent și variantă pe pearl, pe tot catalogul.",
      },
    ],
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Zustand",
      "Prisma",
      "SQLite",
      "Zod",
      "Vitest",
    ],
    screenshots: [
      {
        src: "/projects/elan-skin/preview-desktop.mp4",
        alt: "ÉLAN SKIN: captură homepage desktop",
        kind: "hero",
      },
      {
        src: "/projects/elan-skin/preview-mobile.mp4",
        alt: "ÉLAN SKIN: captură homepage mobil",
        kind: "mobile",
      },
      {
        src: "/projects/elan-skin/showcase-shop.png",
        alt: "ÉLAN SKIN: magazin și catalog",
        kind: "detail",
      },
      {
        src: "/projects/elan-skin/showcase-cart.png",
        alt: "ÉLAN SKIN: coș de cumpărături",
        kind: "detail",
      },
      {
        src: "/projects/elan-skin/showcase-checkout.png",
        alt: "ÉLAN SKIN: checkout demonstrativ",
        kind: "detail",
      },
      {
        src: "/projects/elan-skin/screen-desktop.png",
        alt: "ÉLAN SKIN: homepage desktop",
        kind: "detail",
      },
    ],
    liveUrl: null,
    repositoryUrl: null,
    audit: null,
    status: "deployed",
    relatedProjects: ["aurelia-estates", "bella-notte"],
    accent: "#D7C4B8",
    capabilities: [
      {
        title: "Catalog și produs",
        subtitle: "Magazin, colecții, pagini de produs.",
      },
      {
        title: "Coș și wishlist",
        subtitle: "Stare locală Zustand pentru coș și favorite.",
      },
      {
        title: "Checkout demonstrativ",
        subtitle: "Ramburs sau transfer. Fără plăți reale.",
      },
      {
        title: "Constructor de rutină",
        subtitle: "Pași pe tip de piele.",
      },
    ],
  },
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export function getRelatedProjects(slug: string) {
  const current = getProject(slug);
  if (!current) return [];
  return current.relatedProjects
    .map((related) => getProject(related))
    .filter((project): project is Project => Boolean(project));
}

/** Still image for cards / OG — never use preview *.mp4 with next/image. */
const portfolioCoverBySlug: Record<string, string> = {
  "elan-skin": "/projects/elan-skin/hero.jpg",
  "bella-notte": "/projects/bella-notte/hero.png",
  veltra: "/projects/veltra/hero.jpg",
  "vanta-ink": "/projects/vanta-ink/hero.webp",
  "aurelia-estates": "/projects/aurelia-estates/hero.jpg",
};

export function projectCoverSrc(project: Project) {
  return (
    portfolioCoverBySlug[project.slug] ??
    `/projects/${project.slug}/screen-desktop.png`
  );
}

export function projectCoverAlt(project: Project) {
  const hero =
    project.screenshots.find((s) => s.kind === "hero") ?? project.screenshots[0];
  return hero?.alt ?? `${project.name} — preview desktop`;
}

export function isVideoSrc(src: string) {
  return /\.(mp4|webm|mov)(\?|$)/i.test(src);
}

/** Poster still for a mockup video (or passthrough for image srcs). */
export function projectPosterSrc(src: string, slug: string) {
  if (!isVideoSrc(src)) return src;
  if (/preview-mobile|mockup-mobile/i.test(src)) {
    return `/projects/${slug}/screen-mobile.png`;
  }
  return `/projects/${slug}/screen-desktop.png`;
}

export const projectCategories = [
  "Toate",
  "UI și branding",
  "Platforme",
  "E-commerce",
  "AI și Backend",
] as const;

export const projectFilterMap: Record<string, string[]> = {
  "UI și branding": ["bella-notte", "veltra", "vanta-ink"],
  Platforme: ["aurelia-estates", "veltra"],
  "E-commerce": ["elan-skin"],
  "AI și Backend": ["elan-skin", "aurelia-estates"],
};
