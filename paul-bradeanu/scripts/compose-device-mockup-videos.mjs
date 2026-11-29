#!/usr/bin/env node
/**
 * Device mockup videos using the SAME assets as the portfolio site
 * (public/devices/laptop-*.png + phone-*.png + screen geometry from DeviceFrames).
 *
 * Usage:
 *   node scripts/compose-device-mockup-videos.mjs
 *   node scripts/compose-device-mockup-videos.mjs --only=veltra
 */
import { chromium } from "playwright";
import {
  mkdirSync,
  writeFileSync,
  existsSync,
  copyFileSync,
  unlinkSync,
  readdirSync,
  statSync,
  readFileSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const devicesDir = join(root, "public", "devices");
const rawDir = join(root, "screenshots-for-mockups", "videos");
const outDir = join(root, "screenshots-for-mockups", "mockup-videos");
const desktopOut = join(
  process.env.HOME || tmpdir(),
  "Desktop",
  "portfolio-mockup-videos",
);

const W = 1920;
const H = 1080;
const CLIP_SEC = 18;
const FPS = 30;
const CANVAS = 1024; // device asset size

/** Same numbers as DeviceFrames.tsx / screen-geometry.json */
const LAPTOP = {
  left: 13.2812,
  top: 24.8047,
  width: 74.3164,
  height: 44.6289,
  overscanX: 0.18,
  overscanY: 0.18,
};
const PHONE = {
  left: 27.3438,
  top: 1.9531,
  width: 44.9219,
  height: 96.0938,
  overscanX: 0.55,
  overscanY: 0.45,
  radiusX: 11.7391,
  radiusY: 5.4878,
};

const args = process.argv.slice(2);
const onlySlug = args.find((a) => a.startsWith("--only="))?.slice(7) || null;

const PROJECTS = [
  {
    slug: "bella-notte",
    name: "Bella Notte",
    tagline: "Restaurant · menu & booking",
    bg: "#0a0908",
    bg2: "#1b1713",
    accent: "#d8af5b",
    ink: "#f6efe4",
    muted: "rgba(246,239,228,0.58)",
    display: "Cormorant Garamond",
    sans: "DM Sans",
    fonts:
      "family=Cormorant+Garamond:wght@600;700&family=DM+Sans:wght@400;500;600",
    points: [
      "Interactive menu with filters, search and dish detail pages",
      "Table booking with slot capacity — no third-party widget",
      "Gallery, events and contact as real product surfaces",
    ],
    seo: "Dish & page URLs, Restaurant JSON-LD, sitemap, Open Graph — signature plates can rank as landing pages.",
    stats: [
      { label: "SEO", value: "100" },
      { label: "A11y", value: "100" },
      { label: "Best pract.", value: "100" },
      { label: "Perf. desk", value: "99" },
    ],
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "Prisma", "Zod"],
  },
  {
    slug: "veltra",
    name: "VELTRA",
    tagline: "Mountain lodge · rooms & stay",
    bg: "#1B2A25",
    bg2: "#243D36",
    accent: "#E7BF92",
    ink: "#F3EBE1",
    muted: "rgba(243,235,225,0.58)",
    display: "Cormorant Garamond",
    sans: "Manrope",
    fonts:
      "family=Cormorant+Garamond:wght@600;700&family=Manrope:wght@400;500;600",
    points: [
      "Room catalog with comparable cards and detail CTAs",
      "Multi-step stay booking wizard on a crawlable route",
      "Spa & experiences with GSAP motion kept usable",
    ],
    seo: "Each room type has /camere/slug with unique titles — suite & capacity searches land on the right page.",
    stats: [
      { label: "SEO", value: "100" },
      { label: "A11y", value: "93" },
      { label: "Best pract.", value: "100" },
      { label: "Perf. desk", value: "99" },
    ],
    stack: ["Next.js", "TypeScript", "Tailwind", "GSAP", "Prisma", "SQLite"],
  },
  {
    slug: "vanta-ink",
    name: "VANTA INK",
    tagline: "Tattoo studio · portfolio & booking",
    bg: "#0b0b0c",
    bg2: "#161618",
    accent: "#ff5538",
    ink: "#f5f3ee",
    muted: "rgba(245,243,238,0.58)",
    display: "Anton",
    sans: "Manrope",
    fonts: "family=Anton&family=Manrope:wght@400;500;600",
    upper: true,
    points: [
      "Filterable portfolio by style, artist and placement",
      "Five-step consultation booking as a real page",
      "Artist profiles that keep brand density readable",
    ],
    seo: "Pieces & artists resolve to own URLs — “book tattoo consultation” has a crawlable destination.",
    stats: [
      { label: "SEO", value: "100" },
      { label: "A11y", value: "100" },
      { label: "Best pract.", value: "100" },
      { label: "Perf. desk", value: "100" },
    ],
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "Prisma", "SQLite"],
  },
  {
    slug: "aurelia-estates",
    name: "Aurelia Estates",
    tagline: "Real estate · catalog & map",
    bg: "#0f172a",
    bg2: "#111f35",
    accent: "#60a5fa",
    ink: "#f8fafc",
    muted: "rgba(248,250,252,0.58)",
    display: "Plus Jakarta Sans",
    sans: "Manrope",
    fonts:
      "family=Plus+Jakarta+Sans:wght@600;700&family=Manrope:wght@400;500;600",
    points: [
      "Grid, list and map over the same inventory",
      "Serious filters: location, type, budget, bedrooms",
      "Status badges, favorites and listing detail pages",
    ],
    seo: "Listings get unique URLs with location & type in the title — ready for neighbourhood queries.",
    stats: [
      { label: "SEO", value: "100" },
      { label: "A11y", value: "96" },
      { label: "Best pract.", value: "100" },
      { label: "Perf. desk", value: "99" },
    ],
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "Leaflet", "Zod"],
  },
  {
    slug: "elan-skin",
    name: "ÉLAN SKIN",
    tagline: "Skincare · shop & checkout",
    bg: "#2a2433",
    bg2: "#3a3145",
    accent: "#c4a8d8",
    ink: "#faf8fc",
    muted: "rgba(250,248,252,0.58)",
    display: "DM Serif Display",
    sans: "Manrope",
    fonts:
      "family=DM+Serif+Display&family=Manrope:wght@400;500;600",
    points: [
      "Shop by category and skin type without losing calm",
      "Cart persistence and honest checkout review",
      "Product routes built for ranking, not a single shell",
    ],
    seo: "Category & product pages are separate indexable routes — serums and SPF can rank on their own.",
    stats: [
      { label: "SEO", value: "100" },
      { label: "A11y", value: "96" },
      { label: "Best pract.", value: "96" },
      { label: "Perf. desk", value: "100" },
    ],
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "Zustand", "Prisma"],
  },
].filter((p) => !onlySlug || p.slug === onlySlug);

