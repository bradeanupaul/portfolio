#!/usr/bin/env node
/**
 * Portfolio showcase cards — desktop + mobile in one file, English copy,
 * SEO rationale, tech stack. 1800×1200.
 *
 * Usage: node scripts/compose-portfolio-showcases.mjs
 *        CAPTURE=1 node scripts/compose-portfolio-showcases.mjs  # refresh shots first
 */
import { chromium } from "playwright";
import {
  mkdirSync,
  writeFileSync,
  existsSync,
  copyFileSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const projectsDir = join(root, "public/projects");
const shotsDir = join(root, "..", "client-presentations", "showcase-shots");
const desktopOut = join(
  process.env.HOME || tmpdir(),
  "Desktop",
  "portfolio-showcases",
);

const W = 1800;
const H = 1200;

const SITES = {
  "bella-notte": {
    port: 3001,
    name: "Bella Notte",
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "Prisma", "SQLite"],
    theme: {
      bg: "#0a0908",
      bg2: "#1b1713",
      accent: "#d8af5b",
      ink: "#f6efe4",
      muted: "rgba(246,239,228,0.62)",
      word: "rgba(216,175,91,0.11)",
      display: "Cormorant Garamond",
      sans: "DM Sans",
      fonts:
        "family=Cormorant+Garamond:wght@600;700&family=DM+Sans:wght@400;500;600",
    },
  },
  veltra: {
    port: 3002,
    name: "VELTRA",
    stack: ["Next.js", "TypeScript", "Tailwind", "GSAP", "Prisma", "SQLite"],
    theme: {
      bg: "#1B2A25",
      bg2: "#243D36",
      accent: "#E7BF92",
      ink: "#F3EBE1",
      muted: "rgba(243,235,225,0.62)",
      word: "rgba(231,191,146,0.12)",
      display: "Cormorant Garamond",
      sans: "Manrope",
      fonts:
        "family=Cormorant+Garamond:wght@600;700&family=Manrope:wght@400;500;600",
      lightWord: false,
    },
  },
  "vanta-ink": {
    port: 3003,
    name: "VANTA INK",
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "Prisma", "SQLite"],
    theme: {
      bg: "#0b0b0c",
      bg2: "#161618",
      accent: "#ff5538",
      ink: "#f5f3ee",
      muted: "rgba(245,243,238,0.6)",
      word: "rgba(255,85,56,0.13)",
      display: "Anton",
      sans: "Manrope",
      fonts: "family=Anton&family=Manrope:wght@400;500;600",
      upper: true,
    },
  },
  "aurelia-estates": {
    port: 3004,
    name: "Aurelia Estates",
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "Leaflet", "Zod"],
    theme: {
      bg: "#0f172a",
      bg2: "#111f35",
      accent: "#60a5fa",
      ink: "#f8fafc",
      muted: "rgba(248,250,252,0.6)",
      word: "rgba(96,165,250,0.13)",
      display: "Plus Jakarta Sans",
      sans: "Manrope",
      fonts:
        "family=Plus+Jakarta+Sans:wght@600;700&family=Manrope:wght@400;500;600",
    },
  },
  "elan-skin": {
    port: 3005,
    name: "ÉLAN SKIN",
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "Zustand", "Prisma"],
    theme: {
      bg: "#2a2433",
      bg2: "#3a3145",
      accent: "#c4a8d8",
      ink: "#faf8fc",
      muted: "rgba(250,248,252,0.6)",
      word: "rgba(196,168,216,0.14)",
      display: "DM Serif Display",
      sans: "Manrope",
      fonts:
        "family=DM+Serif+Display&family=Manrope:wght@400;500;600",
    },
  },
};

