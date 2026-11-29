export const skinFeels = [
  { id: "uscata", label: "Uscată" },
  { id: "mixta", label: "Mixtă" },
  { id: "grasa", label: "Grasă" },
  { id: "blanda", label: "Cere blândețe" },
] as const;

export const routineFocuses = [
  { id: "lumina", label: "Lumină" },
  { id: "confort", label: "Confort" },
  { id: "echilibru", label: "Echilibru" },
  { id: "netezime", label: "Netezime" },
] as const;

export const routinePaces = [
  { id: "scurt", label: "Scurt, sub cinci minute" },
  { id: "complet", label: "Complet, când am timp" },
] as const;

export type SkinFeel = (typeof skinFeels)[number]["id"];
export type RoutineFocus = (typeof routineFocuses)[number]["id"];
export type RoutinePace = (typeof routinePaces)[number]["id"];
export type RoutineStep = "curatare" | "tratament" | "hidratare" | "protectie" | "finisare";

export type Category = {
  slug: string;
  name: string;
  blurb: string;
};

export type Product = {
  slug: string;
  name: string;
  kind: string;
  price: number;
  size: string;
  category: string;
  step: RoutineStep;
  feels: SkinFeel[];
  focuses: RoutineFocus[];
  texture: string;
  scent: string;
  short: string;
  story: string;
  use: string[];
  highlights: string[];
  inci: string;
  suitable: string;
  bestseller?: boolean;
  fresh?: boolean;
  images: {
    packshot: string;
    lifestyle: string;
    texture: string;
    front: string;
    angle: string;
    detail: string;
    opened?: string;
    editorial?: string;
  };
};

export type GalleryShotType = "front" | "opened" | "texture" | "editorial" | "detail" | "angle";

export type ProductGalleryImage = {
  id: string;
  src: string;
  alt: string;
  caption: string;
  type: GalleryShotType;
  backgroundTone: "white" | "editorial";
  productId: string;
  fit: "contain" | "cover";
};

const allFeels: SkinFeel[] = ["uscata", "mixta", "grasa", "blanda"];
const allFocuses: RoutineFocus[] = ["lumina", "confort", "echilibru", "netezime"];

const openedSlugs = new Set([
  "night-reset",
  "glow-drops",
  "cloud-cleanse",
  "dew-theory",
  "velvet-barrier",
  "daily-veil-spf-50",
]);

const editorialSlugs = new Set(["night-reset", "daily-veil-spf-50"]);

function images(slug: string): Product["images"] {
  return {
    packshot: `/assets/products/${slug}/packshot.webp`,
    lifestyle: `/assets/products/${slug}/angle.webp`,
    texture: `/assets/products/${slug}/texture.webp`,
    front: `/assets/products/${slug}/front.webp`,
    angle: `/assets/products/${slug}/angle.webp`,
    detail: `/assets/products/${slug}/detail.webp`,
    opened: openedSlugs.has(slug) ? `/assets/products/${slug}/opened.webp` : undefined,
    editorial: editorialSlugs.has(slug) ? `/assets/products/${slug}/editorial.webp` : undefined,
  };
}

export function getProductGallery(product: Product): ProductGalleryImage[] {
  const frames: ProductGalleryImage[] = [
    {
      id: `${product.slug}-front`,
      src: product.images.front,
      alt: `${product.name}, ambalaj închis`,
      caption: "Ambalaj închis",
      type: "front",
      backgroundTone: "white",
      productId: product.slug,
      fit: "contain",
    },
  ];

  if (product.images.opened) {
    frames.push({
      id: `${product.slug}-opened`,
      src: product.images.opened,
      alt: `${product.name}, recipient deschis`,
      caption: "Recipient deschis",
      type: "opened",
      backgroundTone: "white",
      productId: product.slug,
      fit: "contain",
    });
  } else {
    frames.push({
      id: `${product.slug}-angle`,
      src: product.images.angle,
      alt: `${product.name}, unghi alternativ`,
      caption: "Unghi de studio",
      type: "angle",
      backgroundTone: "white",
      productId: product.slug,
      fit: "contain",
    });
  }

  frames.push({
    id: `${product.slug}-texture`,
    src: product.images.texture,
    alt: `Textura ${product.name}`,
    caption: "Textura formulei",
    type: "texture",
    backgroundTone: "editorial",
    productId: product.slug,
    fit: "cover",
  });

  if (product.images.editorial) {
    frames.push({
      id: `${product.slug}-editorial`,
      src: product.images.editorial,
      alt: `${product.name} în gest de aplicare`,
      caption: "În ritual",
      type: "editorial",
      backgroundTone: "editorial",
      productId: product.slug,
      fit: "cover",
    });
  }

  frames.push({
    id: `${product.slug}-detail`,
    src: product.images.detail,
    alt: `${product.name}, detaliu ambalaj`,
    caption: "Detaliu ambalaj",
    type: "detail",
    backgroundTone: "white",
    productId: product.slug,
    fit: "contain",
  });

  return frames;
}

