export const services = [
  {
    id: "presentation",
    titleBefore: "Site-uri de prezentare",
    handWord: "Next.js",
    titleAfter: "",
    summary:
      "Site Next.js pentru prezentare. Pagini, tipografie, CTA: contact, programare sau vânzare.",
    deliverables: [
      {
        title: "Sistem vizual",
        subtitle: "Tipografie, culoare și componente pe toate rutele.",
        icon: "palette",
      },
      {
        title: "Structură de pagini",
        subtitle: "Rute pentru recrutare, vânzare sau prezentare.",
        icon: "layout",
      },
      {
        title: "Animații",
        subtitle: "Motion controlat. prefers-reduced-motion. Stabil pe mobil.",
        icon: "sparkles",
      },
      {
        title: "SEO tehnic",
        subtitle: "Metadata, sitemap, robots și performanță la lansare.",
        icon: "search",
      },
    ],
    image: "/images/services/presentation-page-v14.jpg",
    accent: "#258cff",
  },
  {
    id: "platforms",
    titleBefore: "Aplicații web și platforme",
    handWord: "full-stack",
    titleAfter: "",
    summary:
      "Aplicații cu autentificare, roluri, date și UI pe logica de business.",
    deliverables: [
      {
        title: "Frontend tipizat",
        subtitle: "UI React / TypeScript și contracte API explicite.",
        icon: "layers",
      },
      {
        title: "Modele de date",
        subtitle: "Fluxuri multi-step, cu stări explicite.",
        icon: "database",
      },
      {
        title: "Panouri admin",
        subtitle: "Zone autentificate pentru operare.",
        icon: "shield",
      },
      {
        title: "Integrări",
        subtitle: "Servicii terțe prin API.",
        icon: "boxes",
      },
    ],
    image: "/images/services/platforms-page-v14.jpg",
    accent: "#55b6ff",
  },
  {
    id: "ecommerce",
    titleBefore: "Magazine online și",
    handWord: "e-commerce",
    titleAfter: "",
    summary:
      "Catalog, produs, coș, wishlist și checkout pe aceeași stare.",
    deliverables: [
      {
        title: "Catalog și filtre",
        subtitle: "Produse, categorii și filtrare.",
        icon: "filter",
      },
      {
        title: "Coș",
        subtitle: "Stare locală sau pe server, legată de checkout.",
        icon: "cart",
      },
      {
        title: "Checkout",
        subtitle: "Flux demo sau integrat. Pași expliciți.",
        icon: "bag",
      },
      {
        title: "Funcții auxiliare",
        subtitle: "Wishlist, rutină și confirmare de comandă.",
        icon: "sparkles",
      },
    ],
    image: "/images/services/ecommerce-page-v14.jpg",
    accent: "#3ea0ff",
  },
  {
    id: "ui-motion",
    titleBefore: "UI engineering și",
    handWord: "motion",
    titleAfter: "",
    summary:
      "Motion controlat pe componente. Performanța și prefers-reduced-motion rămân în scope.",
    deliverables: [
      {
        title: "Componente",
        subtitle: "Tokeni vizuali și UI reutilizabil.",
        icon: "layout",
      },
      {
        title: "Motion pe scroll",
        subtitle: "Microinteracțiuni pe scroll și hover.",
        icon: "sparkles",
      },
      {
        title: "Layout mobil",
        subtitle: "Breakpoint-uri proprii, definite de la start.",
        icon: "palette",
      },
      {
        title: "Accesibilitate motion",
        subtitle: "prefers-reduced-motion activ.",
        icon: "shield",
      },
    ],
    image: "/images/services/motion-page-v14.jpg",
    accent: "#7eb8ff",
  },
  {
    id: "integrations",
    titleBefore: "Integrări API / AI și",
    handWord: "automatizare",
    titleAfter: "",
    summary:
      "Conectez UI-ul la backend. Integrez LLM-uri pe fluxuri unde reduc muncă manuală.",
    deliverables: [
      {
        title: "API-uri",
        subtitle: "NestJS / Node. Contracte explicite.",
        icon: "layers",
      },
      {
        title: "Integrări LLM",
        subtitle: "OpenAI / Gemini pentru documente sau analiză.",
        icon: "sparkles",
      },
      {
        title: "Procesare asincronă",
        subtitle: "Joburi și review uman acolo unde rezultatul cere verificare.",
        icon: "database",
      },
      {
        title: "Automatizări",
        subtitle: "Exporturi, rapoarte și pași repețiți scoși din fluxul manual.",
        icon: "boxes",
      },
    ],
    image: "/images/services/integrations-page-v14.jpg",
    accent: "#258cff",
  },
  {
    id: "optimization",
    titleBefore: "Optimizare tehnică și",
    handWord: "mentenanță",
    titleAfter: "",
    summary:
      "Audit pe metadata, performanță și accesibilitate. Mentenanță pentru produse în producție.",
    deliverables: [
      {
        title: "Audit tehnic",
        subtitle: "Metadata, sitemap, contrast, robots.",
        icon: "search",
      },
      {
        title: "Performanță",
        subtitle: "Imagini, LCP și timp de încărcare.",
        icon: "sparkles",
      },
      {
        title: "Accesibilitate",
        subtitle: "Tastatură, contrast și corecturi punctuale.",
        icon: "shield",
      },
      {
        title: "Handover",
        subtitle: "Note tehnice după lansare.",
        icon: "layout",
      },
    ],
    image: "/images/services/optimization-page-v14.jpg",
    accent: "#55b6ff",
  },
] as const;

export const serviceWorkflow = [
  {
    step: "01",
    title: "Discovery",
    text: "Stabilesc obiectivul, audiența, constrângerile și scope-ul pentru v1.",
    image: "/images/process/discovery-soft-v8.jpg",
    imageClass: "object-[center_64%] scale-[1.16] -translate-y-[6%]",
  },
  {
    step: "02",
    title: "Scope",
    text: "Definesc rutele, fluxurile și livrabilele. Separ v1 de rest.",
    image: "/images/process/design-soft-v8.jpg",
    imageClass: "object-[center_62%] scale-[1.16] -translate-y-[5%]",
  },
  {
    step: "03",
    title: "Design și implementare",
    text: "Implementez UI-ul și logica. Iterații scurte, pe livrabile vizibile.",
    image: "/images/process/engineering-soft-v8.jpg",
    imageClass: "object-[center_60%] scale-[1.14] -translate-y-[3%]",
  },
  {
    step: "04",
    title: "QA și lansare",
    text: "Verific responsive, formulare și accesibilitate. Pregătesc deploy-ul.",
    image: "/images/process/qa-soft-v8.jpg",
    imageClass: "object-[center_46%] scale-[1.12] translate-y-[4%]",
  },
] as const;
