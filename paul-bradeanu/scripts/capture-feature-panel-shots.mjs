#!/usr/bin/env node
/**
 * Capture desktop + mobile shots for each feature panel — framed on the
 * actual feature content (grids, forms, products), not empty heroes.
 */
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outRoot = join(homedir(), "Desktop", "portfolio-feature-shots");
const only = process.env.ONLY || null;

const SHOTS_ALL = [
  {
    site: "bella-notte",
    port: 3001,
    panel: "01-premium-restaurant-experience",
    route: "/galerie",
    note: "Gallery grid with photos",
    prepare: "bella-galerie",
  },
  {
    site: "bella-notte",
    port: 3001,
    panel: "02-smart-table-reservations",
    route: "/rezervari",
    note: "Reservation form with time slots",
    prepare: "bella-rezervari",
  },
  {
    site: "bella-notte",
    port: 3001,
    panel: "03-interactive-digital-menu",
    route: "/meniu",
    note: "Menu categories + dish cards",
    prepare: "bella-meniu",
  },
  {
    site: "veltra",
    port: 3002,
    panel: "01-premium-mountain-stay",
    route: "/facilitati",
    note: "Facilities with lodge pool imagery",
    prepare: "top",
  },
  {
    site: "veltra",
    port: 3002,
    panel: "02-stay-booking-wizard",
    route: "/rezervari",
    note: "Booking wizard step 2 — available rooms",
    prepare: "veltra-booking",
  },
  {
    site: "veltra",
    port: 3002,
    panel: "03-interactive-room-discovery",
    route: "/camere/mountain-view-suite",
    note: "Suite detail with hero photo",
    prepare: "top",
  },
  {
    site: "vanta-ink",
    port: 3003,
    panel: "01-premium-studio-experience",
    route: "/artisti/mara-ionescu",
    note: "Artist portfolio work grid",
    prepare: "vanta-artist",
  },
  {
    site: "vanta-ink",
    port: 3003,
    panel: "02-consultation-booking",
    route: "/programare",
    note: "Consultation stepper + style chips",
    prepare: "vanta-programare",
  },
  {
    site: "vanta-ink",
    port: 3003,
    panel: "03-filterable-portfolio",
    route: "/portofoliu",
    note: "Filters + tattoo grid",
    prepare: "vanta-portofoliu",
  },
  {
    site: "aurelia-estates",
    port: 3004,
    panel: "01-premium-property-experience",
    route: "/proprietati/vila-sculpturala-herastrau",
    note: "Villa gallery + price",
    prepare: "aurelia-listing",
  },
  {
    site: "aurelia-estates",
    port: 3004,
    panel: "02-viewing-inquiry-flow",
    route: "/programeaza-vizionare",
    note: "Viewing wizard with property selected",
    prepare: "aurelia-viewing",
  },
  {
    site: "aurelia-estates",
    port: 3004,
    panel: "03-interactive-property-catalog",
    route: "/proprietati",
    note: "Filters + property cards",
    prepare: "aurelia-catalog",
  },
  {
    site: "elan-skin",
    port: 3005,
    panel: "01-premium-skincare-experience",
    route: "/produs/glow-drops",
    note: "PDP product + purchase",
    prepare: "elan-pdp",
  },
  {
    site: "elan-skin",
    port: 3005,
    panel: "02-cart-checkout",
    route: "/checkout",
    note: "Checkout with cart lines",
    prepare: "elan-checkout",
  },
  {
    site: "elan-skin",
    port: 3005,
    panel: "03-interactive-skincare-shop",
    route: "/magazin",
    note: "Shop grid with products",
    prepare: "elan-shop",
  },
];

const SHOTS = only ? SHOTS_ALL.filter((s) => s.site === only) : SHOTS_ALL;

const DEVICES = [
  { name: "desktop", width: 1440, height: 900, scale: 1 },
  { name: "mobile", width: 390, height: 844, scale: 2 },
];

async function hideChrome(page) {
  await page.evaluate(() => {
    try {
      sessionStorage.setItem("bn-loader-shown", "1");
      sessionStorage.setItem("veltra-loader-seen", "1");
      sessionStorage.setItem("elan-loader-seen", "1");
      localStorage.setItem("elan-cookie", "da");
    } catch {}
    for (const el of [...document.querySelectorAll("body *")]) {
      const s = getComputedStyle(el);
      if (s.position !== "fixed" && s.position !== "absolute") continue;
      const z = parseInt(s.zIndex || "0", 10);
      if (z < 40) continue;
      const r = el.getBoundingClientRect();
      if (r.width >= innerWidth * 0.75 && r.height >= innerHeight * 0.6) {
        el.style.setProperty("display", "none", "important");
      }
    }
    for (const el of document.querySelectorAll(
      "nextjs-portal, [data-nextjs-toast], [data-next-mark], #__next-build-watcher, [class*='cookie'], [id*='cookie']",
    )) {
      el.style.setProperty("display", "none", "important");
    }
  });
}