export const categories: Category[] = [
  {
    slug: "curatare",
    name: "Curățare",
    blurb: "Geluri, uleiuri și balsamuri care lasă pielea confortabilă.",
  },
  {
    slug: "seruri",
    name: "Seruri",
    blurb: "Pași concentrați, cu textură care dispare repede.",
  },
  {
    slug: "hidratare",
    name: "Hidratare",
    blurb: "Creme, uleiuri și o ceață pentru senzația de suplețe.",
  },
  {
    slug: "protectie",
    name: "Protecție",
    blurb: "Ultimul gest al dimineții, purtat în fiecare zi.",
  },
  {
    slug: "noapte",
    name: "Noapte",
    blurb: "Fluide de seară, când tenul nu mai ține machiaj.",
  },
  {
    slug: "corp",
    name: "Corp",
    blurb: "Același limbaj de textură, dincolo de față.",
  },
  {
    slug: "ochi",
    name: "Contur ochi",
    blurb: "Un balsam mic pentru zona care se mișcă cel mai mult.",
  },
  {
    slug: "exfoliere",
    name: "Exfoliere",
    blurb: "Lustruire rară, niciodată un obicei zilnic.",
  },
  {
    slug: "machiaj",
    name: "Machiaj",
    blurb: "Un strat fin între îngrijire și fond de ten.",
  },
  {
    slug: "masti",
    name: "Măști",
    blurb: "Gesturi rare, cu textură densă sau gelată.",
  },
  {
    slug: "buze",
    name: "Buze",
    blurb: "Un balsam mic, pentru confort pe tot parcursul zilei.",
  },
  {
    slug: "seturi",
    name: "Seturi",
    blurb: "Mini ritualuri gata așezate, pentru a începe raftul.",
  },
];