/** Light paper variants for alternate cards */
const LIGHT = {
  veltra: {
    bg: "#F3EBE1",
    bg2: "#E8DFD2",
    accent: "#9A6445",
    ink: "#1B2A25",
    muted: "rgba(27,42,37,0.58)",
    word: "rgba(154,100,69,0.13)",
    display: "Cormorant Garamond",
    sans: "Manrope",
    fonts:
      "family=Cormorant+Garamond:wght@600;700&family=Manrope:wght@400;500;600",
    light: true,
  },
  "aurelia-estates": {
    bg: "#f4f8fd",
    bg2: "#e8eef8",
    accent: "#2563b8",
    ink: "#111f35",
    muted: "rgba(17,31,53,0.58)",
    word: "rgba(37,99,184,0.12)",
    display: "Plus Jakarta Sans",
    sans: "Manrope",
    fonts:
      "family=Plus+Jakarta+Sans:wght@600;700&family=Manrope:wght@400;500;600",
    light: true,
  },
  "elan-skin": {
    bg: "#faf8fc",
    bg2: "#efe6f6",
    accent: "#8463a1",
    ink: "#292632",
    muted: "rgba(41,38,50,0.58)",
    word: "rgba(132,99,161,0.12)",
    display: "DM Serif Display",
    sans: "Manrope",
    fonts:
      "family=DM+Serif+Display&family=Manrope:wght@400;500;600",
    light: true,
  },
};

