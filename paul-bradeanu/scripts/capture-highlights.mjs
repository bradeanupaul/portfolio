import { chromium } from "playwright";
import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve("public/projects");
/** 16:10 — matches highlight frames in the portfolio UI */
const VIEWPORT = { width: 1600, height: 1000 };

/** @type {{ slug: string; file: string; url: string; prepare?: (page: import('playwright').Page) => Promise<void> }[]} */
const shots = [
  {
    slug: "bella-notte",
    file: "highlight-menu.png",
    url: "http://localhost:3001/meniu",
  },
  {
    slug: "bella-notte",
    file: "highlight-booking.png",
    url: "http://localhost:3001/rezervari",
  },
  {
    slug: "bella-notte",
    file: "highlight-gallery.png",
    url: "http://localhost:3001/galerie",
    prepare: async (page) => {
      await page.goto("http://localhost:3001/galerie", {
        waitUntil: "networkidle",
        timeout: 60000,
      });
      await page.waitForTimeout(600);
      const filters = page.getByRole("tablist", { name: /filtre galerie/i });
      await filters.waitFor({ state: "visible", timeout: 15000 });
      // Culinary gallery = Preparate (food plates), not the page hero.
      const preparate = page.getByRole("tab", { name: /^Preparate$/i });
      if (await preparate.count()) {
        await preparate.click();
        await page.waitForTimeout(700);
      }
      await page.evaluate(() => {
        const el = document.querySelector('[aria-label="Filtre galerie"]');
        if (!(el instanceof HTMLElement)) return;
        const top = el.getBoundingClientRect().top + window.scrollY - 64;
        window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
      });
      await page.evaluate(() => {
        document.querySelectorAll("img").forEach((img) => {
          if (img.loading === "lazy") img.loading = "eager";
        });
      });
      await page.waitForTimeout(800);
    },
  },
  {
    slug: "veltra",
    file: "highlight-rooms.png",
    url: "http://localhost:3002/camere/mountain-view-suite",
  },
  {
    slug: "veltra",
    file: "highlight-booking.png",
    url: "http://localhost:3002/rezervari",
  },
  {
    slug: "veltra",
    file: "highlight-admin.png",
    url: "http://localhost:3002/admin/rezervari",
    prepare: async (page) => {
      await page.goto("http://localhost:3002/admin/login", {
        waitUntil: "networkidle",
      });
      await page.fill(
        'input[type="email"], input[name="email"]',
        "admin@veltra.demo",
      );
      await page.fill(
        'input[type="password"], input[name="password"]',
        "VeltraDemo2026!",
      );
      await Promise.all([
        page.waitForURL(/\/admin(?!\/login)/, { timeout: 15000 }),
        page.click('button[type="submit"]'),
      ]);
      await page.goto("http://localhost:3002/admin/rezervari", {
        waitUntil: "networkidle",
      });
      await page.waitForTimeout(400);
    },
  },
  {
    slug: "veltra",
    file: "highlight-spa.png",
    url: "http://localhost:3002/spa",
  },
  {
    slug: "vanta-ink",
    file: "highlight-portfolio.png",
    url: "http://localhost:3003/portofoliu",
  },
  {
    slug: "vanta-ink",
    file: "highlight-artist.png",
    url: "http://localhost:3003/artisti/alex-muresan",
  },
  {
    slug: "vanta-ink",
    file: "highlight-booking.png",
    url: "http://localhost:3003/programare",
  },
  {
    slug: "aurelia-estates",
    file: "highlight-catalog.png",
    url: "http://localhost:3004/proprietati",
  },
  {
    slug: "aurelia-estates",
    file: "highlight-filters.png",
    url: "http://localhost:3004/proprietati?locatie=Herastrau&camere=3&view=grid",
  },
  {
    slug: "aurelia-estates",
    file: "highlight-map.png",
    url: "http://localhost:3004/proprietati?view=map",
  },
  {
    slug: "elan-skin",
    file: "highlight-shop.png",
    url: "http://localhost:3005/magazin",
  },
  {
    slug: "elan-skin",
    file: "highlight-cart.png",
    url: "http://localhost:3005/cos",
    prepare: async (page) => {
      await page.goto("http://localhost:3005/produs/glow-drops", {
        waitUntil: "networkidle",
      });
      const add = page
        .getByRole("button", { name: /adaug|coș|cos|wishlist|favorite/i })
        .first();
      if (await add.count()) {
        await add.click().catch(() => null);
        await page.waitForTimeout(400);
      }
      await page.goto("http://localhost:3005/cos", { waitUntil: "networkidle" });
    },
  },
  {
    slug: "elan-skin",
    file: "highlight-checkout.png",
    url: "http://localhost:3005/rutina-mea",
  },
];

const ALIASES = {
  "highlight-artist.png": ["showcase-artist.png", "showcase-artists.png"],
};

async function installBadgeKiller(page) {
  await page.addInitScript(() => {
    const wipe = () => {
      document.querySelectorAll("nextjs-portal").forEach((el) => el.remove());
      if (!document.getElementById("__hide-next-badge")) {
        const style = document.createElement("style");
        style.id = "__hide-next-badge";
        style.textContent =
          "nextjs-portal,[data-next-badge-root],[data-nextjs-toast]{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important}";
        document.documentElement.appendChild(style);
      }
    };
    wipe();
    new MutationObserver(wipe).observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
  });
}

async function dismissNoise(page) {
  for (let i = 0; i < 4; i++) {
    await page.evaluate(() => {
      document.querySelectorAll("nextjs-portal,[data-next-badge-root],[data-nextjs-toast]").forEach((el) => {
        el.remove();
      });
      const selectors = [
        "[data-cookie]",
        '[class*="cookie"]',
        '[id*="cookie"]',
        '[aria-label*="cookie" i]',
      ];
      for (const sel of selectors) {
        document.querySelectorAll(sel).forEach((el) => {
          if (el instanceof HTMLElement) el.style.display = "none";
        });
      }
    }).catch(() => null);
    await page.waitForTimeout(80);
  }
}

async function capture(page, shot) {
  const dir = path.join(ROOT, shot.slug);
  await mkdir(dir, { recursive: true });
  const out = path.join(dir, shot.file);

  if (shot.prepare) {
    await shot.prepare(page);
  } else {
    await page.goto(shot.url, { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(700);
    await page.evaluate(() => window.scrollTo(0, 0));
  }

  await dismissNoise(page);
  await page.waitForTimeout(150);
  await page.screenshot({ path: out, type: "png" });
  console.log("ok", shot.slug, shot.file, "←", page.url());
}

async function syncShowcase(shot) {
  const showcaseName = shot.file.replace(/^highlight-/, "showcase-");
  const targets = new Set([
    ...(showcaseName !== shot.file ? [showcaseName] : []),
    ...(ALIASES[shot.file] ?? []),
  ]);
  for (const name of targets) {
    await copyFile(
      path.join(ROOT, shot.slug, shot.file),
      path.join(ROOT, shot.slug, name),
    ).catch(() => null);
  }
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: VIEWPORT,
  deviceScaleFactor: 1,
});
const page = await context.newPage();
await installBadgeKiller(page);

for (const shot of shots) {
  try {
    await capture(page, shot);
    await syncShowcase(shot);
  } catch (error) {
    console.error("FAIL", shot.slug, shot.file, error.message);
  }
}

await browser.close();