const ASSETS = {
  laptopDevice: join(devicesDir, "laptop-device.png"),
  laptopFrame: join(devicesDir, "laptop-frame.png"),
  laptopMask: join(devicesDir, "laptop-screen-mask.png"),
  phoneDevice: join(devicesDir, "phone-device.png"),
  phoneFrame: join(devicesDir, "phone-frame.png"),
};

function fileUrl(abs) {
  const u = abs.replaceAll("\\", "/");
  return u.startsWith("/") ? `file://${u}` : `file:///${u}`;
}

function ffmpeg(argsList) {
  const r = spawnSync("ffmpeg", argsList, { encoding: "utf8" });
  if (r.status !== 0) {
    throw new Error(
      `ffmpeg failed: ${(r.stderr || r.stdout || "").slice(-800)}`,
    );
  }
  return r;
}

function pickSource(slug, device) {
  const candidates = [
    join(rawDir, `${slug}__${device}.mp4`),
    join(rawDir, `${slug}__${device}.webm`),
    join(
      process.env.HOME || "",
      "Desktop",
      "screenshots-proiecte",
      "videos",
      `${slug}__${device}.mp4`,
    ),
  ];
  return candidates.find((p) => p && existsSync(p)) || null;
}

function trimClip(src, dest) {
  mkdirSync(dirname(dest), { recursive: true });
  ffmpeg([
    "-y",
    "-ss",
    "0",
    "-i",
    src,
    "-t",
    String(CLIP_SEC),
    "-vf",
    `fps=${FPS},scale=trunc(iw/2)*2:trunc(ih/2)*2`,
    "-c:v",
    "libx264",
    "-preset",
    "veryfast",
    "-crf",
    "20",
    "-pix_fmt",
    "yuv420p",
    "-an",
    "-movflags",
    "+faststart",
    dest,
  ]);
}

