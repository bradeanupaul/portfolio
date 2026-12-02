export const services = [
  {
    id: "presentation",
    titleBefore: "Site-uri de prezentare",
    handWord: "premium",
    titleAfter: "",
    summary:
      "Site-uri clare și rapide, aliniate cu brandul și cu acțiunea dorită: contact, programare sau vânzare.",
    deliverables: [
      {
        title: "Direcție vizuală",
        subtitle: "Tipografie și un stil vizual coerent pe tot site-ul.",
        icon: "palette",
      },
      {
        title: "Structură de conținut",
        subtitle: "Parcurs clar pentru recrutare, vânzare sau prezentare.",
        icon: "layout",
      },
      {
        title: "Animații discrete",
        subtitle: "Mișcare subtilă, accesibilă și stabilă pe mobil.",
        icon: "sparkles",
      },
      {
        title: "Bază SEO tehnică",
        subtitle: "Metadata, sitemap și performanță de la prima versiune.",
        icon: "search",
      },
    ],
    image: "/images/services/presentation-page-v14.jpg",
    accent: "#258cff",
  },
  {
    id: "platforms",
    titleBefore: "Aplicații web și platforme",
    handWord: "personalizate",
    titleAfter: "",
    summary:
      "Produse cu autentificare, date, roluri și interfețe aliniate cu logica de business.",
    deliverables: [
      {
        title: "Arhitectură frontend",
        subtitle: "UI tipizat și API-uri gândite ca un singur sistem.",
        icon: "layers",
      },
      {
        title: "Modele de date",
        subtitle: "Fluxuri în mai mulți pași, cu stări clare.",
        icon: "database",
      },
      {
        title: "Panouri admin",
        subtitle: "Spații autentificate pentru operare zilnică.",
        icon: "shield",
      },
      {
        title: "Integrări externe",
        subtitle: "Servicii terțe conectate prin API.",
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
      "Catalog, produs, coș, wishlist și checkout legate între ele, cu aceeași stare.",
    deliverables: [
      {
        title: "Catalog și filtrare",
        subtitle: "Navigare rapidă prin produse și categorii.",
        icon: "filter",
      },
      {
        title: "Coș și stare",
        subtitle: "Stare locală sau backend, pregătită pentru checkout.",
        icon: "cart",
      },
      {
        title: "Checkout",
        subtitle: "Flux demonstrativ sau integrat, cu pași clari.",
        icon: "bag",
      },
      {
        title: "Experiențe auxiliare",
        subtitle: "Favorite, rutină și confirmare după comandă.",
        icon: "sparkles",
      },
    ],
    image: "/images/services/ecommerce-page-v14.jpg",
    accent: "#3ea0ff",
  },
  {
    id: "ui-motion",
    titleBefore: "UI engineering și animații",
    handWord: "interactive",
    titleAfter: "",
    summary:
      "Interfețe cu animație controlată, fără să scadă claritatea, performanța sau accesibilitatea.",
    deliverables: [
      {
        title: "Sistem de componente",
        subtitle: "Tokeni vizuali și UI reutilizabil.",
        icon: "layout",
      },
      {
        title: "Motion pe scroll",
        subtitle: "Microinteracțiuni care ghidează, nu distrag.",
        icon: "sparkles",
      },
      {
        title: "Versiune mobilă",
        subtitle: "Layout pe mobil gândit de la început, nu doar micșorat.",
        icon: "palette",
      },
      {
        title: "Accesibilitate motion",
        subtitle: "Respect pentru prefers-reduced-motion.",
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
      "Conectez interfața la backend, LLM-uri și procesare acolo unde scurtează o operațiune.",
    deliverables: [
      {
        title: "API-uri clare",
        subtitle: "NestJS / Node cu contracte explicite.",
        icon: "layers",
      },
      {
        title: "Integrări LLM",
        subtitle: "OpenAI / Gemini pentru documente sau analiză.",
        icon: "sparkles",
      },
      {
        title: "Procesare asincronă",
        subtitle: "Joburi și review uman unde e nevoie.",
        icon: "database",
      },
      {
        title: "Automatizări practice",
        subtitle: "Exporturi, rapoarte și automatizări care reduc munca manuală.",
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
      "Audituri concrete, îmbunătățiri de performanță și mentenanță pentru produse care trebuie să rămână stabile.",
    deliverables: [
      {
        title: "Audit tehnic",
        subtitle: "Metadata, sitemap, contrast și semnale SEO.",
        icon: "search",
      },
      {
        title: "Performanță",
        subtitle: "Imagini, LCP și încărcare mai rapidă.",
        icon: "sparkles",
      },
      {
        title: "Accesibilitate",
        subtitle: "Navigare din tastatură și corecturi concrete.",
        icon: "shield",
      },
      {
        title: "Documentație scurtă",
        subtitle: "Ce rămâne de urmat după lansare.",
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
    text: "Înțelegem obiectivul, audiența, constrângerile și ce trebuie să fie gata în prima versiune.",
    image: "/images/process/discovery-soft-v8.jpg",
    imageClass: "object-[center_64%] scale-[1.16] -translate-y-[6%]",
  },
  {
    step: "02",
    title: "Scope",
    text: "Definim rutele, fluxurile și livrabilele. Separăm ce e necesar acum de ce poate aștepta.",
    image: "/images/process/design-soft-v8.jpg",
    imageClass: "object-[center_62%] scale-[1.16] -translate-y-[5%]",
  },
  {
    step: "03",
    title: "Design & implementare",
    text: "Construim interfața și logica împreună, cu feedback scurt și iterații vizibile.",
    image: "/images/process/engineering-soft-v8.jpg",
    imageClass: "object-[center_60%] scale-[1.14] -translate-y-[3%]",
  },
  {
    step: "04",
    title: "QA & lansare",
    text: "Verificăm responsive, formulare, accesibilitate și pregătim deploy-ul.",
    image: "/images/process/qa-soft-v8.jpg",
    imageClass: "object-[center_46%] scale-[1.12] translate-y-[4%]",
  },
] as const;