const CARDS = [
  {
    slug: "bella-notte",
    id: "menu",
    word: "MENU",
    label: "Interactive menu",
    route: "/meniu",
    points: [
      "Category chips for antipasti, pasta, pizza, desserts and more — guests jump without scrolling the whole list.",
      "Search and a vegetarian filter keep the menu usable on a busy Friday night phone.",
      "Each dish opens its own page with price, story and a path into table booking.",
    ],
    seo: {
      title: "SEO-friendly",
      why: "Every dish has a stable URL and descriptive title, so Google can index signature plates as separate landing pages — not one endless scroll of text.",
    },
  },
  {
    slug: "bella-notte",
    id: "booking",
    word: "BOOKING",
    label: "Table reservation",
    route: "/rezervari",
    points: [
      "Guests pick a day, a time slot and party size in one flow — no third-party widget.",
      "Capacity per slot is visible, so the kitchen does not overbook the demo calendar.",
      "Requests save locally with validation; clearly marked as a demo, no real email blast.",
    ],
    seo: {
      title: "SEO-friendly",
      why: "The reservation page is a crawlable route with clear headings and local intent (book a table), not a JavaScript-only popup that search engines skip.",
    },
  },
  {
    slug: "bella-notte",
    id: "gallery",
    word: "GALLERY",
    label: "Culinary gallery",
    route: "/galerie",
    points: [
      "Filters for restaurant, plates, kitchen and events keep the mood board navigable.",
      "Lightbox with captions — atmosphere without blocking the path to menu or booking.",
      "Images stay content, not decoration: each frame supports the Italian brand story.",
    ],
    seo: {
      title: "SEO-friendly",
      why: "Gallery pages use real image alt text and shareable URLs, so visual search and social previews can describe the restaurant — not a blank image dump.",
    },
  },
  {
    slug: "veltra",
    id: "rooms",
    word: "ROOMS",
    label: "Room catalog & detail",
    route: "/camere/mountain-view-suite",
    listRoute: "/camere",
    points: [
      "Comparable cards: square metres, guests and from-price on the same line.",
      "Detail pages list amenities and a clear CTA into the stay wizard.",
      "Desktop alternates photo and copy; mobile stacks photo above facts.",
    ],
    seo: {
      title: "SEO-friendly",
      why: "Each room type has its own URL (/camere/slug) with unique titles and facts, so searches for suite names or capacity can land on the right product page.",
    },
    light: false,
  },
  {
    slug: "veltra",
    id: "booking",
    word: "RESERVE",
    label: "Stay booking wizard",
    route: "/rezervari",
    points: [
      "Five steps: dates → available rooms → guest data → summary → reference code.",
      "Availability checks overlap and capacity; winter and weekend rates apply in demo.",
      "No card fields — the product is the request flow, not a fake payment wall.",
    ],
    seo: {
      title: "SEO-friendly",
      why: "Booking lives on a dedicated /rezervari route with step headings search engines can read, instead of a modal that disappears from the HTML tree.",
    },
    light: true,
  },
  {
    slug: "veltra",
    id: "spa",
    word: "SPA",
    label: "Spa & restaurant pages",
    route: "/spa",
    points: [
      "Spa and restaurant are first-class routes in the main nav — not buried footers.",
      "Ritual steps and menu tabs keep long content scannable on phone.",
      "CTAs route into contact or booking with the right intent pre-selected.",
    ],
    seo: {
      title: "SEO-friendly",
      why: "Separate /spa and /restaurant pages target distinct queries (sauna, dinner, allergens) with their own titles and structured sections.",
    },
  },
  {
    slug: "vanta-ink",
    id: "portfolio",
    word: "WORK",
    label: "Filterable portfolio",
    route: "/portofoliu",
    points: [
      "Filter by style, artist, placement and scale — the grid keeps image ratios.",
      "Opening a piece does not wipe the active filters when you go back.",
      "Dense After Dark layout that still reads as a product, not a moodboard-only dump.",
    ],
    seo: {
      title: "SEO-friendly",
      why: "Each tattoo piece can resolve to its own URL with artist and style in the title, helping style-specific searches find the studio.",
    },
  },
  {
    slug: "vanta-ink",
    id: "artists",
    word: "ARTISTS",
    label: "Artist profiles",
    route: "/artisti/mara-ionescu",
    points: [
      "Dedicated profile: portrait, bio and related work in one editorial page.",
      "Guests book a consultation with an artist already in mind.",
      "Brand voice stays After Dark across every artist route.",
    ],
    seo: {
      title: "SEO-friendly",
      why: "Artist pages are indexable profiles — useful when someone searches for a name or a specialty inked at the studio.",
    },
  },
  {
    slug: "vanta-ink",
    id: "booking",
    word: "BOOK",
    label: "Consultation booking",
    route: "/programare",
    points: [
      "Five-step flow: idea → artist → timing → contact → review.",
      "Style, body placement and size are captured before the studio replies.",
      "Demo persistence locally — no live calendar commitment.",
    ],
    seo: {
      title: "SEO-friendly",
      why: "The booking path is a real page with readable steps and CTAs, so “book tattoo consultation” intent has a crawlable destination.",
    },
  },
  {
    slug: "aurelia-estates",
    id: "catalog",
    word: "CATALOG",
    label: "Property catalog",
    route: "/proprietati",
    points: [
      "Grid, list and map views over the same inventory.",
      "Status badges (exclusive, reserved, sold) and favorites stay visible.",
      "Architecture photography framed as product cards, not a PDF dump.",
    ],
    seo: {
      title: "SEO-friendly",
      why: "Listings resolve to unique property URLs with location and type in the title — ready for neighbourhood and “for sale” queries.",
    },
  },
  {
    slug: "aurelia-estates",
    id: "filters",
    word: "FILTERS",
    label: "URL-persistent filters",
    route: "/proprietati",
    points: [
      "Location, type, budget, bedrooms and size sit in the query string.",
      "Share a filtered link — the colleague opens the same shortlist.",
      "Clear chips and a reset control keep complex searches honest.",
    ],
    seo: {
      title: "SEO-friendly",
      why: "Filter state in the URL means crawlable and shareable result sets; bots and humans land on the same selection, not a forgotten client-only store.",
    },
    light: true,
  },
  {
    slug: "aurelia-estates",
    id: "map",
    word: "MAP",
    label: "Map & viewing request",
    route: "/programeaza-vizionare",
    points: [
      "Real map pins for inventory — geography is part of the product.",
      "Viewing requests collect contact and preferred slot in one form.",
      "Property detail pages keep gallery, facts and CTA together.",
    ],
    seo: {
      title: "SEO-friendly",
      why: "Map and viewing pages use semantic headings and place names, reinforcing local SEO for districts the agency actually covers.",
    },
  },
  {
    slug: "elan-skin",
    id: "shop",
    word: "SHOP",
    label: "Skincare shop",
    route: "/magazin",
    points: [
      "Browse by category and skin type without losing the brand calm.",
      "Product cards lead into rich PDPs with routine context.",
      "Mobile keeps filters and cart entry within thumb reach.",
    ],
    seo: {
      title: "SEO-friendly",
      why: "Category and product routes are separate indexable pages — serums and SPF can rank on their own terms, not only on a single shop shell.",
    },
  },
  {
    slug: "elan-skin",
    id: "cart",
    word: "CART",
    label: "Cart & product detail",
    route: "/produs/glow-drops",
    points: [
      "PDP explains where the product sits in a morning or night routine.",
      "Cart and favorites persist in the browser until checkout.",
      "Totals recalculate clearly before the guest commits.",
    ],
    seo: {
      title: "SEO-friendly",
      why: "Product pages carry unique titles, descriptions and structured content — the kind of detail Google needs for rich product understanding.",
    },
    light: true,
  },
  {
    slug: "elan-skin",
    id: "checkout",
    word: "CHECKOUT",
    label: "Checkout flow",
    route: "/checkout",
    points: [
      "Address and review steps without a fake card form wall.",
      "Server-side price recalculation keeps the demo honest.",
      "Clear demo labelling — no accidental “payment succeeded” theatre.",
    ],
    seo: {
      title: "SEO-friendly",
      why: "Checkout is a reachable route with clear structure; the shop still exposes product and category URLs for discovery while conversion stays on-site.",
    },
  },
];