function holePx(geom, { overscan = true } = {}) {
  const ox = overscan ? geom.overscanX : 0;
  const oy = overscan ? geom.overscanY : 0;
  const left = ((geom.left - ox) / 100) * CANVAS;
  const top = ((geom.top - oy) / 100) * CANVAS;
  const width = ((geom.width + ox * 2) / 100) * CANVAS;
  const height = ((geom.height + oy * 2) / 100) * CANVAS;
  return {
    x: Math.round(left),
    y: Math.round(top),
    w: Math.round(width),
    h: Math.round(height),
  };
}

/**
 * Phone screen alpha on 1024².
 * Radius matches screen-geometry.json (54px on the real hole), not the overscan box —
 * so corners stay under the bezel instead of square cutouts.
 */
function ensurePhoneMask(outPath) {
  const core = holePx(PHONE, { overscan: false });
  const hole = holePx(PHONE, { overscan: true });
  // fixed radius from geometry (radiusPx: 54 on 1024 canvas)
  const r = 52;
  const script = `
from PIL import Image, ImageDraw, ImageFilter
m = Image.new("L", (${CANVAS}, ${CANVAS}), 0)
d = ImageDraw.Draw(m)
# fill overscan rect with rounded corners using core radius
d.rounded_rectangle(
  [${hole.x}, ${hole.y}, ${hole.x + hole.w - 1}, ${hole.y + hole.h - 1}],
  radius=${r},
  fill=255,
)
# erode 2px so frame PNG always covers the AA edge
from PIL import ImageOps, ImageFilter as F
inv = ImageOps.invert(m)
inv = inv.filter(F.MaxFilter(5))
m = ImageOps.invert(inv)
m = m.filter(ImageFilter.GaussianBlur(radius=1.0))
m.save(${JSON.stringify(outPath)})
print("phone mask core", ${core.x}, ${core.y}, ${core.w}, ${core.h}, "hole", ${hole.x}, ${hole.y}, ${hole.w}, ${hole.h})
`;
  const rpy = spawnSync("python3", ["-c", script], { encoding: "utf8" });
  if (rpy.status !== 0) {
    throw new Error(`phone mask failed: ${rpy.stderr || rpy.stdout}`);
  }
  return outPath;
}

/** Soften / erode laptop mask so bezel always wins at corners. */
function prepareLaptopMask(src, outPath, size) {
  const script = `
from PIL import Image, ImageFilter, ImageOps
m = Image.open(${JSON.stringify(src)}).convert("L")
m = m.resize((${size}, ${size}), Image.Resampling.LANCZOS)
# stronger erode so scaled video never peeks past frame
m = ImageOps.invert(m)
m = m.filter(ImageFilter.MaxFilter(5))
m = ImageOps.invert(m)
m = m.filter(ImageFilter.GaussianBlur(radius=1.2))
m.save(${JSON.stringify(outPath)})
`;
  const rpy = spawnSync("python3", ["-c", script], { encoding: "utf8" });
  if (rpy.status !== 0) {
    throw new Error(`laptop mask prep failed: ${rpy.stderr || rpy.stdout}`);
  }
  return outPath;
}

