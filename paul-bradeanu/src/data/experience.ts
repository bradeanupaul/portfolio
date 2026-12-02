export const experienceEntries = [
  {
    id: "sr-solutions",
    company: "SR Solutions",
    role: "Software Developer (R&D, Full-Stack & AI Integration)",
    location: "Cluj-Napoca, România",
    start: "Februarie 2025",
    end: "prezent",
    current: true,
    summary:
      "Platformă SaaS pentru construcții, piața DACH. Estimare de cantități din planuri arhitecturale.",
    highlights: [
      {
        title: "Frontend de produs",
        subtitle:
          "Next.js, React, TypeScript. Editor de planuri, fluxuri multi-step, tracking de progres.",
      },
      {
        title: "Backend și date",
        subtitle:
          "NestJS, REST, PostgreSQL, Supabase. Autentificare, autorizare, izolare pe tenant.",
      },
      {
        title: "AI pe planuri",
        subtitle:
          "Motor Python și Google Gemini. Analiză de planuri, geometrie, măsurători asistate.",
      },
      {
        title: "Procesare și rapoarte",
        subtitle:
          "Joburi asincrone, review uman, rapoarte PDF, Excel și CSV.",
      },
      {
        title: "Infrastructură și plăți",
        subtitle: "Deploy pe VPS. Securitate operațională. Stripe.",
      },
    ],
  },
  {
    id: "vodafone",
    company: "Vodafone Romania",
    role: "Sales Agent",
    location: "Cluj-Napoca, România",
    start: "August 2024",
    end: "Octombrie 2024",
    current: false,
    summary: "Vânzări. Prezentarea ofertelor și clarificarea opțiunilor.",
    highlights: [
      {
        title: "Oferte",
        subtitle: "Prezentarea ofertelor și a opțiunilor către client.",
      },
      {
        title: "Obiective de vânzare",
        subtitle: "Obiective zilnice și feedback din teren.",
      },
    ],
  },
] as const;

export const educationEntries = [
  {
    id: "master",
    school: "Universitatea Babeș-Bolyai",
    faculty: "Facultatea de Matematică și Informatică",
    degree: "Master: Distributed Systems in Internet",
    period: "2025 · prezent",
    detail: null as string | null,
  },
  {
    id: "bachelor",
    school: "Universitatea Babeș-Bolyai",
    faculty: "Facultatea de Matematică și Informatică",
    degree: "Licență: Mathematics & Computer Science",
    period: "2022 · 2025",
    detail: "Lucrare de licență: Probabilistic Representation in Human Neural Systems",
  },
  {
    id: "highschool",
    school: "Colegiul Național de Informatică „Spiru Haret”",
    faculty: null,
    degree: "Matematică-Informatică",
    period: "Liceu",
    detail: null,
  },
] as const;

export const softwareProjects = [
  {
    id: "invoice-extractor",
    name: "Invoice Extractor",
    role: "Dezvoltare independentă",
    status: "Proiect software",
    summary:
      "Procesare documente contabile. Extracție OpenAI, validare interactivă, izolare pe tenant, loturi, stocare, export CSV.",
    stack: [
      "Next.js",
      "React",
      "Tailwind CSS",
      "Prisma",
      "PostgreSQL",
      "OpenAI",
    ],
  },
  {
    id: "finance-advisor",
    name: "Finance Advisor",
    role: "Contribuție backend, proiect de echipă universitar",
    status: "Proiect software",
    summary:
      "Management financiar personal. Contribuție: Spring Boot, PostgreSQL, REST, cheltuieli, bugete, rapoarte, Swagger și OpenAPI.",
    stack: ["Spring Boot", "PostgreSQL", "REST API", "Swagger/OpenAPI"],
  },
] as const;

export const skillGroups = [
  {
    id: "frontend",
    label: "Frontend",
    items: [
      "JavaScript și TypeScript",
      "React",
      "Next.js",
      "Tailwind CSS",
      "HTML",
      "CSS",
    ],
    context:
      "UI în React, Next.js și TypeScript. Fluxuri multi-step, editori, stare explicită, tipografie pe mobil.",
    detail:
      "Cataloage, rezervări și panouri admin. Motion controlat. Accesibilitate păstrată.",
    image: "/images/toolkit/frontend-soft-v14.jpg",
  },
  {
    id: "backend",
    label: "Backend",
    items: [
      "Node.js",
      "NestJS",
      "Spring Boot",
      "REST API",
      "Python",
      "Java",
      "C#",
    ],
    context:
      "API-uri tipizate. Autentificare, autorizare, izolare pe tenant.",
    detail:
      "NestJS și Spring Boot pentru REST. Python pentru calcul și fluxuri de date.",
    image: "/images/toolkit/backend-soft-v14.jpg",
  },
  {
    id: "data",
    label: "Date și infrastructură",
    items: [
      "PostgreSQL",
      "MongoDB",
      "Supabase",
      "Prisma",
      "Docker",
      "PM2",
      "Vercel",
      "Git",
    ],
    context:
      "Modelare în PostgreSQL. Izolare pe tenant. Deploy pe VPS.",
    detail: "Prisma, Docker, PM2 și Vercel pentru livrare.",
    image: "/images/toolkit/data-soft-v14.jpg",
  },
  {
    id: "ai",
    label: "AI și automatizare",
    items: [
      "Google Gemini",
      "OpenAI API",
      "Integrări LLM",
      "Procesare documente",
      "Automatizare fluxuri",
      "Stripe",
    ],
    context:
      "LLM-uri pe planuri și documente. Procesare asincronă. Review uman înainte de rezultat.",
    detail:
      "Gemini și OpenAI pentru extracție. Stripe pentru plăți. Automatizări pe pași repețiți.",
    image: "/images/toolkit/ai-soft-v14.jpg",
  },
] as const;