const HIGHLIGHT_MAP = {
  menu: "highlight-menu.png",
  booking: "highlight-booking.png",
  gallery: "highlight-gallery.png",
  rooms: "highlight-rooms.png",
  spa: "highlight-spa.png",
  portfolio: "highlight-portfolio.png",
  artists: "highlight-artist.png",
  catalog: "highlight-catalog.png",
  filters: "highlight-filters.png",
  map: "highlight-map.png",
  shop: "highlight-shop.png",
  cart: "highlight-cart.png",
  checkout: "highlight-checkout.png",
};

function fileUrl(abs) {
  const u = abs.replaceAll("\\", "/");
  return u.startsWith("/") ? `file://${u}` : `file:///${u}`;
}

function shotPath(slug, key, device) {
  return join(shotsDir, slug, `${key}__${device}.jpg`);
}

function pickDesk(slug, id) {
  const preferred = [
    shotPath(slug, id, "desktop"),
    join(projectsDir, slug, HIGHLIGHT_MAP[id] || ""),
    join(projectsDir, slug, "screen-desktop.png"),
  ];
  for (const p of preferred) if (p && existsSync(p)) return p;
  return null;
}

function pickPhone(slug, id) {
  const preferred = [
    shotPath(slug, id, "mobile"),
    join(projectsDir, slug, "screen-mobile.png"),
  ];
  for (const p of preferred) if (existsSync(p)) return p;
  return null;
}