function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function buildBgHtml(project) {
  const titleStyle = project.upper
    ? "text-transform:uppercase;letter-spacing:0.06em;"
    : "letter-spacing:-0.03em;";
  const points = (project.points || [])
    .map(
      (p) =>
        `<li><span class="dot"></span><span>${esc(p)}</span></li>`,
    )
    .join("");
  const stats = (project.stats || [])
    .map(
      (s) =>
        `<div class="stat"><div class="val">${esc(s.value)}</div><div class="lbl">${esc(s.label)}</div></div>`,
    )
    .join("");
  const tech = (project.stack || [])
    .map((t) => `<span class="tech">${esc(t)}</span>`)
    .join("");

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8" />
<link href="https://fonts.googleapis.com/css2?${project.fonts}&display=swap" rel="stylesheet" />
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:${project.bg}}
.stage{
  width:${W}px;height:${H}px;position:relative;overflow:hidden;
  background:
    radial-gradient(ellipse 55% 50% at 72% 42%, ${project.bg2} 0%, transparent 70%),
    radial-gradient(ellipse 40% 45% at 8% 88%, ${project.accent}22 0%, transparent 60%),
    linear-gradient(145deg, ${project.bg} 0%, ${project.bg2} 100%);
  font-family:"${project.sans}",system-ui,sans-serif;color:${project.ink};
}
.grain{position:absolute;inset:0;opacity:0.07;pointer-events:none;z-index:1;
  background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.panel{
  position:absolute;left:36px;top:28px;bottom:28px;width:480px;z-index:3;
  display:flex;flex-direction:column;gap:0;
}
.eyebrow{font-size:15px;letter-spacing:0.2em;text-transform:uppercase;color:${project.accent};font-weight:700;margin-bottom:14px}
h1{font-family:"${project.display}",Georgia,serif;font-size:68px;font-weight:700;line-height:0.95;${titleStyle};margin-bottom:12px}
.tag{font-size:20px;color:${project.muted};font-weight:500;margin-bottom:20px;line-height:1.3}
.points{list-style:none;display:grid;gap:14px;margin-bottom:18px}
.points li{display:grid;grid-template-columns:12px 1fr;gap:10px;align-items:start;font-size:18px;line-height:1.32;color:${project.muted}}
.dot{width:10px;height:10px;border-radius:50%;background:${project.accent};margin-top:8px}
.seo{
  padding:20px 22px;border-left:4px solid ${project.accent};
  background:rgba(255,255,255,0.07);border-radius:0 14px 14px 0;margin-bottom:22px;
}
.seo h3{font-size:15px;letter-spacing:0.16em;text-transform:uppercase;color:${project.accent};margin-bottom:10px;font-weight:700}
.seo p{font-size:19px;line-height:1.38;color:${project.ink};opacity:0.96}
.stats{
  display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:22px;
}
.stat{
  padding:16px 8px;border-radius:14px;text-align:center;
  background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.14);
}
.stat .val{font-size:36px;font-weight:700;line-height:1;color:${project.accent};margin-bottom:6px}
.stat .lbl{font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:${project.muted};font-weight:650}
.stack{margin-top:8px}
.stack .lbl{font-size:14px;letter-spacing:0.16em;text-transform:uppercase;color:${project.muted};margin-bottom:12px;font-weight:650}
.techs{display:flex;flex-wrap:wrap;gap:10px}
.tech{
  font-size:16px;font-weight:600;padding:10px 16px;border-radius:999px;
  border:1px solid rgba(255,255,255,0.2);color:${project.ink};
}
.note{margin-top:14px;font-size:14px;color:${project.muted};letter-spacing:0.04em}
</style></head>
<body><div class="stage"><div class="grain"></div>
<div class="panel">
  <div class="eyebrow">Web &amp; mobile · demo product</div>
  <h1>${esc(project.name)}</h1>
  <div class="tag">${esc(project.tagline)}</div>
  <ul class="points">${points}</ul>
  <div class="seo"><h3>SEO-friendly</h3><p>${esc(project.seo)}</p></div>
  <div class="stats">${stats}</div>
  <div class="stack">
    <div class="lbl">Tech stack</div>
    <div class="techs">${tech}</div>
    <div class="note">Lighthouse lab scores · PageSpeed Insights</div>
  </div>
