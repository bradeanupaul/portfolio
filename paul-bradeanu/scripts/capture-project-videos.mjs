#!/usr/bin/env node
/**
 * Record homepage videos (load + chunked section scroll) for each demo.
 *
 * Usage:
 *   node scripts/capture-project-videos.mjs
 *   node scripts/capture-project-videos.mjs --only=veltra --device=desktop
 *
 * - 60fps capture (Chromium)
 * - Wait for branded intro / hero ready
 * - Chunked scroll (short real movement + pause), no full-page continuous glide
 * - Desktop + mobile variants for mockups
 */
import { chromium } from "playwright";
import {
  mkdirSync,
  copyFileSync,
  writeFileSync,
  existsSync,
  readdirSync,
  unlinkSync,
  statSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const exportDir = join(root, "screenshots-for-mockups", "videos");
const desktopExport = join(
  process.env.HOME || "",
  "Desktop",
  "portfolio-site-videos",
);

const args = process.argv.slice(2);
const onlySlug = args.find((a) => a.startsWith("--only="))?.slice(7) || null;
const onlyDevice =
  args.find((a) => a.startsWith("--device="))?.slice(9) || null;
const portOverride = args.find((a) => a.startsWith("--port="))?.slice(7);
const forceHeadless = args.includes("--headless");

const targets = [
  { slug: "bella-notte", port: 3001 },
  { slug: "veltra", port: 3002 },
  { slug: "vanta-ink", port: 3003 },
  { slug: "aurelia-estates", port: 3004 },
  { slug: "elan-skin", port: 3005 },
]
  .filter((t) => !onlySlug || t.slug === onlySlug)
  .map((t) => (portOverride ? { ...t, port: Number(portOverride) } : t));

const devices = [
  {
    name: "desktop",
    width: 1480,
    height: 900,
    scale: 1,
    outW: 1480,
    outH: 900,
    isMobile: false,
  },
  {
    name: "mobile",
    width: 450,
    height: 970,
    scale: 1,
    outW: 900,
    outH: 1940,
    isMobile: true,
  },
].filter((d) => !onlyDevice || d.name === onlyDevice);

const VIDEO_FPS = 60;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/** Wait until branded intro finishes and hero text is visible. */
async function waitForIntroReady(page, { maxMs = 4500 } = {}) {
  const start = Date.now();
  while (Date.now() - start < maxMs) {
    const state = await page.evaluate(() => {
      const blockers = [...document.querySelectorAll("body *")].filter((el) => {
        if (!(el instanceof HTMLElement)) return false;
        const s = getComputedStyle(el);
        if (s.position !== "fixed" && s.position !== "absolute") return false;
        if (s.visibility === "hidden" || s.display === "none") return false;
        if (parseFloat(s.opacity || "1") < 0.05) return false;
        const z = parseInt(s.zIndex || "0", 10);
        if (z < 80) return false;
        const r = el.getBoundingClientRect();
        if (r.width < innerWidth * 0.9 || r.height < innerHeight * 0.9) return false;
        if (el.querySelector("main, header, nav")) return false;
        return true;
      });
      const h1 = document.querySelector("h1");
      let heroOk = false;
      if (h1) {
        let n = h1;
        heroOk = true;
        while (n && n !== document.body) {
          const s = getComputedStyle(n);
          if (parseFloat(s.opacity || "1") < 0.15) {
            heroOk = false;
            break;
          }
          n = n.parentElement;
        }
      }
      return { blockers: blockers.length, heroOk };
    });
    if (state.blockers === 0 && state.heroOk) return;
    await sleep(120);
  }
}

/** Wait until hero actually renders visible content (not just DOM presence). */
async function waitForHeroVisible(page, { maxMs = 7000 } = {}) {
  const start = Date.now();
  while (Date.now() - start < maxMs) {
    const ok = await page.evaluate(() => {
      const hero = document.querySelector("section[aria-labelledby='hero-heading']");
      if (!hero) return false;

      const isVisibleChain = (el) => {
        let n = el;
        while (n && n !== document.body) {
          const cs = getComputedStyle(n);
          if (cs.display === "none" || cs.visibility === "hidden") return false;
          if (parseFloat(cs.opacity || "1") < 0.75) return false;
          n = n.parentElement;
        }
        return true;
      };

      const h1 = hero.querySelector("h1");
      const p = hero.querySelector("p");
      const cta = hero.querySelector("a,button");
      if (!h1 || !p || !cta) return false;

      const h1r = h1.getBoundingClientRect();
      const pr = p.getBoundingClientRect();
      const ctar = cta.getBoundingClientRect();
      if (h1r.width < 120 || h1r.height < 30) return false;
      if (pr.width < 120 || pr.height < 20) return false;
      if (ctar.width < 80 || ctar.height < 24) return false;
      if (h1r.top > innerHeight * 0.92 || pr.top > innerHeight * 0.95) return false;

      return isVisibleChain(h1) && isVisibleChain(p) && isVisibleChain(cta);
    });
    if (ok) return true;
    await sleep(120);
  }
  return false;
}

async function prepareForCapture(page) {
  // Keep capture non-intrusive: no override on component animations.
  await page.evaluate(async () => {
    document.querySelectorAll("img[loading='lazy']").forEach((img) => {
      img.loading = "eager";
      const src = img.currentSrc || img.src;
      if (src) img.src = src;
    });

    await Promise.all(
      [...document.images].map(
        (img) =>
          img.complete ||
          new Promise((resolve) => {
            img.addEventListener("load", resolve, { once: true });
            img.addEventListener("error", resolve, { once: true });
            window.setTimeout(resolve, 2500);
          }),
      ),
    );

    try {
      (window.ScrollTrigger || globalThis.ScrollTrigger)?.refresh?.();
    } catch {
      /* ignore */
    }
  });
}

async function getScrollMax(page) {
  return page.evaluate(() =>
    Math.max(
      0,
      Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight,
      ) - window.innerHeight,
    ),
  );
}