async function killMotion(page) {
  await page.evaluate(() => {
    for (const el of document.querySelectorAll("main *, section *, article *, header *")) {
      el.style.setProperty("opacity", "1", "important");
      el.style.setProperty("transform", "none", "important");
      el.style.setProperty("filter", "none", "important");
      el.style.setProperty("visibility", "visible", "important");
      el.style.setProperty("clip-path", "none", "important");
      el.style.setProperty("animation", "none", "important");
      el.style.setProperty("transition", "none", "important");
    }
  });
}

async function waitImages(page) {
  await page.evaluate(async () => {
    document.querySelectorAll("img[loading=lazy]").forEach((img) => {
      img.loading = "eager";
    });
    await Promise.all(
      [...document.images].map(
        (img) =>
          img.complete ||
          new Promise((r) => {
            img.onload = r;
            img.onerror = r;
            setTimeout(r, 4000);
          }),
      ),
    );
  });
}

async function scrollTo(page, y) {
  await page.evaluate((yy) => window.scrollTo(0, yy), y);
  await page.waitForTimeout(350);
}

async function prepare(page, shot, device) {
  await page.waitForLoadState("domcontentloaded").catch(() => {});
  await page.waitForTimeout(400);
  await hideChrome(page);

  const isMobile = device.name === "mobile";
  const p = shot.prepare;

  if (p === "bella-galerie") {
    await scrollTo(page, isMobile ? 520 : 720);
  } else if (p === "bella-meniu") {
    await scrollTo(page, isMobile ? 780 : 980);
  } else if (p === "bella-rezervari") {
    const date = page.locator("#date, input[type=date]").first();
    if (await date.count()) {
      await date.fill("2026-11-28").catch(() => {});
      await page.waitForTimeout(900);
    }
    await scrollTo(page, isMobile ? 80 : 40);
  } else if (p === "veltra-booking") {
    await page.locator('input[type=date]').nth(0).fill("2026-11-25").catch(() => {});
    await page.locator('input[type=date]').nth(1).fill("2026-11-28").catch(() => {});
    await page.waitForTimeout(200);
    await Promise.all([
      page
        .waitForResponse((r) => r.url().includes("/api/availability"), { timeout: 12000 })
        .catch(() => null),
      page.getByRole("button", { name: /Vezi camerele/i }).click().catch(() => {}),
    ]);
    await page.waitForTimeout(800);
    await scrollTo(page, isMobile ? 120 : 80);
  } else if (p === "vanta-artist") {
    // Jump to tattoo portfolio on artist page
    await scrollTo(page, isMobile ? 1800 : 2100);
  } else if (p === "vanta-programare") {
    await scrollTo(page, isMobile ? 220 : 280);
  } else if (p === "vanta-portofoliu") {
    await scrollTo(page, isMobile ? 380 : 420);
  } else if (p === "aurelia-listing") {
    await scrollTo(page, isMobile ? 60 : 40);
  } else if (p === "aurelia-catalog") {
    await scrollTo(page, isMobile ? 220 : 200);
  } else if (p === "aurelia-viewing") {
    const select = page.locator("select").first();
    if (await select.count()) {
      const opts = await select.locator("option").all();
      if (opts.length > 1) {
        const val = await opts[1].getAttribute("value");
        if (val) await select.selectOption(val).catch(() => {});
      }
    } else {
      // Custom combobox
      const trigger = page.locator("button, [role=combobox]").filter({ hasText: /Alege/i }).first();
      if (await trigger.count()) {
        await trigger.click().catch(() => {});
        await page.waitForTimeout(300);
        await page.locator("[role=option], li").first().click().catch(() => {});
      }
    }
    await page.waitForTimeout(400);
    await scrollTo(page, isMobile ? 100 : 60);
  } else if (p === "elan-pdp") {
    await scrollTo(page, isMobile ? 40 : 0);
  } else if (p === "elan-shop") {
    await scrollTo(page, isMobile ? 420 : 460);
  } else if (p === "elan-checkout") {
    // Seed zustand persist + hard reload so StoreHydrator picks it up
    await page.evaluate(() => {
      localStorage.setItem("elan-cookie", "da");
      localStorage.setItem(
        "elan-cart",
        JSON.stringify({ state: { items: [{ slug: "glow-drops", quantity: 1 }] }, version: 0 }),
      );
      localStorage.setItem(
        "elan-wishlist",
        JSON.stringify({ state: { slugs: [] }, version: 0 }),
      );
      localStorage.setItem(
        "elan-profile",
        JSON.stringify({ state: { fullName: "", email: "", feel: "" }, version: 0 }),
      );
    });
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(800);
    await hideChrome(page);
    // Wait up to 8s for checkout UI
    for (let i = 0; i < 16; i++) {
      const ready = await page.evaluate(
        () =>
          document.body.innerText.includes("Comandă") ||
          document.body.innerText.includes("Glow Drops") ||
          document.body.innerText.includes("Nu ai ce comanda"),
      );
      if (ready) break;
      await page.waitForTimeout(500);
    }
    // If still stuck on hydrating, fall back to /cos after seed
    const stuck = await page.evaluate(() =>
      document.body.innerText.includes("Se pregătește comanda"),
    );
    if (stuck) {
      await page.goto(`http://localhost:${shot.port}/cos`, {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      });
      await page.waitForTimeout(1500);
      await hideChrome(page);
      for (let i = 0; i < 12; i++) {
        const ready = await page.evaluate(
          () =>
            document.body.innerText.includes("Glow") ||
            document.body.innerText.includes("coș") ||
            document.body.innerText.includes("Coș"),
        );
        if (ready && !(await page.evaluate(() => document.body.innerText.includes("Se deschide"))))
          break;
        await page.waitForTimeout(500);
      }
    }
    await scrollTo(page, 0);
  }

  await killMotion(page);
  await waitImages(page);
  await page.waitForTimeout(300);
}