</div>
</div></body></html>`;
}

async function renderBg(browser, project, outPng) {
  const htmlPath = join(dirname(outPng), `${project.slug}-bg.html`);
  writeFileSync(htmlPath, buildBgHtml(project), "utf8");
  const page = await browser.newPage({
    viewport: { width: W, height: H },
    deviceScaleFactor: 1,
  });
  await page.goto(fileUrl(htmlPath), { waitUntil: "networkidle", timeout: 60000 });
  await page.evaluate(async () => {
    if (document.fonts?.ready) await document.fonts.ready;
  });
  await page.waitForTimeout(350);
  await page.screenshot({
    path: outPng,
    type: "png",
    clip: { x: 0, y: 0, width: W, height: H },
  });
  await page.close();
}

/**
 * Same layer order as DeviceFrames.tsx:
 *   device PNG → screen video (masked) → frame PNG
 * Devices stay right of the copy panel so tech stack stays visible.
 */
function composeProject(project, deskTrim, phoneTrim, bgPng, workDir) {
  const lHole = holePx(LAPTOP, { overscan: true });
  const pHole = holePx(PHONE, { overscan: true });

  // Devices clear of left copy column (~500px); phone overlaps laptop BR
  const laptopSize = 1140;
  const laptopX = 780;
  const laptopY = -30;
  const phoneSize = 460;
  const phoneX = Math.round(laptopX + laptopSize * 0.55); // ~1407
  const phoneY = Math.round(laptopY + laptopSize * 0.45); // ~483

  const scale = laptopSize / CANVAS;
  const pScale = phoneSize / CANVAS;

  const lPadX = Math.round(lHole.x * scale);
  const lPadY = Math.round(lHole.y * scale);
  const lHoleW = Math.round(lHole.w * scale);
  const lHoleH = Math.round(lHole.h * scale);

  const pPadX = Math.round(pHole.x * pScale);
  const pPadY = Math.round(pHole.y * pScale);
  const pHoleW = Math.round(pHole.w * pScale);
  const pHoleH = Math.round(pHole.h * pScale);

  const phoneMask1024 = ensurePhoneMask(join(workDir, "phone-screen-mask.png"));

  const mp4Out = join(outDir, `${project.slug}-mockup.mp4`);
  mkdirSync(outDir, { recursive: true });

  // Compose at 2× then lanczos-downscale → cleaner device/screen corners
  const S = 2;
  const hiW = W * S;
  const hiH = H * S;
  const hiLaptop = laptopSize * S;
  const hiPhone = phoneSize * S;
  const hiLX = laptopX * S;
  const hiLY = laptopY * S;
  const hiPX = phoneX * S;
  const hiPY = phoneY * S;
  const hiLPadX = lPadX * S;
  const hiLPadY = lPadY * S;
  const hiLHoleW = lHoleW * S;
  const hiLHoleH = lHoleH * S;
  const hiPPadX = pPadX * S;
  const hiPPadY = pPadY * S;
  const hiPHoleW = pHoleW * S;
  const hiPHoleH = pHoleH * S;

  const laptopMaskHi = prepareLaptopMask(
    ASSETS.laptopMask,
    join(workDir, `laptop-mask-${hiLaptop}.png`),
    hiLaptop,
  );
  const phoneMaskHi = join(workDir, `phone-mask-${hiPhone}.png`);
  spawnSync(
    "python3",
    [
      "-c",
      `from PIL import Image, ImageFilter