async function setScrollY(page, y) {
  await page.evaluate((target) => {
    const targetY = Math.max(0, Math.round(target));
    const lenis = window.__lenis || window.lenis || null;
    try {
      // Prefer native scroll first (matches real user navigation in capture).
      document.documentElement.scrollTop = targetY;
      document.body.scrollTop = targetY;
      window.scrollTo(0, targetY);

      const now = Math.round(window.scrollY || document.documentElement.scrollTop || 0);
      // Some sites install virtual scroll managers; fallback if native didn't move.
      if (Math.abs(now - targetY) > 2 && lenis?.scrollTo) {
        lenis.scrollTo(targetY, { immediate: true, force: true });
      }
    } catch {
      document.documentElement.scrollTop = targetY;
      document.body.scrollTop = targetY;
      window.scrollTo(0, targetY);
    }
    // Ensure observers / GSAP see the scroll
    try {
      window.dispatchEvent(new Event("scroll"));
      (window.ScrollTrigger || globalThis.ScrollTrigger)?.update?.();
    } catch {
      /* ignore */
    }
  }, y);
}

/**
 * Non-intrusive nudge for observer-based reveals.
 * No forced styles / no custom animation playback.
 */
async function softTriggerReveals(page, opts = {}) {
  await page.evaluate(() => {
    try {
      window.dispatchEvent(new Event("scroll"));
      window.dispatchEvent(new Event("resize"));
      (window.ScrollTrigger || globalThis.ScrollTrigger)?.update?.();
      (window.ScrollTrigger || globalThis.ScrollTrigger)?.refresh?.();
    } catch {
      /* ignore */
    }
  });
}