async function prepare(page) {
  await page.waitForLoadState("domcontentloaded").catch(() => {});
  await page.waitForTimeout(400);
  await page.evaluate(() => {
    try {
      sessionStorage.setItem("bn-loader-shown", "1");
      sessionStorage.setItem("veltra-loader-seen", "1");
      sessionStorage.setItem("elan-loader-seen", "1");
      localStorage.setItem("elan-cookie", "da");
      localStorage.setItem("elan-cookie-consent", "1");
      localStorage.setItem("cookie-consent", "1");
    } catch {}
    for (const el of [...document.querySelectorAll("body *")]) {
      const s = getComputedStyle(el);
      if (s.position !== "fixed" && s.position !== "absolute") continue;
      const z = parseInt(s.zIndex || "0", 10);
      if (z < 40) continue;
      const r = el.getBoundingClientRect();
      if (r.width >= innerWidth * 0.8 && r.height >= innerHeight * 0.8)
        el.style.display = "none";
    }
    for (const el of document.querySelectorAll(
      "[class*='cookie'], [id*='cookie'], [class*='consent'], [aria-label*='cookie' i]",
    )) {
      el.style.display = "none";
    }
    for (const el of document.querySelectorAll(
      "main *, body section *, body header *",
    )) {
      el.style.setProperty("opacity", "1", "important");
      el.style.setProperty("transform", "none", "important");
      el.style.setProperty("filter", "none", "important");
      el.style.setProperty("visibility", "visible", "important");
    }
  });
  await page.waitForTimeout(300);
}

async function captureShots(browser) {
  mkdirSync(shotsDir, { recursive: true });
  const devices = [
    { name: "desktop", width: 1480, height: 900, scale: 1, outW: 1480, outH: 900 },
    { name: "mobile", width: 450, height: 970, scale: 2, outW: 900, outH: 1940 },
  ];

  for (const card of CARDS) {
    const site = SITES[card.slug];
    const dir = join(shotsDir, card.slug);
    mkdirSync(dir, { recursive: true });
    for (const device of devices) {
      const jpg = join(dir, `${card.id}__${device.name}.jpg`);
      if (existsSync(jpg) && process.env.FORCE !== "1") {
        console.log(`  skip ${card.slug}/${card.id}__${device.name}`);
        continue;
      }
      const context = await browser.newContext({
        viewport: { width: device.width, height: device.height },
        deviceScaleFactor: device.scale,
      });
      const page = await context.newPage();
      try {
        await page.goto(`http://127.0.0.1:${site.port}${card.route}`, {
          waitUntil: "domcontentloaded",
          timeout: 90000,
        });
        await prepare(page);
        const png = join(dir, `${card.id}__${device.name}.png`);
        await page.screenshot({ path: png, fullPage: false, type: "png" });
        execFileSync(
          "sips",
          ["-z", String(device.outH), String(device.outW), png],
          { stdio: "pipe" },
        );
        execFileSync(
          "python3",
          [
            "-c",
            `from PIL import Image; import os
im=Image.open(${JSON.stringify(png)}).convert('RGB')
im.save(${JSON.stringify(jpg)},'JPEG',quality=84,optimize=True)
os.remove(${JSON.stringify(png)})`,
          ],
          { stdio: "pipe" },
        );
        console.log(`  OK ${card.slug}/${card.id}__${device.name}`);
      } catch (e) {
        console.error(`  FAIL ${card.slug}/${card.id} ${device.name}:`, e.message);
      } finally {
        await context.close();
      }
    }
  }
}