async function assertUseful(page, shot) {
  const text = await page.evaluate(() => document.body.innerText);
  const imgs = await page.evaluate(
    () =>
      [...document.images].filter((i) => {
        const r = i.getBoundingClientRect();
        return i.naturalWidth > 80 && r.bottom > 40 && r.top < innerHeight - 40;
      }).length,
  );
  const bad =
    /Se pregătește comanda|Se deschide coșul|Se încarcă formularul/i.test(text) ||
    (shot.prepare === "elan-checkout" && !/Glow|Comandă|coș|Coș|189/i.test(text));
  return { bad, imgs, snippet: text.replace(/\s+/g, " ").slice(0, 120) };
}

async function main() {
  mkdirSync(outRoot, { recursive: true });
  const browser = await chromium.launch({
    headless: true,
    args: ["--disable-background-timer-throttling"],
  });

  const qa = [];
  let ok = 0;

  for (const shot of SHOTS) {
    const dir = join(outRoot, shot.site, shot.panel);
    mkdirSync(dir, { recursive: true });

    for (const device of DEVICES) {
      const out = join(dir, `${device.name}.jpg`);
      const context = await browser.newContext({
        viewport: { width: device.width, height: device.height },
        deviceScaleFactor: device.scale,
        isMobile: device.name === "mobile",
        hasTouch: device.name === "mobile",
      });
      await context.addInitScript(() => {
        try {
          localStorage.setItem("elan-cookie", "da");
          sessionStorage.setItem("bn-loader-shown", "1");
          sessionStorage.setItem("veltra-loader-seen", "1");
          sessionStorage.setItem("elan-loader-seen", "1");
          localStorage.setItem(
            "elan-cart",
            JSON.stringify({
              state: { items: [{ slug: "glow-drops", quantity: 1 }] },
              version: 0,
            }),
          );
          localStorage.setItem(
            "elan-wishlist",
            JSON.stringify({ state: { slugs: [] }, version: 0 }),
          );
          localStorage.setItem(
            "elan-profile",
            JSON.stringify({ state: { fullName: "", email: "", feel: "" }, version: 0 }),
          );
        } catch {}
      });
      const page = await context.newPage();
      try {
        console.log(`▶ ${shot.site}/${shot.panel}/${device.name} — ${shot.note}`);
        await page.goto(`http://localhost:${shot.port}${shot.route}`, {
          waitUntil: "domcontentloaded",
          timeout: 90000,
        });
        await prepare(page, shot, device);
        const check = await assertUseful(page, shot);
        await page.screenshot({
          path: out,
          type: "jpeg",
          quality: 92,
          fullPage: false,
        });
        const mark = check.bad ? "⚠ WEAK" : "OK";
        console.log(`  ${mark} imgsInView=${check.imgs} ${out}`);
        qa.push({
          shot: `${shot.site}/${shot.panel}/${device.name}`,
          ok: !check.bad,
          imgs: check.imgs,
          note: shot.note,
        });
        ok++;
      } catch (e) {
        console.error(`  FAIL ${shot.panel}/${device.name}:`, e.message);
        qa.push({
          shot: `${shot.site}/${shot.panel}/${device.name}`,
          ok: false,
          error: e.message,
        });
      } finally {
        await context.close();
      }
    }
  }

  await browser.close();
  writeFileSync(join(outRoot, "QA.json"), JSON.stringify(qa, null, 2));
  const weak = qa.filter((q) => !q.ok);
  console.log(`\nDone — ${ok} shots → ${outRoot}`);
  if (weak.length) {
    console.log(`WEAK (${weak.length}):`);
    for (const w of weak) console.log(" -", w.shot, w.error || "");
  } else {
    console.log("QA: all shots passed content checks");
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