/** Wait for Aurelia leaflet tiles once the map section is near view. */
async function maybeWaitForMap(page) {
  const near = await page.evaluate(() => {
    const loading = [...document.querySelectorAll("body *")].some(
      (el) => /Se deschide harta/i.test(el.textContent || "") && el.getBoundingClientRect().top < innerHeight * 1.4,
    );
    const box = document.querySelector(".leaflet-container");
    if (!box && !loading) return false;
    const el = box || document.body;
    const r = (box || [...document.querySelectorAll("p,div")].find((n) => /Se deschide harta/i.test(n.textContent || "")))?.getBoundingClientRect?.();
    if (!r) return loading;
    return r.top < innerHeight * 1.35 && r.bottom > -100;
  });
  if (!near) return;

  const deadline = Date.now() + 6000;
  while (Date.now() < deadline) {
    const ok = await page.evaluate(() => {
      const box = document.querySelector(".leaflet-container");
      if (!box) return false;
      const tiles = [...document.querySelectorAll(".leaflet-tile")];
      if (tiles.length === 0) return false;
      const loaded = tiles.filter((t) => {
        if (t instanceof HTMLImageElement) return t.complete && t.naturalWidth > 0;
        const img = t.querySelector?.("img");
        return img ? img.complete && img.naturalWidth > 0 : t.complete !== false;
      }).length;
      return loaded >= Math.min(4, tiles.length);
    });
    if (ok) return;
    await sleep(200);
  }
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Animate scroll from → to with easing. */
async function smoothScrollTo(page, fromY, toY, durationMs = 1100) {
  const start = Date.now();
  const dist = toY - fromY;
  if (Math.abs(dist) < 2) {
    await setScrollY(page, toY);
    return;
  }
  while (true) {
    const t = Math.min(1, (Date.now() - start) / durationMs);
    const y = fromY + dist * easeInOutCubic(t);
    await setScrollY(page, Math.round(y));
    if (t >= 1) break;
    await sleep(16);
  }
  await setScrollY(page, Math.round(toY));
}

/** Real user-like wheel scrolling to trigger in-view observers naturally. */
async function wheelScrollTo(page, targetY, {
  stepPx = 78,
  tickMs = 16,
  settleMs = 140,
  maxMs = 7000,
} = {}) {
  const start = Date.now();
  while (Date.now() - start < maxMs) {
    const current = await page.evaluate(
      () => window.scrollY || document.documentElement.scrollTop || 0,
    );
    const delta = targetY - current;
    if (Math.abs(delta) <= 2) break;

    const dir = delta > 0 ? 1 : -1;
    const amt = Math.min(Math.abs(delta), stepPx) * dir;
    await page.mouse.wheel(0, amt);
    await sleep(tickMs);
  }
  await setScrollY(page, targetY);
  await sleep(settleMs);
}

/**
 * Build stops from real section positions, so each pause lands on actual content
 * (not in-between dark gaps).
 */
async function getSectionStops(page) {
  return page.evaluate(() => {
    const vh = window.innerHeight || 900;
    const maxY = Math.max(
      0,
      Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - vh,
    );
    const main = document.querySelector("main");
    if (!main) return [0, maxY];

    const raw = [];
    const pushY = (y) => {
      const clamped = Math.max(0, Math.min(maxY, Math.round(y)));
      raw.push(clamped);
    };

    // Prefer top-level sections first, but aim each stop at real content inside section.
    const topSections = [...main.querySelectorAll(":scope > section")];
    if (topSections.length > 0) {
      for (const sec of topSections) {
        const focus =
          sec.querySelector("h1,h2,h3,[data-animate],article,li,img,video,p,blockquote") || sec;
        const r = focus.getBoundingClientRect();
        const y = window.scrollY + r.top - vh * 0.22;
        pushY(y);
      }
    } else {
      // Fallback to semantic anchors/headings.
      const anchors = [
        ...main.querySelectorAll("section[id], h2[id], h2, h3, [data-section], [aria-labelledby]"),
      ];
      for (const el of anchors) {
        const r = el.getBoundingClientRect();
        if (r.height < 18) continue;
        const y = window.scrollY + r.top - vh * 0.2;
        pushY(y);
      }
    }

    raw.push(0, maxY);
    raw.sort((a, b) => a - b);

    // Deduplicate nearby stops.
    const minGap = Math.max(180, Math.round(vh * 0.34));
    const stops = [];
    for (const y of raw) {
      if (stops.length === 0 || y - stops[stops.length - 1] >= minGap) {
        stops.push(y);
      }
    }

    // Keep a practical count so each segment has time to breathe.
    if (stops.length > 9) {
      const stride = Math.ceil(stops.length / 9);
      const sampled = stops.filter((_, i) => i % stride === 0);
      if (sampled[0] !== 0) sampled.unshift(0);
      if (sampled[sampled.length - 1] !== maxY) sampled.push(maxY);
      return sampled;
    }

    return stops;
  });
}

/**
 * Scroll pe bucăți: mișcare scurtă de scroll la următorul stop → pauză.
 * Nu e continuous pe toată pagina, dar nici salt instant.
 */
async function chunkedScrollTour(page, {
  pauseTopMs = 3800,
  pauseChunkMs = 1500,
  stepViewport = 0.88,
} = {}) {
  await sleep(200);
  // A dev reload can briefly destroy execution context; retry pre-capture checks once.
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await waitForIntroReady(page, { maxMs: Math.max(2600, pauseTopMs) });
      await prepareForCapture(page);
      // Give hydration/Framer time, then require hero to be visibly painted.
      await sleep(900);
      await waitForHeroVisible(page, { maxMs: 7000 });
      break;
    } catch (error) {
      const msg = String(error?.message || "");
      if (attempt === 1 || !msg.includes("Execution context was destroyed")) throw error;
      await page.waitForLoadState("domcontentloaded").catch(() => {});
      await page.waitForLoadState("networkidle").catch(() => {});
      await sleep(500);
    }
  }
  await sleep(Math.max(1900, pauseTopMs - 900));
  await softTriggerReveals(page);

  let maxY = await getScrollMax(page);
  const stops = await getSectionStops(page);

  try {
    // Skip stop[0] (=top), we're already there.
    for (const target of stops.slice(1)) {
      maxY = Math.max(maxY, await getScrollMax(page));
      const y = Math.min(target, maxY);
      // Scroll scurt "natural" pe fiecare bucată (nu teleport, nu continuous global).
      const fromY = await page.evaluate(
        () => window.scrollY || document.documentElement.scrollTop || 0,
      );
      const dist = Math.abs(y - fromY);
      const stepPx = dist > 900 ? 96 : dist > 500 ? 84 : 70;
      await wheelScrollTo(page, y, {
        stepPx,
        tickMs: 16,
        settleMs: 180,
        maxMs: 9000,
      });
      await softTriggerReveals(page);
      // Small user-like micro-scroll to cross in-view thresholds inside the section.
      await page.mouse.wheel(0, 130);
      await sleep(120);
      await page.mouse.wheel(0, -70);
      await sleep(120);
      await maybeWaitForMap(page);
      await sleep(pauseChunkMs);
    }
    await sleep(800);
  } catch {
    /* navigation mid-scroll — keep recorded frames */
  }
  await sleep(500);
}

