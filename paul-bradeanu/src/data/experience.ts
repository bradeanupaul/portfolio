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
      "Construiesc o platformă SaaS pentru industria construcțiilor, orientată spre piața DACH, cu accent pe estimarea cantităților din planuri arhitecturale.",
    highlights: [
      {
        title: "Frontend de produs",
        subtitle:
          "Interfețe Next.js / React / TypeScript, inclusiv editor interactiv de planuri, fluxuri în mai mulți pași și urmărire a progresului.",
      },
      {
        title: "Backend și date",
        subtitle:
          "Servicii NestJS și REST API-uri, cu PostgreSQL, Supabase, autentificare, autorizare și izolare pe tenant.",
      },
      {
        title: "AI pe planuri",
        subtitle:
          "Integrare motor Python cu Google Gemini pentru analiză de planuri, geometrie și măsurători asistate.",
      },
      {
        title: "Procesare și rapoarte",
        subtitle:
          "Fluxuri asincrone, review uman și generare de rapoarte PDF, Excel și CSV.",
      },
      {
        title: "Infrastructură și plăți",
        subtitle:
          "Deploy pe VPS, securitate operațională și integrări inclusiv Stripe.",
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
    summary:
      "Rol de vânzări: explicarea ofertelor și clarificarea opțiunilor pentru clienți.",
    highlights: [
      {
        title: "Comunicare clară",
        subtitle:
          "Explicarea ofertelor pe limba clientului și clarificarea opțiunilor.",
      },
      {
        title: "Obiective de vânzare",
        subtitle:
          "Obiective zilnice și feedback rapid din teren.",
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
      "Platformă de procesare a documentelor contabile: extracție asistată de AI, validare interactivă, izolare pe tenant, procesare pe loturi, stocare securizată și export CSV.",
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
      "Platformă de management financiar personal. Contribuție pe Spring Boot, PostgreSQL, servicii REST, logică de cheltuieli, bugete și rapoarte, plus documentație Swagger și OpenAPI.",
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
      "Interfețe folosibile: fluxuri în mai mulți pași, editori, stare clară și tipografie lizibilă pe mobil.",
    detail:
      "În proiecte reale am livrat cataloage, rezervări și panouri admin, cu animație controlată și accesibilitate păstrată.",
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
      "API-uri tipizate, autentificare, autorizare și izolare pe tenant. Structura rămâne clară când produsul crește.",
    detail:
      "Lucrez cu NestJS și Spring Boot pentru servicii REST, plus Python când e nevoie de calcul sau fluxuri de date.",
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
      "Modelare date, izolare pe tenant, deploy pe VPS și fluxuri de livrare pentru aplicații web complete.",
    detail:
      "De la schema Prisma și PostgreSQL până la Docker, PM2 și Vercel, țin mediul de producție simplu de operat.",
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
      "Integrări LLM pentru planuri și documente, procesare asincronă și review uman înainte de rezultat.",
    detail:
      "Gemini și OpenAI extrag date sau scurtează un pas. Stripe acoperă plata, iar automatizările acoperă pașii repetitivi.",
    image: "/images/toolkit/ai-soft-v14.jpg",
  },
] as const;