m=Image.open(${JSON.stringify(phoneMask1024)}).convert("L").resize((${hiPhone},${hiPhone}), Image.Resampling.LANCZOS)
m=m.filter(ImageFilter.GaussianBlur(radius=1.0))
m.save(${JSON.stringify(phoneMaskHi)})`,
    ],
    { encoding: "utf8" },
  );

  const bgHi = join(workDir, `${project.slug}-bg-2x.png`);
  spawnSync(
    "sips",
    ["-z", String(hiH), String(hiW), bgPng, "--out", bgHi],
    { encoding: "utf8" },
  );

  const filter = [
    `[0:v]format=yuva420p,fps=${FPS}[bg]`,
    `[3:v]scale=${hiLaptop}:${hiLaptop}:flags=lanczos+accurate_rnd+full_chroma_int,format=rgba,premultiply=inplace=1,fps=${FPS}[ld]`,
    `[6:v]scale=${hiPhone}:${hiPhone}:flags=lanczos+accurate_rnd+full_chroma_int,format=rgba,premultiply=inplace=1,fps=${FPS}[pd]`,
    `[4:v]scale=${hiLaptop}:${hiLaptop}:flags=lanczos+accurate_rnd+full_chroma_int,format=rgba,premultiply=inplace=1,fps=${FPS}[lf]`,
    `[7:v]scale=${hiPhone}:${hiPhone}:flags=lanczos+accurate_rnd+full_chroma_int,format=rgba,premultiply=inplace=1,fps=${FPS}[pf]`,
    `[5:v]format=gray,fps=${FPS}[lm]`,
    `[8:v]format=gray,fps=${FPS}[pm]`,
    `[1:v]scale=${hiLHoleW}:${hiLHoleH}:force_original_aspect_ratio=increase,crop=${hiLHoleW}:${hiLHoleH},fps=${FPS},setpts=PTS-STARTPTS,format=rgba[deskRaw]`,
    `[deskRaw]pad=${hiLaptop}:${hiLaptop}:${hiLPadX}:${hiLPadY}:black@0[deskPad]`,
    `[deskPad][lm]alphamerge,premultiply=inplace=1[deskMasked]`,
    `[2:v]scale=${hiPHoleW}:${hiPHoleH}:force_original_aspect_ratio=increase,crop=${hiPHoleW}:${hiPHoleH},fps=${FPS},setpts=PTS-STARTPTS,format=rgba[phRaw]`,
    `[phRaw]pad=${hiPhone}:${hiPhone}:${hiPPadX}:${hiPPadY}:black@0[phPad]`,
    `[phPad][pm]alphamerge,premultiply=inplace=1[phMasked]`,
    `[bg][ld]overlay=${hiLX}:${hiLY}:format=rgb:alpha=premultiplied[a1]`,
    `[a1][deskMasked]overlay=${hiLX}:${hiLY}:format=rgb:alpha=premultiplied:shortest=1[a2]`,
    `[a2][lf]overlay=${hiLX}:${hiLY}:format=rgb:alpha=premultiplied[a3]`,
    `[a3][pd]overlay=${hiPX}:${hiPY}:format=rgb:alpha=premultiplied[a4]`,
    `[a4][phMasked]overlay=${hiPX}:${hiPY}:format=rgb:alpha=premultiplied:shortest=1[a5]`,
    `[a5][pf]overlay=${hiPX}:${hiPY}:format=rgb:alpha=premultiplied,format=yuv420p[hi]`,
    `[hi]scale=${W}:${H}:flags=lanczos[out]`,
  ].join(";");

  ffmpeg([
    "-y",
    "-loop",
    "1",
    "-i",
    bgHi,
    "-i",
    deskTrim,
    "-i",
    phoneTrim,
    "-loop",
    "1",
    "-i",
    ASSETS.laptopDevice,
    "-loop",
    "1",
    "-i",
    ASSETS.laptopFrame,
    "-loop",
    "1",
    "-i",
    laptopMaskHi,
    "-loop",
    "1",
    "-i",
    ASSETS.phoneDevice,
    "-loop",
    "1",
    "-i",
    ASSETS.phoneFrame,
    "-loop",
    "1",
    "-i",
    phoneMaskHi,
    "-filter_complex",
    filter,
    "-map",
    "[out]",
    "-t",
    String(CLIP_SEC),
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-crf",
    "17",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-an",
    mp4Out,
  ]);

  return mp4Out;
}

async function main() {
  for (const key of Object.keys(ASSETS)) {
    if (!existsSync(ASSETS[key])) {
      throw new Error(`Missing device asset: ${ASSETS[key]}`);
    }
  }

  mkdirSync(outDir, { recursive: true });
  mkdirSync(desktopOut, { recursive: true });
  const workDir = join(tmpdir(), "mockup-video-portfolio-devices");
  mkdirSync(workDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  let ok = 0;

  for (const project of PROJECTS) {
    try {
      console.log(`▶ ${project.slug}`);
      const deskSrc = pickSource(project.slug, "desktop");
      const phoneSrc = pickSource(project.slug, "mobile");
      if (!deskSrc || !phoneSrc) {
        console.error(`SKIP ${project.slug}: missing raw clips`);
        continue;
      }

      const deskTrim = join(workDir, `${project.slug}__desk.mp4`);
      const phoneTrim = join(workDir, `${project.slug}__phone.mp4`);
      console.log(`  trim…`);
      trimClip(deskSrc, deskTrim);
      trimClip(phoneSrc, phoneTrim);

      const bgPng = join(workDir, `${project.slug}-bg.png`);
      console.log(`  background…`);
      await renderBg(browser, project, bgPng);

      console.log(`  compose with portfolio devices…`);
      const mp4 = composeProject(project, deskTrim, phoneTrim, bgPng, workDir);
      copyFileSync(mp4, join(desktopOut, `${project.slug}-mockup.mp4`));
      const mb = (statSync(mp4).size / (1024 * 1024)).toFixed(1);
      console.log(`OK ${project.slug}-mockup.mp4 (${mb}MB)`);
      ok++;
    } catch (e) {
      console.error(`FAIL ${project.slug}:`, e.message);
    }
  }

  await browser.close();

  for (const f of readdirSync(outDir)) {
    if (f.endsWith(".webm") || f.startsWith("page@")) {
      try {
        unlinkSync(join(outDir, f));
      } catch {
        /* ignore */
      }
    }
  }

  console.log(`\nDone — ${ok}/${PROJECTS.length} → ${desktopOut}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