function runFfmpeg(ffmpegArgs) {
  const r = spawnSync("ffmpeg", ffmpegArgs, { encoding: "utf8" });
  if (r.status !== 0 && r.stderr) {
    console.warn(String(r.stderr).slice(-400));
  }
  return r.status === 0;
}

function finalizeVideo(rawWebm, label, outW, outH) {
  const webmOut = join(exportDir, `${label}.webm`);
  const mp4Out = join(exportDir, `${label}.mp4`);
  copyFileSync(rawWebm, webmOut);

  const scaled = join(exportDir, `${label}__scaled.mp4`);
  const ok = runFfmpeg([
    "-y",
    "-i",
    webmOut,
    "-vf",
    `fps=${VIDEO_FPS},scale=${outW}:${outH}:force_original_aspect_ratio=decrease,pad=${outW}:${outH}:(ow-iw)/2:(oh-ih)/2:black,setsar=1`,
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-crf",
    "18",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-an",
    scaled,
  ]);

  if (ok && existsSync(scaled)) {
    copyFileSync(scaled, mp4Out);
    unlinkSync(scaled);
    return mp4Out;
  }

  runFfmpeg([
    "-y",
    "-i",
    webmOut,
    "-r",
    String(VIDEO_FPS),
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-an",
    mp4Out,
  ]);
  return existsSync(mp4Out) ? mp4Out : webmOut;
}

async function blockDevHmr(page) {
  await page.route("**/_next/webpack-hmr**", (route) => route.abort());
  await page.route("**/_next/hmr**", (route) => route.abort());
  if (typeof page.routeWebSocket === "function") {
    await page.routeWebSocket("**/*", (ws) => {
      const url = ws.url();
      if (url.includes("hmr") || url.includes("webpack-hmr")) {
        ws.close();
        return;
      }
      ws.connectToServer();
    });
  }
}