function buildHtml(card, deskUrl, phoneUrl) {
  const site = SITES[card.slug];
  const t = card.light && LIGHT[card.slug] ? LIGHT[card.slug] : site.theme;
  const stack = site.stack;
  const wordStyle = t.upper
    ? "text-transform:uppercase;letter-spacing:0.04em;"
    : "letter-spacing:-0.04em;";
  const points = card.points
    .map(
      (p) =>
        `<li><span class="dot"></span><span>${p.replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</span></li>`,
    )
    .join("");
  const tech = stack.map((s) => `<span class="tech">${s}</span>`).join("");

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<link href="https://fonts.googleapis.com/css2?${t.fonts}&display=swap" rel="stylesheet" />
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{width:${W}px;height:${H}px;overflow:hidden;background:${t.bg}}
  .stage{
    width:${W}px;height:${H}px;position:relative;overflow:hidden;
    background:
      radial-gradient(ellipse 70% 55% at 78% 35%, ${t.bg2} 0%, transparent 65%),
      linear-gradient(150deg, ${t.bg} 0%, ${t.bg2} 100%);
    font-family:"${t.sans}", system-ui, sans-serif;
    color:${t.ink};
  }
  .word{
    position:absolute;left:-1%;top:2%;
    font-family:"${t.display}", Georgia, serif;
    font-size:200px;font-weight:700;line-height:0.85;
    color:${t.word};${wordStyle}
    pointer-events:none;z-index:1;white-space:nowrap;
  }
  .left{
    position:absolute;left:48px;top:56px;bottom:48px;width:520px;z-index:3;
    display:flex;flex-direction:column;
  }
  .eyebrow{font-size:11px;letter-spacing:0.2em;text-transform:uppercase;font-weight:650;color:${t.accent};margin-bottom:10px}
  h1{font-family:"${t.display}", Georgia, serif;font-size:42px;font-weight:650;letter-spacing:-0.02em;line-height:1.05;margin-bottom:10px;${t.upper ? "text-transform:uppercase;" : ""}}
  .site{font-size:13px;color:${t.muted};margin-bottom:22px;font-weight:500}
  .points{list-style:none;display:grid;gap:12px;margin-bottom:22px}
  .points li{display:grid;grid-template-columns:10px 1fr;gap:10px;align-items:start;font-size:14px;line-height:1.45;color:${t.muted}}
  .dot{width:7px;height:7px;border-radius:50%;background:${t.accent};margin-top:6px}
  .seo{
    margin-top:auto;padding:16px 18px;border-left:3px solid ${t.accent};
    background:${t.light ? "rgba(0,0,0,0.04)" : "rgba(255,255,255,0.05)"};
    border-radius:0 10px 10px 0;
  }
  .seo h3{font-size:12px;letter-spacing:0.16em;text-transform:uppercase;color:${t.accent};margin-bottom:8px;font-weight:700}
  .seo p{font-size:13.5px;line-height:1.45;color:${t.ink};opacity:0.92}
  .stack{margin-top:18px}
  .stack .lbl{font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:${t.muted};margin-bottom:8px;font-weight:650}
  .techs{display:flex;flex-wrap:wrap;gap:7px}
  .tech{
    font-size:11px;font-weight:600;padding:5px 10px;border-radius:999px;
    border:1px solid ${t.light ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.16)"};
    color:${t.ink};
  }
  .desk{
    position:absolute;right:52px;top:64px;width:1050px;z-index:4;
    border-radius:16px;overflow:hidden;
    box-shadow:0 32px 80px rgba(0,0,0,${t.light ? "0.16" : "0.48"}), 0 0 0 1px rgba(255,255,255,${t.light ? "0.35" : "0.08"});
  }
  .desk img{display:block;width:100%;aspect-ratio:1480/900;object-fit:cover;object-position:top}
  .phone{
    position:absolute;right:36px;bottom:40px;width:250px;z-index:5;
    border-radius:26px;overflow:hidden;
    box-shadow:0 26px 55px rgba(0,0,0,${t.light ? "0.2" : "0.55"}), 0 0 0 1px rgba(255,255,255,${t.light ? "0.4" : "0.1"});
  }
  .phone img{display:block;width:100%;aspect-ratio:900/1940;object-fit:cover;object-position:top}
  .caps{
    position:absolute;right:310px;bottom:48px;z-index:5;
    display:flex;gap:10px;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;font-weight:650;color:${t.muted};
  }
  .caps span{padding:5px 10px;border:1px solid ${t.light ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.14)"};border-radius:999px}
</style>
</head>
<body>
  <div class="stage">
    <div class="word">${card.word}</div>
    <div class="left">
      <div class="eyebrow">Product surface</div>
      <h1>${card.label}</h1>
      <div class="site">${site.name} · web &amp; mobile</div>
      <ul class="points">${points}</ul>
      <div class="seo">
        <h3>${card.seo.title}</h3>
        <p>${card.seo.why}</p>
      </div>
      <div class="stack">
        <div class="lbl">Tech stack</div>
        <div class="techs">${tech}</div>
      </div>
    </div>
    ${deskUrl ? `<div class="desk"><img src="${deskUrl}" alt="" /></div>` : ""}
    ${phoneUrl ? `<div class="phone"><img src="${phoneUrl}" alt="" /></div>` : ""}
    <div class="caps"><span>Desktop 1480×900</span><span>Mobile 900×1940</span></div>
  </div>
</body>
</html>`;
}

async function main() {
  const browser = await chromium.launch({ headless: true });

  // Always try capture when CAPTURE=1 or shots missing
  const needCapture =
    process.env.CAPTURE === "1" ||
    CARDS.some(
      (c) =>
        !existsSync(shotPath(c.slug, c.id, "desktop")) ||
        !existsSync(shotPath(c.slug, c.id, "mobile")),
    );

  if (needCapture) {
    console.log("▶ capturing desktop + mobile shots");
    const up = {};
    for (const slug of Object.keys(SITES)) {
      try {
        const res = await fetch(`http://127.0.0.1:${SITES[slug].port}/`, {
          signal: AbortSignal.timeout(15000),
        });
        up[slug] = res.status < 500;
        if (!up[slug]) console.warn("port warn", slug, res.status);
      } catch (e) {
        up[slug] = false;
        console.warn(`Port ${SITES[slug].port} (${slug}) not up — will use fallbacks`);
      }
    }
    // only capture cards whose site is up
    const orig = [...CARDS];
    CARDS.length = 0;
    for (const c of orig) if (up[c.slug]) CARDS.push(c);
    if (CARDS.length) await captureShots(browser);
    CARDS.length = 0;
    CARDS.push(...orig);
  }

  const page = await browser.newPage({
    viewport: { width: W, height: H },
    deviceScaleFactor: 1,
  });
  const tmp = join(tmpdir(), "portfolio-showcase-html");
  mkdirSync(tmp, { recursive: true });
  mkdirSync(desktopOut, { recursive: true });

  let ok = 0;
  for (const card of CARDS) {
    const desk = pickDesk(card.slug, card.id);
    const phone = pickPhone(card.slug, card.id);
    if (!desk) {
      console.warn(`SKIP ${card.slug}/${card.id} — no desktop`);
      continue;
    }
    if (!phone) console.warn(`  warn ${card.slug}/${card.id} — no mobile, using fallback if any`);

    const outDir = join(projectsDir, card.slug);
    mkdirSync(outDir, { recursive: true });
    const deskOut = join(desktopOut, card.slug);
    mkdirSync(deskOut, { recursive: true });

    const htmlPath = join(tmp, `${card.slug}-${card.id}.html`);
    writeFileSync(
      htmlPath,
      buildHtml(card, fileUrl(desk), phone ? fileUrl(phone) : null),
      "utf8",
    );
    await page.goto(fileUrl(htmlPath), { waitUntil: "networkidle", timeout: 60000 });
    await page.evaluate(async () => {
      if (document.fonts?.ready) await document.fonts.ready;
    });
    await page.waitForTimeout(450);

    const out = join(outDir, `showcase-${card.id}.png`);
    await page.screenshot({
      path: out,
      type: "png",
      clip: { x: 0, y: 0, width: W, height: H },
    });
    copyFileSync(out, join(deskOut, `showcase-${card.id}.png`));
    const hl = HIGHLIGHT_MAP[card.id];
    if (hl) copyFileSync(out, join(outDir, hl));
    console.log(`OK ${card.slug}/showcase-${card.id}.png${phone ? " (+mobile)" : ""}`);
    ok++;
  }

  await browser.close();
  console.log(`\nDone — ${ok} cards → ${desktopOut}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
