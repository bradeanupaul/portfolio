export type ProjectHighlightPoint = {
  title: string;
  subtitle: string;
  icon: string;
};

export type ProjectHighlight = {
  title: string;
  body: string;
  points: ProjectHighlightPoint[];
  icon: string;
  image: string;
  imageAlt: string;
};

export const projectHighlights: Record<string, ProjectHighlight[]> = {
  "bella-notte": [
    {
      title: "Meniu interactiv",
      body: "Pagină de meniu: categorii, căutare, pagină de detaliu per fel.",
      icon: "UtensilsCrossed",
      image: "/projects/bella-notte/highlight-menu.png",
      imageAlt: "Bella Notte: pagina Meniu cu categorii, căutare și listă de preparate",
      points: [
        {
          title: "Categorii complete",
          subtitle: "antipasti, paste, pizza, dolci și restul serviciului",
          icon: "LayoutGrid",
        },
        {
          title: "Căutare și filtre",
          subtitle: "Căutare după nume. Filtru vegetarian.",
          icon: "Search",
        },
        {
          title: "Pagină dedicată pe fel",
          subtitle: "cu preț, descriere și link spre rezervare",
          icon: "UtensilsCrossed",
        },
      ],
    },
    {
      title: "Flux de rezervare",
      body: "Flux demo: zi, interval orar, număr de persoane, trimitere cerere.",
      icon: "CalendarDays",
      image: "/projects/bella-notte/highlight-booking.png",
      imageAlt: "Bella Notte: formularul Rezervă o masă cu detalii și capacitate",
      points: [
        {
          title: "Date de contact",
          subtitle: "zi, interval orar și mențiuni opționale",
          icon: "CalendarDays",
        },
        {
          title: "Capacitate pe slot",
          subtitle: "selecție de la 1 la 10 persoane",
          icon: "UsersRound",
        },
        {
          title: "Salvare locală în SQLite",
          subtitle: "fără email real sau plată",
          icon: "Database",
        },
      ],
    },
    {
      title: "Galerie culinară",
      body: "Galerie foto. Link spre meniu și rezervare. Navigarea rămâne disponibilă.",
      icon: "GalleryVertical",
      image: "/projects/bella-notte/highlight-gallery.png",
      imageAlt: "Bella Notte: galerie culinară cu filtre și cadre pe preparate",
      points: [
        {
          title: "Filtre pe categorii",
          subtitle: "Preparate, Restaurant, Atmosferă, Bucătărie, Evenimente",
          icon: "Filter",
        },
        {
          title: "Lightbox din tastatură",
          subtitle: "cadre culinare și de interior",
          icon: "GalleryVertical",
        },
        {
          title: "Fotografie de brand",
          subtitle: "separată de meniu",
          icon: "Sparkles",
        },
      ],
    },
  ],
  veltra: [
    {
      title: "Camere și spa",
      body: "Pagină per cameră: suprafață, capacitate, tarif orientativ, link spre rezervare. Pagină de spa separată.",
      icon: "Building2",
      image: "/projects/veltra/highlight-rooms.png",
      imageAlt: "VELTRA: detaliu Mountain View Suite cu informații și rezervare",
      points: [
        {
          title: "Detaliu pe cameră",
          subtitle: "suprafață, capacitate și tarif orientativ",
          icon: "Building2",
        },
        {
          title: "Link de rezervare",
          subtitle: "direct din pagina camerei",
          icon: "CalendarDays",
        },
        {
          title: "Spa cu saună",
          subtitle: "răcire și ciubăr",
          icon: "Leaf",
        },
      ],
    },
    {
      title: "Rezervări și calendar",
      body: "Verificare de disponibilitate pe date. Confirmare demo. Fără plată reală.",
      icon: "CalendarDays",
      image: "/projects/veltra/highlight-booking.png",
      imageAlt: "VELTRA: pagina de rezervări cu verificare de disponibilitate",
      points: [
        {
          title: "Verificare de disponibilitate",
          subtitle: "pe intervale de sejur",
          icon: "CalendarDays",
        },
        {
          title: "Control pe overlap",
          subtitle: "între camere și stări de confirmare",
          icon: "CheckCircle2",
        },
        {
          title: "Flux demonstrativ",
          subtitle: "fără plată reală",
          icon: "BadgeCheck",
        },
      ],
    },
    {
      title: "Panou admin",
      body: "Panou demo: rezervări, mesaje, inventar camere.",
      icon: "Layers",
      image: "/projects/veltra/highlight-admin.png",
      imageAlt: "VELTRA Admin: lista de rezervări demonstrative",
      points: [
        {
          title: "Listă cu referință",
          subtitle: "cameră, perioadă, oaspete, total și stare",
          icon: "Layers",
        },
        {
          title: "Anulare pe rezervări simulate",
          subtitle: "fără impact real",
          icon: "CheckCircle2",
        },
        {
          title: "Mesaje și inventar",
          subtitle: "camere în același spațiu admin",
          icon: "UsersRound",
        },
      ],
    },
  ],
  "vanta-ink": [
    {
      title: "Portofoliu pe stiluri",
      body: "17 lucrări. Filtre compacte. Grilă cu proporțiile originale ale imaginilor.",
      icon: "GalleryVertical",
      image: "/projects/vanta-ink/highlight-portfolio.png",
      imageAlt: "VANTA INK: portofoliu filtrabil pe stiluri și artiști",
      points: [
        {
          title: "Filtre pe stil",
          subtitle: "artist, amplasare și scară",
          icon: "Filter",
        },
        {
          title: "Grilă densă",
          subtitle: "cu proporții păstrate pe fiecare lucrare",
          icon: "LayoutGrid",
        },
        {
          title: "Detaliu la mărire",
          subtitle: "fără să pierzi filtrarea",
          icon: "Search",
        },
      ],
    },
    {
      title: "Pagini artiști",
      body: "Pagină per artist: portret, biografie, lucrări. Aceeași identitate After Dark.",
      icon: "Users",
      image: "/projects/vanta-ink/highlight-artist.png",
      imageAlt: "VANTA INK: pagina artist Alex Mureșan",
      points: [
        {
          title: "Profil dedicat",
          subtitle: "cu portret și notă de stil",
          icon: "Users",
        },
        {
          title: "Biografie și lucrări",
          subtitle: "Text despre artist și lucrările legate de profil",
          icon: "PenTool",
        },
        {
          title: "Identitate After Dark",
          subtitle: "aceeași pe toate rutele",
          icon: "Sparkles",
        },
      ],
    },
    {
      title: "Solicitări de programare",
      body: "Flux pe 5 pași, până la verificare. Date salvate local, în demo.",
      icon: "CalendarDays",
      image: "/projects/vanta-ink/highlight-booking.png",
      imageAlt: "VANTA INK: formularul de programare în pași",
      points: [
        {
          title: "Flux pe 5 pași",
          subtitle: "Ideea, artistul, perioada, contact și verificare",
          icon: "Layers",
        },
        {
          title: "Alegere stiluri",
          subtitle: "plasament pe corp și dimensiune",
          icon: "PenTool",
        },
        {
          title: "Persistență locală",
          subtitle: "fără studio sau programări reale",
          icon: "Database",
        },
      ],
    },
  ],
  "aurelia-estates": [
    {
      title: "Catalog imobiliar",
      body: "Catalog: proprietăți, badge-uri de stare, comutare grid / listă / hartă.",
      icon: "Building2",
      image: "/projects/aurelia-estates/highlight-catalog.png",
      imageAlt: "Aurelia Estates: catalogul de proprietăți în vedere grid",
      points: [
        {
          title: "Adrese din București și Brașov",
          subtitle: "cu fotografie de arhitectură",
          icon: "Building2",
        },
        {
          title: "Badge-uri Exclusiv",
          subtitle: "Rezervat, Vândut și favorite",
          icon: "Heart",
        },
        {
          title: "Comutare rapidă grid",
          subtitle: "listă și hartă",
          icon: "LayoutGrid",
        },
      ],
    },
    {
      title: "Filtre persistente",
      body: "Filtre în URL. Vederea filtrată se poate partaja.",
      icon: "Search",
      image: "/projects/aurelia-estates/highlight-filters.png",
      imageAlt: "Aurelia Estates: catalog filtrat pe Herăstrău și minim 3 dormitoare",
      points: [
        {
          title: "Locație",
          subtitle: "tip, tranzacție, buget, dormitoare și suprafață",
          icon: "Filter",
        },
        {
          title: "Stare vizibilă",
          subtitle: "chip-uri active și acțiunea Șterge filtrele",
          icon: "CheckCircle2",
        },
        {
          title: "Parametri în URL",
          subtitle: "ușor de partajat",
          icon: "Search",
        },
      ],
    },
    {
      title: "Hartă interactivă",
      body: "Pinuri pe Leaflet / OpenStreetMap. Aceeași filtrare ca în listă.",
      icon: "MapPinned",
      image: "/projects/aurelia-estates/highlight-map.png",
      imageAlt: "Aurelia Estates: vederea hartă din catalog",
      points: [
        {
          title: "Pinuri pe proprietăți",
          subtitle: "pe fundal OpenStreetMap",
          icon: "MapPinned",
        },
        {
          title: "Comparație pe cartier",
          subtitle: "din aceeași listă",
          icon: "Building2",
        },
        {
          title: "Aceeași stare de filtre",
          subtitle: "și în vederea hartă",
          icon: "Filter",
        },
      ],
    },
  ],
  "elan-skin": [
    {
      title: "Magazin și catalog",
      body: "Produse pe categorii. Filtre pe tip de ten. Packshot-uri pe același fundal.",
      icon: "Store",
      image: "/projects/elan-skin/highlight-shop.png",
      imageAlt: "ÉLAN SKIN: pagina Magazin cu catalogul de produse",
      points: [
        {
          title: "Categorii pe raft",
          subtitle: "seruri, hidratare, curățare, seturi",
          icon: "LayoutGrid",
        },
        {
          title: "Filtre pe tip",
          subtitle: "de ten și sortare",
          icon: "Filter",
        },
        {
          title: "Pagini de produs",
          subtitle: "cu detalii de produs și link spre coș",
          icon: "Store",
        },
      ],
    },
    {
      title: "Coș și wishlist",
      body: "Coș: cantitate, rezumat, transport. Favorite în browser. Fără cont.",
      icon: "ShoppingBag",
      image: "/projects/elan-skin/highlight-cart.png",
      imageAlt: "ÉLAN SKIN: coș cu produs, rezumat și transport",
      points: [
        {
          title: "Cantitate",
          subtitle: "subtotal și prag pentru transport gratuit",
          icon: "ShoppingBag",
        },
        {
          title: "Favorite și coș",
          subtitle: "persistate în browser",
          icon: "Heart",
        },
        {
          title: "Continuare spre comandă",
          subtitle: "fără cont obligatoriu",
          icon: "ArrowRight",
        },
      ],
    },
    {
      title: "Checkout și rutină",
      body: "Checkout demo. Constructor de rutină pe tip de piele.",
      icon: "Sparkles",
      image: "/projects/elan-skin/highlight-checkout.png",
      imageAlt: "ÉLAN SKIN: checkout demonstrativ cu rezumat comandă",
      points: [
        {
          title: "Date de livrare",
          subtitle: "fără câmpuri de card",
          icon: "CreditCard",
        },
        {
          title: "Plată ilustrativă",
          subtitle: "ramburs sau transfer",
          icon: "BadgeCheck",
        },
        {
          title: "Constructor de rutină",
          subtitle: "pași pe tip de piele în Rutina mea",
          icon: "Sparkles",
        },
      ],
    },
  ],
};


export const showcaseKeywords = [
  "meniu",
  "rezervare",
  "rezervări",
  "galerie",
  "retreat",
  "camere",
  "administrare",
  "studio",
  "portofoliu",
  "catalog",
  "filtre",
  "hartă",
  "checkout",
  "wishlist",
  "favorite",
  "rutină",
  "spa",
  "flux",
  "demo",
  "magazin",
  "SQLite",
  "Leaflet",
  "OpenStreetMap",
  "capacitate",
  "disponibilitate",
  "packshot",
  "transport",
  "artist",
  "stiluri",
  "URL",
  "Zustand",
  "Zod",
  "admin",
  "sloturi",
  "WebP",
  "Canvas",
];