async function capture() {
  if (!targets.length || !devices.length) {
    console.error("Niciun target/device — verifică --only / --device.");
    process.exit(1);
  }

  mkdirSync(exportDir, { recursive: true });
  if (desktopExport) mkdirSync(desktopExport, { recursive: true });

  for (const f of readdirSync(exportDir)) {
    if (f.startsWith("page@")) unlinkSync(join(exportDir, f));
  }

  const browser = await chromium.launch({
    headless: forceHeadless,
    args: [
      "--disable-background-timer-throttling",
      "--disable-backgrounding-occluded-windows",
      "--disable-renderer-backgrounding",
    ],
  });
  const manifest = [];

  for (const target of targets) {
    const url = `http://localhost:${target.port}/`;

    for (const device of devices) {
      const context = await browser.newContext({
        viewport: { width: device.width, height: device.height },
        deviceScaleFactor: device.scale,
        colorScheme: "light",
        reducedMotion: "no-preference",
        isMobile: device.isMobile,
        hasTouch: device.isMobile,
        recordVideo: {
          dir: exportDir,
          size: { width: device.width, height: device.height },
          fps: VIDEO_FPS,
        },
      });

      const page = await context.newPage();
      await blockDevHmr(page);

      await page.addInitScript((slug) => {
        try {
          // Skip full-screen loaders where needed, while keeping per-site behavior natural.
          if (slug !== "bella-notte") {
            sessionStorage.setItem("bn-loader-shown", "1");
          }
          sessionStorage.setItem("veltra-loader-seen", "1");
          sessionStorage.setItem("elan-loader-seen", "1");
          sessionStorage.setItem("vanta-intro-seen", "1");
          localStorage.setItem("elan-cookie", "da");
        } catch {
          /* ignore */
        }
      }, target.slug);

      const label = `${target.slug}__${device.name}`;
      try {
        console.log(`REC ${label} …`);
        await page.goto(url, { waitUntil: "domcontentloaded", timeout: 90000 });
        await page.waitForLoadState("networkidle").catch(() => {});

        const pauseTopMs =
          target.slug === "vanta-ink"
            ? 2600
            : target.slug === "veltra" || target.slug === "aurelia-estates"
              ? 2200
              : 1800;
        await chunkedScrollTour(page, {
          pauseTopMs: Math.max(pauseTopMs + 1200, 3800),
          pauseChunkMs: device.isMobile ? 1600 : 1900,
          stepViewport: device.isMobile ? 0.85 : 0.9,
        });

        const video = page.video();
        await context.close();
        if (!video) {
          console.error(`FAIL ${label}: no video`);
          continue;
        }

        const rawPath = await video.path();
        const out = finalizeVideo(rawPath, label, device.outW, device.outH);
        const base = out.endsWith(".mp4") ? `${label}.mp4` : `${label}.webm`;

        if (desktopExport) {
          try {
            copyFileSync(out, join(desktopExport, base));
            const webm = join(exportDir, `${label}.webm`);
            if (existsSync(webm)) {
              copyFileSync(webm, join(desktopExport, `${label}.webm`));
            }
          } catch (err) {
            console.warn(`sync Desktop failed: ${err.message}`);
          }
        }

        const sizeMb = (statSync(out).size / (1024 * 1024)).toFixed(1);
        let fpsInfo = "";
        try {
          const probe = spawnSync(
            "ffprobe",
            [
              "-v",
              "error",
              "-select_streams",
              "v:0",
              "-show_entries",
              "stream=r_frame_rate,avg_frame_rate",
              "-of",
              "csv=p=0",
              out,
            ],
            { encoding: "utf8" },
          );
          fpsInfo = ` fps=${String(probe.stdout || "").trim()}`;
        } catch {
          /* ignore */
        }

        manifest.push({
          file: base,
          project: target.slug,
          device: device.name,
        });
        console.log(
          `OK ${label} → ${base} (${device.outW}x${device.outH}, ${sizeMb}MB${fpsInfo})`,
        );
      } catch (error) {
        console.error(`FAIL ${label}:`, error.message);
        await context.close().catch(() => {});
      }
    }
  }

  for (const f of readdirSync(exportDir)) {
    if (f.startsWith("page@") || f.includes("__scaled")) {
      try {
        unlinkSync(join(exportDir, f));
      } catch {
        /* ignore */
      }
    }
  }

  if (!onlySlug) {
    writeFileSync(
      join(exportDir, "README.txt"),
      [
        "Video-uri homepage: load + scroll pe bucăți (salt + pauză) @ 60fps.",
        "Desktop: 1480×900  |  Mobil: 900×1940.",
        "Pentru mockups laptop + telefon — bagă-le tu în device frames.",
        "Copiate și pe Desktop/portfolio-site-videos/",
        "",
        ...manifest.map((m) => `- ${m.file}`),
        "",
      ].join("\n"),
    );
  }

  await browser.close();
  console.log(`\nGata. Video-urile sunt în:\n  ${exportDir}\n  ${desktopExport}\n`);
}

capture().catch((error) => {
  console.error(error);
  process.exit(1);
});