export const products: Product[] = [
  {
    slug: "glow-drops",
    name: "Glow Drops",
    kind: "Ser de luminozitate",
    price: 189,
    size: "30 ml",
    category: "seruri",
    step: "tratament",
    feels: allFeels,
    focuses: ["lumina", "netezime"],
    texture: "Ser fluid, aproape apos",
    scent: "Fără parfum adăugat",
    short: "Câteva picături pentru un ten care prinde lumină, fără senzație grasă.",
    story:
      "Glow Drops este un ser ușor, gândit pentru diminețile în care vrei prospețime și un aspect odihnit. Se așază repede și lasă pielea suplă, gata pentru cremă și protecție solară.",
    use: [
      "După curățare, pune trei sau patru picături în palmă.",
      "Presară pe tenul ușor umed și masează până la absorbție.",
      "Continuă cu hidratarea. Dimineața, închide rutina cu Daily Veil SPF 50.",
    ],
    highlights: ["Ascorbil glucozid", "Extract de orez", "Acid hialuronic"],
    inci: "Aqua, Glycerin, Ascorbyl Glucoside, Sodium Hyaluronate, Oryza Sativa Extract, Panthenol, Propanediol.",
    suitable: "Potrivit când vrei lumină, fără un strat greu.",
    bestseller: true,
    images: images("glow-drops"),
  },
  {
    slug: "cloud-cleanse",
    name: "Cloud Cleanse",
    kind: "Gel de curățare",
    price: 98,
    size: "150 ml",
    category: "curatare",
    step: "curatare",
    feels: allFeels,
    focuses: allFocuses,
    texture: "Gel aerat, cu o spumă fină",
    scent: "Notă verde, foarte discretă",
    short: "Un gel catifelat care curăță machiajul ușor și lasă pielea confortabilă.",
    story:
      "Cloud Cleanse ridică praful zilei și machiajul subțire, fără să lase tenul tras. Este pasul cu care începe aproape orice rutină ÉLAN, dimineața și seara.",
    use: [
      "Umezește fața cu apă călduță.",
      "Masează o cantitate cât o alună, apoi clătește.",
      "Continuă cu serul, cât pielea este încă ușor umedă.",
    ],
    highlights: ["Pantenol", "Glicerină"],
    inci: "Aqua, Glycerin, Cocamidopropyl Betaine, Panthenol, Sodium Cocoyl Isethionate, Citric Acid.",
    suitable: "Potrivit pentru curățarea de fiecare zi, pe orice ten.",
    bestseller: true,
    images: images("cloud-cleanse"),
  },
  {
    slug: "dew-theory",
    name: "Dew Theory",
    kind: "Cremă hidratantă",
    price: 156,
    size: "50 ml",
    category: "hidratare",
    step: "hidratare",
    feels: ["mixta", "grasa", "blanda"],
    focuses: allFocuses,
    texture: "Cremă fluidă, cu absorbție rapidă",
    scent: "Fără parfum adăugat",
    short: "Hidratare care se simte ca o rouă, nu ca un strat.",
    story:
      "Dew Theory este crema de zi pentru tenul care nu vrea greutate. Lasă un finisaj suplu, bun sub machiaj și bun singur, cu protecția solară deasupra.",
    use: [
      "Aplică după ser, pe ten și pe gât.",
      "Așteaptă un minut înainte de Daily Veil sau de machiaj.",
      "Poate reveni seara, dacă pielea cere puțin, nu mult.",
    ],
    highlights: ["Acid hialuronic", "Niacinamidă"],
    inci: "Aqua, Glycerin, Niacinamide, Sodium Hyaluronate, Squalane, Cetyl Alcohol, Tocopherol.",
    suitable: "Potrivit pentru tenul mixt sau gras, și pentru zilele calde.",
    bestseller: true,
    images: images("dew-theory"),
  },
  {
    slug: "velvet-barrier",
    name: "Velvet Barrier",
    kind: "Cremă de confort",
    price: 174,
    size: "50 ml",
    category: "hidratare",
    step: "hidratare",
    feels: ["uscata", "blanda", "mixta"],
    focuses: ["confort", "netezime"],
    texture: "Cremă densă, catifelată",
    scent: "Lemn pal, abia simțit",
    short: "O cremă bogată pentru serile în care pielea cere liniște.",
    story:
      "Velvet Barrier închide rutina de seară cu un văl moale. Nu promitem reparații. Promitem o senzație de confort, de piele care nu mai cere nimic până dimineața.",
    use: [
      "Aplică seara, ultima, după ser sau fluid.",
      "O cantitate cât un bob de mazăre ajunge pentru tot tenul.",
      "Dimineața, curăță și continuă cu o cremă mai lejeră, dacă vrei.",
    ],
    highlights: ["Ceramide", "Squalane", "Centella"],
    inci: "Aqua, Squalane, Glycerin, Ceramide NP, Centella Asiatica Extract, Butyrospermum Parkii Butter, Tocopherol.",
    suitable: "Potrivit pentru tenul uscat și pentru serile reci.",
    images: images("velvet-barrier"),
  },
  {
    slug: "daily-veil-spf-50",
    name: "Daily Veil SPF 50",
    kind: "Protecție solară",
    price: 142,
    size: "40 ml",
    category: "protectie",
    step: "protectie",
    feels: allFeels,
    focuses: allFocuses,
    texture: "Loțiune fină, fără peliculă albă vizibilă",
    scent: "Curat, aproape absent",
    short: "Protecție zilnică, cu o textură care se poartă bine sub machiaj.",
    story:
      "Daily Veil este pasul de dimineață pe care nu îl sărim. Filtrele minerale stau în loțiune subțire, gândită să se așeze curat, fără să albărească tenul.",
    use: [
      "Aplică generos, ca ultim pas al rutinei de dimineață.",
      "Așteaptă să se așeze înainte de fondul de ten.",
      "Reaplică când stai mult afară. O ceață nu înlocuiește acest pas.",
    ],
    highlights: ["Oxid de zinc"],
    inci: "Aqua, Zinc Oxide, Glycerin, Caprylic Capric Triglyceride, Niacinamide, Silica, Tocopherol.",
    suitable: "Potrivit în fiecare dimineață, indiferent de anotimp.",
    bestseller: true,
    images: images("daily-veil-spf-50"),
  },
  {
    slug: "night-reset",
    name: "Night Reset",
    kind: "Fluid de noapte",
    price: 168,
    size: "30 ml",
    category: "noapte",
    step: "tratament",
    feels: allFeels,
    focuses: ["lumina", "netezime"],
    texture: "Fluid lejer",
    scent: "Fără parfum adăugat",
    short: "Un pas de seară pentru un aspect odihnit la trezire.",
    story:
      "Night Reset este fluidul pe care îl lași să stea cât dormi. Textura dispare repede și lasă tenul moale, pregătit pentru crema de închidere.",
    use: [
      "Seara, după curățare, aplică două sau trei pompe.",
      "Evită conturul ochilor. Acolo stă Linen Veil.",
      "Sigilează cu Velvet Barrier sau Afterglow Oil, după cum se simte pielea.",
    ],
    highlights: ["Centella", "Niacinamidă"],
    inci: "Aqua, Glycerin, Niacinamide, Centella Asiatica Extract, Panthenol, Allantoin.",
    suitable: "Potrivit seara, când vrei un pas în plus fără greutate.",
    bestseller: true,
    images: images("night-reset"),
  },
  {
    slug: "soft-ritual",
    name: "Soft Ritual",
    kind: "Ulei de curățare",
    price: 128,
    size: "100 ml",
    category: "curatare",
    step: "curatare",
    feels: allFeels,
    focuses: ["confort", "netezime"],
    texture: "Ulei care se transformă în lapte",
    scent: "Floare albă, discretă",
    short: "Dizolvă machiajul și protecția solară, apoi se clătește în lapte fin.",
    story:
      "Soft Ritual este primul gest al serii, atunci când ziua a lăsat straturi. Se emulsionează cu apă și pleacă fără să tragă de piele.",
    use: [
      "Masează pe tenul uscat, inclusiv peste Daily Veil.",
      "Adaugă puțină apă, până devine lapte.",
      "Clătește, apoi treci prin Cloud Cleanse.",
    ],
    highlights: ["Squalane"],
    inci: "Caprylic Capric Triglyceride, Squalane, Polysorbate 80, Tocopherol, Helianthus Annuus Seed Oil.",
    suitable: "Potrivit seara, mai ales după protecție solară sau machiaj.",
    images: images("soft-ritual"),
  },
  {
    slug: "calm-current",
    name: "Calm Current",
    kind: "Esență calmantă",
    price: 136,
    size: "120 ml",
    category: "seruri",
    step: "tratament",
    feels: ["blanda", "uscata", "mixta"],
    focuses: ["confort"],
    texture: "Esență apoasă",
    scent: "Fără parfum adăugat",
    short: "Un văl de apă pentru zilele în care tenul se simte solicitat.",
    story:
      "Calm Current se toarnă în palmă și se presează pe față. Nu este un medicament și nu înlocuiește sfatul unui specialist. Este un pas cosmetic de confort, scurt și răcoros.",
    use: [
      "După curățare, toarnă o monedă de esență în palmă.",
      "Presară, nu freca.",
      "Continuă cu serul sau direct cu crema.",
    ],
    highlights: ["Centella", "Pantenol"],
    inci: "Aqua, Glycerin, Panthenol, Centella Asiatica Extract, Sodium Hyaluronate, Allantoin.",
    suitable: "Potrivit când tenul cere blândețe, dimineața sau seara.",
    images: images("calm-current"),
  },
  {
    slug: "mist-hour",
    name: "Mist Hour",
    kind: "Ceață de prospețime",
    price: 86,
    size: "80 ml",
    category: "hidratare",
    step: "hidratare",
    feels: allFeels,
    focuses: ["confort", "lumina"],
    texture: "Ceață fină",
    scent: "Apă de castravete, foarte ușoară",
    short: "O ceață de purtat în geantă, între pașii rutinei sau peste machiaj.",
    story:
      "Mist Hour readuce prospețimea la mijlocul zilei. Nu înlocuiește crema și nu înlocuiește protecția solară. Este un gest mic, când aerul din cameră usucă tenul.",
    use: [
      "Închide ochii și pulverizează de la o palmă distanță.",
      "Lasă să se așeze sau presează ușor cu palmele.",
      "Poate sta peste machiaj, dacă straturile de dedesubt sunt deja fixate.",
    ],
    highlights: ["Acid hialuronic", "Glicerină"],
    inci: "Aqua, Glycerin, Sodium Hyaluronate, Cucumis Sativus Fruit Extract, Panthenol.",
    suitable: "Potrivit în geantă, nu ca înlocuitor de cremă.",
    fresh: true,
    images: images("mist-hour"),
  },
  {
    slug: "pearl-polish",
    name: "Pearl Polish",
    kind: "Exfoliant delicat",
    price: 118,
    size: "50 ml",
    category: "exfoliere",
    step: "tratament",
    feels: ["mixta", "grasa", "uscata"],
    focuses: ["netezime", "lumina"],
    texture: "Gel cu particule care se topesc",
    scent: "Citrice pale",
    short: "Lustruire blândă, o dată sau de două ori pe săptămână, pentru un aspect mai neted.",
    story:
      "Pearl Polish este un exfoliant cosmetic, nu un ritual zilnic. Particulele se dizolvă pe măsură ce masezi, ca să nu zgârie. Dacă tenul cere blândețe, sari peste acest pas.",
    use: [
      "Pe tenul curat și uscat, masează un minut.",
      "Clătește cu apă călduță.",
      "Folosește seara, apoi hidratează. Dimineața următoare, Daily Veil rămâne pe listă.",
    ],
    highlights: ["Extract de orez"],
    inci: "Aqua, Glycerin, Oryza Sativa Powder, Cellulose, Panthenol, Citric Acid.",
    suitable: "Potrivit ocazional, niciodată în fiecare zi.",
    images: images("pearl-polish"),
  },
  {
    slug: "linen-veil",
    name: "Linen Veil",
    kind: "Cremă pentru conturul ochilor",
    price: 154,
    size: "15 ml",
    category: "ochi",
    step: "hidratare",
    feels: allFeels,
    focuses: ["confort", "netezime"],
    texture: "Balsam ușor",
    scent: "Fără parfum adăugat",
    short: "Confort pentru conturul ochilor, cu o textură care se întinde curat.",
    story:
      "Linen Veil este un balsam mic, pentru zona care se mișcă cel mai mult. Căutăm un aspect odihnit și o senzație moale, nu promisiuni despre riduri.",
    use: [
      "Ia o cantitate cât un bob de orez pentru ambii ochi.",
      "Bate ușor cu inelarul, de la interior spre exterior.",
      "Dimineața și seara, după ser și înainte de cremă.",
    ],
    highlights: ["Acid hialuronic", "Ceramide"],
    inci: "Aqua, Glycerin, Squalane, Sodium Hyaluronate, Ceramide NP, Caffeine, Tocopherol.",
    suitable: "Potrivit în rutina de dimineață și în cea de seară.",
    images: images("linen-veil"),
  },
  {
    slug: "amber-milk",
    name: "Amber Milk",
    kind: "Lapte de corp",
    price: 112,
    size: "200 ml",
    category: "corp",
    step: "hidratare",
    feels: ["uscata", "mixta", "blanda"],
    focuses: ["confort"],
    texture: "Lapte fluid",
    scent: "Chihlimbar moale și vanilie verde",
    short: "Un lapte cald, cu absorbție rapidă, pentru pielea corpului.",
    story:
      "Amber Milk se întinde ușor după duș și nu lasă hainele lucioase. Este gestul de după rutină, când vrei același limbaj de textură și pe corp.",
    use: [
      "Aplică pe pielea încă ușor umedă.",
      "Insistă pe picioare și pe brațe.",
      "Lasă un minut înainte să te îmbraci.",
    ],
    highlights: ["Pantenol", "Squalane"],
    inci: "Aqua, Glycerin, Squalane, Panthenol, Butyrospermum Parkii Butter, Tocopherol.",
    suitable: "Potrivit după duș, pe pielea corpului.",
    images: images("amber-milk"),
  },
  {
    slug: "quiet-pore",
    name: "Quiet Pore",
    kind: "Fluid de echilibru",
    price: 162,
    size: "30 ml",
    category: "seruri",
    step: "tratament",
    feels: ["grasa", "mixta"],
    focuses: ["echilibru"],
    texture: "Fluid cu uscare mată",
    scent: "Fără parfum adăugat",
    short: "Pentru tenul care lucește până la prânz. Se simte lejer și lasă un aspect mai așezat.",
    story:
      "Quiet Pore este fluidul de zi pentru zona care cere echilibru. Nu închide porii și nu schimbă pielea peste noapte. Ține luciul în frâu până la următorul pas.",
    use: [
      "După curățare, aplică pe toată fața sau doar pe zona T.",
      "Lasă să se usuce înainte de Dew Theory.",
      "Dimineața, Daily Veil vine deasupra.",
    ],
    highlights: ["Niacinamidă"],
    inci: "Aqua, Niacinamide, Glycerin, Silica, Zinc PCA, Panthenol.",
    suitable: "Potrivit pentru tenul mixt sau gras.",
    fresh: true,
    images: images("quiet-pore"),
  },
  {
    slug: "silk-cushion",
    name: "Silk Cushion",
    kind: "Bază de machiaj",
    price: 134,
    size: "30 ml",
    category: "machiaj",
    step: "finisare",
    feels: allFeels,
    focuses: ["netezime", "lumina"],
    texture: "Emulsie mătăsoasă",
    scent: "Pudră curată",
    short: "Un strat fin care pregătește tenul și prelungește senzația de îngrijire sub machiaj.",
    story:
      "Silk Cushion stă între cremă și fond de ten. Nu este obligatoriu în rutină. Este pentru zilele în care machiajul trebuie să alunece, nu să se așeze pe uscăciune.",
    use: [
      "După cremă și după Daily Veil, ia o picătură.",
      "Întinde în strat subțire.",
      "Aplică machiajul când suprafața nu mai este lipicioasă.",
    ],
    highlights: ["Extract de orez"],
    inci: "Aqua, Glycerin, Oryza Sativa Extract, Dimethicone, Niacinamide, Silica.",
    suitable: "Potrivit doar în zilele cu machiaj.",
    images: images("silk-cushion"),
  },
  {
    slug: "dawn-balm",
    name: "Dawn Balm",
    kind: "Balsam de curățare",
    price: 146,
    size: "80 ml",
    category: "curatare",
    step: "curatare",
    feels: ["uscata", "blanda"],
    focuses: ["confort"],
    texture: "Balsam dens, care se topește",
    scent: "Floare de portocal, ștearsă",
    short: "Se topește la atingere și curăță fără să tragă de piele.",
    story:
      "Dawn Balm este alternativa bogată la uleiul de curățare, pentru tenul uscat. Îl folosim seara, când vrei un prim pas care se simte ca un masaj scurt.",
    use: [
      "Ia o cantitate cât o alună și încălzește balsamul între palme până se topește.",
      "Masează pe tenul uscat, apoi adaugă apă.",
      "Clătește și, dacă a rămas machiaj, treci prin Cloud Cleanse.",
    ],
    highlights: ["Squalane", "Ceramide"],
    inci: "Squalane, Cetyl Ethylhexanoate, Ceramide NP, Polyglyceryl 4 Oleate, Tocopherol.",
    suitable: "Potrivit seara, pentru tenul uscat.",
    images: images("dawn-balm"),
  },
  {
    slug: "afterglow-oil",
    name: "Afterglow Oil",
    kind: "Ulei facial",
    price: 158,
    size: "30 ml",
    category: "hidratare",
    step: "hidratare",
    feels: ["uscata", "mixta"],
    focuses: ["confort", "netezime"],
    texture: "Ulei uscat, cu luciu discret",
    scent: "Semințe calde",
    short: "Câteva picături sigilează rutina de seară și lasă un luciu liniștit.",
    story:
      "Afterglow Oil este ultimul gest, nu primul. Două picături peste cremă, sau în locul ei când tenul este deja confortabil, lasă un finisaj viu, niciodată ud.",
    use: [
      "Pune două picături în palmă.",
      "Presară pe ten seara, după fluid.",
      "Dacă pielea lucește prea tare, amestecă o picătură în Velvet Barrier.",
    ],
    highlights: ["Squalane", "Ceramide"],
    inci: "Squalane, Caprylic Capric Triglyceride, Ceramide NP, Tocopherol, Rosmarinus Officinalis Leaf Extract.",
    suitable: "Potrivit seara, pentru tenul uscat sau mixt.",
    images: images("afterglow-oil"),
  },
  {
    slug: "milk-cloud",
    name: "Milk Cloud",
    kind: "Lapte de curățare",
    price: 112,
    size: "150 ml",
    category: "curatare",
    step: "curatare",
    feels: allFeels,
    focuses: ["confort", "echilibru"],
    texture: "Lapte fin, fără spumă abundentă",
    scent: "Notă de orez, discretă",
    short: "Curăță machiajul ușor și lasă pielea catifelată, nu trasă.",
    story:
      "Milk Cloud este curățarea pentru diminețile liniștite. Se clătește ușor și lasă tenul gata pentru ser, fără senzație de uscăciune.",
    use: [
      "Masează pe tenul umed, cu mișcări scurte.",
      "Clătește cu apă călduță.",
      "Continuă cu serul pe pielea încă ușor umedă.",
    ],
    highlights: ["Pantenol", "Extract de orez"],
    inci: "Aqua, Glycerin, Caprylic Capric Triglyceride, Panthenol, Oryza Sativa Extract.",
    suitable: "Potrivit pentru curățarea de fiecare zi.",
    fresh: true,
    images: images("milk-cloud"),
  },
  {
    slug: "soft-dissolve",
    name: "Soft Dissolve",
    kind: "Balsam de curățare",
    price: 134,
    size: "80 ml",
    category: "curatare",
    step: "curatare",
    feels: ["uscata", "mixta", "blanda"],
    focuses: ["confort", "netezime"],
    texture: "Balsam care se topește în ulei",
    scent: "Floare albă, foarte discretă",
    short: "Dizolvă machiajul dens și protecția de zi, apoi se clătește în lapte.",
    story:
      "Soft Dissolve deschide seara. Se topește pe tenul uscat, ridică straturile zilei și se emulsionează cu apă fără să tragă de piele.",
    use: [
      "Masează pe tenul uscat până se topește.",
      "Adaugă apă până devine lapte.",
      "Clătește, apoi treci prin Cloud Cleanse sau Milk Cloud.",
    ],
    highlights: ["Squalane", "Ceramide"],
    inci: "Squalane, Caprylic Capric Triglyceride, Ceramide NP, Polyglyceryl 4 Oleate.",
    suitable: "Potrivit seara, după machiaj sau protecție solară.",
    fresh: true,
    images: images("soft-dissolve"),
  },
  {
    slug: "rice-soft",
    name: "Rice Soft",
    kind: "Gel exfoliant blând",
    price: 118,
    size: "100 ml",
    category: "exfoliere",
    step: "curatare",
    feels: ["mixta", "grasa", "blanda"],
    focuses: ["netezime", "echilibru"],
    texture: "Gel fin, cu granule moi",
    scent: "Fără parfum adăugat",
    short: "O lustruire rară, pentru zilele în care tenul cere netezime.",
    story:
      "Rice Soft nu este un gest zilnic. Este o curățare ușor exfoliantă, pe care o ții pentru una sau două seri pe săptămână.",
    use: [
      "Umezește tenul și masează o cantitate mică, o dată sau de două ori pe săptămână.",
      "Evită conturul ochilor.",
      "Continuă cu un ser calm și o cremă.",
    ],
    highlights: ["Extract de orez", "Pantenol"],
    inci: "Aqua, Glycerin, Oryza Sativa Powder, Panthenol, Cellulose.",
    suitable: "Potrivit ocazional, nu zilnic.",
    fresh: true,
    images: images("rice-soft"),
  },
  {
    slug: "barrier-thread",
    name: "Barrier Thread",
    kind: "Ser pentru barieră",
    price: 176,
    size: "30 ml",
    category: "seruri",
    step: "tratament",
    feels: ["uscata", "blanda", "mixta"],
    focuses: ["confort", "echilibru"],
    texture: "Ser dens, care se așază repede",
    scent: "Fără parfum adăugat",
    short: "Un ser care lasă pielea mai așezată, când tenul cere confort.",
    story:
      "Barrier Thread stă după curățare, înainte de cremă. Textura este densă, dar nu lipicioasă, și se potrivește serilor mai reci.",
    use: [
      "Aplică trei picături pe tenul umed.",
      "Așteaptă un minut, apoi sigilează cu cremă.",
      "Dimineața, poți sări peste el dacă tenul este deja confortabil.",
    ],
    highlights: ["Ceramide", "Pantenol"],
    inci: "Aqua, Glycerin, Ceramide NP, Panthenol, Sodium Hyaluronate.",
    suitable: "Potrivit când pielea cere blândețe.",
    fresh: true,
    images: images("barrier-thread"),
  },
  {
    slug: "peptide-quiet",
    name: "Peptide Quiet",
    kind: "Ser peptidic",
    price: 198,
    size: "30 ml",
    category: "seruri",
    step: "tratament",
    feels: allFeels,
    focuses: ["netezime", "lumina"],
    texture: "Ser fluid, cu finisaj satinat",
    scent: "Fără parfum adăugat",
    short: "Un pas concentrat pentru un aspect mai neted, fără film greu.",
    story:
      "Peptide Quiet este serul de seară pentru când vrei un gest concentrat, dar scurt. Se așază sub cremă și lasă tenul suplă.",
    use: [
      "După curățare, aplică trei sau patru picături.",
      "Masează până la absorbție.",
      "Continuă cu fluidul sau crema de noapte.",
    ],
    highlights: ["Peptide", "Acid hialuronic"],
    inci: "Aqua, Glycerin, Palmitoyl Tripeptide 1, Sodium Hyaluronate, Propanediol.",
    suitable: "Potrivit seara, pe orice ten.",
    fresh: true,
    images: images("peptide-quiet"),
  },
  {
    slug: "water-veil",
    name: "Water Veil",
    kind: "Cremă gel",
    price: 148,
    size: "50 ml",
    category: "hidratare",
    step: "hidratare",
    feels: ["mixta", "grasa", "blanda"],
    focuses: ["confort", "echilibru"],
    texture: "Gel cremă, cu absorbție rapidă",
    scent: "Fără parfum adăugat",
    short: "Hidratare ușoară, pentru zilele în care crema clasică e prea mult.",
    story:
      "Water Veil este crema de zi când vrei apă, nu greutate. Se așază bine sub protecție solară și sub machiaj.",
    use: [
      "Aplică după ser, pe ten și pe gât.",
      "Așteaptă un minut înainte de SPF.",
      "Seara, poți reveni dacă pielea cere puțin.",
    ],
    highlights: ["Acid hialuronic", "Niacinamidă"],
    inci: "Aqua, Glycerin, Sodium Hyaluronate, Niacinamide, Carbomer.",
    suitable: "Potrivit pentru tenul mixt sau gras.",
    fresh: true,
    images: images("water-veil"),
  },
  {
    slug: "sheer-guard",
    name: "Sheer Guard SPF 30",
    kind: "Fluid cu SPF",
    price: 128,
    size: "40 ml",
    category: "protectie",
    step: "protectie",
    feels: allFeels,
    focuses: ["lumina", "echilibru"],
    texture: "Fluid ușor, cu finisaj mat satinat",
    scent: "Fără parfum adăugat",
    short: "Un voal de zi mai lejer, pentru zilele scurte sau pentru reaplicare.",
    story:
      "Sheer Guard completează Daily Veil când vrei un format mai mic sau o textură mai aerată. Este o demonstrație fictivă, nu o certificare reală.",
    use: [
      "Aplică generos ca ultim strat al dimineții.",
      "Reaplică după câteva ore, dacă ești afară.",
      "Nu înlocuiește umbra și hainele.",
    ],
    highlights: ["Oxid de zinc", "Niacinamidă"],
    inci: "Aqua, Zinc Oxide, Caprylic Capric Triglyceride, Niacinamide, Glycerin.",
    suitable: "Potrivit dimineața, pe orice ten.",
    fresh: true,
    images: images("sheer-guard"),
  },
  {
    slug: "night-cloud",
    name: "Night Cloud",
    kind: "Mască overnight",
    price: 162,
    size: "50 ml",
    category: "masti",
    step: "hidratare",
    feels: ["uscata", "mixta", "blanda"],
    focuses: ["confort", "netezime"],
    texture: "Cremă densă, care se topește overnight",
    scent: "Notă pudrată, discretă",
    short: "Un gest rar de seară, când vrei un strat mai bogat peste rutină.",
    story:
      "Night Cloud nu înlocuiește crema de fiecare seară. Este masca pe care o deschizi când pielea cere un plus de confort.",
    use: [
      "O dată sau de două ori pe săptămână, aplică un strat generos seara.",
      "Lasă pe ten overnight.",
      "Dimineața, curăță blând și continuă rutina.",
    ],
    highlights: ["Ceramide", "Squalane"],
    inci: "Aqua, Squalane, Ceramide NP, Glycerin, Butyrospermum Parkii Butter.",
    suitable: "Potrivit ocazional, seara.",
    fresh: true,
    images: images("night-cloud"),
  },
  {
    slug: "clay-quiet",
    name: "Clay Quiet",
    kind: "Mască cu argilă",
    price: 108,
    size: "60 ml",
    category: "masti",
    step: "tratament",
    feels: ["mixta", "grasa"],
    focuses: ["echilibru", "netezime"],
    texture: "Pastă cremoasă, care se usucă ușor",
    scent: "Pământ curat, discret",
    short: "O mască scurtă pentru zonele care cer un reset pe textură.",
    story:
      "Clay Quiet stă pe ten zece minute, nu o oră. Este un gest rar, pentru zonele mai lucioase, fără să usuce tot chipul.",
    use: [
      "Aplică pe tenul curat, evitând conturul ochilor.",
      "Lasă zece minute, apoi clătește.",
      "Continuă cu un ser calm și o cremă.",
    ],
    highlights: ["Argilă", "Centella"],
    inci: "Aqua, Kaolin, Glycerin, Centella Asiatica Extract, Bentonite.",
    suitable: "Potrivit ocazional, pe ten mixt sau gras.",
    fresh: true,
    images: images("clay-quiet"),
  },
  {
    slug: "calm-sheet",
    name: "Calm Sheet",
    kind: "Mască hidratantă",
    price: 96,
    size: "50 ml",
    category: "masti",
    step: "hidratare",
    feels: allFeels,
    focuses: ["confort", "echilibru"],
    texture: "Gel cremă, rece la aplicare",
    scent: "Fără parfum adăugat",
    short: "O mască scurtă de hidratare, când tenul cere o pauză.",
    story:
      "Calm Sheet este masca de cinci minute. Nu înlocuiește crema, dar pregătește pielea pentru restul ritualului.",
    use: [
      "Aplică un strat generos pe tenul curat.",
      "Lasă cinci până la zece minute, apoi îndepărtează surplusul.",
      "Continuă cu serul sau cu crema.",
    ],
    highlights: ["Acid hialuronic", "Pantenol"],
    inci: "Aqua, Glycerin, Sodium Hyaluronate, Panthenol, Aloe Barbadensis Leaf Juice.",
    suitable: "Potrivit oricând, ca gest scurt.",
    fresh: true,
    images: images("calm-sheet"),
  },
  {
    slug: "silk-body",
    name: "Silk Body",
    kind: "Lapte de corp",
    price: 122,
    size: "250 ml",
    category: "corp",
    step: "hidratare",
    feels: allFeels,
    focuses: ["confort", "netezime"],
    texture: "Lapte fluid, care se absoarbe rapid",
    scent: "Bumbac curat, discret",
    short: "Hidratare pentru corp, cu textură care nu lasă film greu.",
    story:
      "Silk Body este laptele pe care îl ții lângă duș. Se așază repede și lasă pielea suplă, fără luciu ud.",
    use: [
      "Aplică pe pielea ușor umedă, după duș.",
      "Concentrează pe zonele mai uscate.",
      "Lasă un minut înainte de a te îmbrăca.",
    ],
    highlights: ["Squalane", "Pantenol"],
    inci: "Aqua, Glycerin, Squalane, Panthenol, Cetyl Alcohol.",
    suitable: "Potrivit zilnic, pe tot corpul.",
    fresh: true,
    images: images("silk-body"),
  },
  {
    slug: "palm-soft",
    name: "Palm Soft",
    kind: "Cremă de mâini",
    price: 68,
    size: "50 ml",
    category: "corp",
    step: "hidratare",
    feels: allFeels,
    focuses: ["confort"],
    texture: "Cremă densă, care dispare repede",
    scent: "Floare uscată, discretă",
    short: "Un tub mic pentru mâini, când pielea cere confort pe parcursul zilei.",
    story:
      "Palm Soft stă în geantă. Textura este densă la început și se așază fără să lase film lipicios pe telefon.",
    use: [
      "Aplică pe mâini curate, de câte ori e nevoie.",
      "Masează până la absorbție.",
      "Revino după spălare.",
    ],
    highlights: ["Ceramide", "Pantenol"],
    inci: "Aqua, Glycerin, Ceramide NP, Panthenol, Butyrospermum Parkii Butter.",
    suitable: "Potrivit pe tot parcursul zilei.",
    fresh: true,
    images: images("palm-soft"),
  },
  {
    slug: "ember-oil",
    name: "Ember Oil",
    kind: "Ulei de corp",
    price: 138,
    size: "100 ml",
    category: "corp",
    step: "hidratare",
    feels: ["uscata", "mixta"],
    focuses: ["confort", "netezime"],
    texture: "Ulei uscat, cu luciu cald",
    scent: "Semințe și lemn discret",
    short: "Câteva picături pentru corp, seara, când pielea cere un luciu liniștit.",
    story:
      "Ember Oil este gestul de seară pentru corp. Se încălzește în palmă și lasă un finisaj satinat, nu ud.",
    use: [
      "Pune câteva picături în palmă.",
      "Masează pe pielea ușor umedă.",
      "Așteaptă un minut înainte de a te așeza pe textile deschise.",
    ],
    highlights: ["Squalane", "Extract de orez"],
    inci: "Squalane, Caprylic Capric Triglyceride, Oryza Sativa Bran Oil, Tocopherol.",
    suitable: "Potrivit seara, pentru pielea uscată.",
    fresh: true,
    images: images("ember-oil"),
  },
  {
    slug: "lip-silk",
    name: "Lip Silk",
    kind: "Balsam de buze",
    price: 54,
    size: "10 ml",
    category: "buze",
    step: "finisare",
    feels: allFeels,
    focuses: ["confort"],
    texture: "Balsam dens, cu finisaj satinat",
    scent: "Fără parfum adăugat",
    short: "Un balsam mic pentru confort pe buze, ziua și seara.",
    story:
      "Lip Silk este gestul pe care îl repeți. Nu colorează, doar lasă buzele moi și confortabile.",
    use: [
      "Aplică pe buze curate, de câte ori e nevoie.",
      "Seara, poți lăsa un strat mai generos.",
      "Nu înlocuiește protecția solară pe buze afară.",
    ],
    highlights: ["Squalane", "Ceramide"],
    inci: "Squalane, Ricinus Communis Seed Oil, Ceramide NP, Beeswax, Tocopherol.",
    suitable: "Potrivit zilnic.",
    fresh: true,
    images: images("lip-silk"),
  },
  {
    slug: "eye-dew",
    name: "Eye Dew",
    kind: "Gel pentru ochi",
    price: 132,
    size: "15 ml",
    category: "ochi",
    step: "hidratare",
    feels: allFeels,
    focuses: ["confort", "lumina"],
    texture: "Gel rece, care se așază rapid",
    scent: "Fără parfum adăugat",
    short: "Un gel ușor pentru conturul ochilor, dimineața sau seara.",
    story:
      "Eye Dew completează Linen Veil când vrei o textură mai aerată. Se așază fără a migra în pliu.",
    use: [
      "Aplică o cantitate mică pe inelar.",
      "Bate ușor pe osul orbital.",
      "Continuă cu restul rutinei.",
    ],
    highlights: ["Acid hialuronic", "Cafeină cosmetică"],
    inci: "Aqua, Glycerin, Sodium Hyaluronate, Caffeine, Panthenol.",
    suitable: "Potrivit dimineața și seara.",
    fresh: true,
    images: images("eye-dew"),
  },
  {
    slug: "dawn-kit",
    name: "Dawn Kit",
    kind: "Set de dimineață",
    price: 289,
    size: "3 × mini",
    category: "seturi",
    step: "finisare",
    feels: allFeels,
    focuses: allFocuses,
    texture: "Trei texturi: gel, ser, fluid",
    scent: "Fără parfum adăugat",
    short: "Un set scurt pentru a începe ritualul de dimineață, în format mini.",
    story:
      "Dawn Kit adună trei gesturi de zi: curățare, ser și hidratare ușoară. Este o demonstrație de raft, nu un pachet livrat.",
    use: [
      "Curăță cu mini gelul.",
      "Aplică serul pe ten umed.",
      "Închide cu fluidul, apoi cu protecția solară separată.",
    ],
    highlights: ["Niacinamidă", "Acid hialuronic"],
    inci: "Formulele din set urmează listele produselor din colecția de zi.",
    suitable: "Potrivit ca început de rutină.",
    fresh: true,
    images: images("dawn-kit"),
  },
];

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getCategory(slug: string) {
  return categories.find((category) => category.slug === slug);
}

export function getBestsellers() {
  return products.filter((product) => product.bestseller);
}

export function getByCategory(slug: string) {
  return products.filter((product) => product.category === slug);
}

export function getBySlugs(slugs: string[]) {
  return slugs
    .map((slug) => getProduct(slug))
    .filter((product): product is Product => Boolean(product));
}

export function getRelated(slug: string, limit = 3) {
  const current = getProduct(slug);
  if (!current) return [];
  const same = products.filter(
    (product) => product.slug !== slug && product.category === current.category,
  );
  const rest = products.filter(
    (product) => product.slug !== slug && product.category !== current.category,
  );
  return [...same, ...rest].slice(0, limit);
}

export function searchProducts(query: string) {
  const needle = query.trim().toLocaleLowerCase("ro");
  if (needle.length < 2) return [];
  return products.filter((product) =>
    [product.name, product.kind, product.short, product.texture, ...product.highlights]
      .join(" ")
      .toLocaleLowerCase("ro")
      .includes(needle),
  );
}
