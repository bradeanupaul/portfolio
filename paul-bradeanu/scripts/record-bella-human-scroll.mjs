#!/usr/bin/env node
import { chromium } from "playwright";
import { mkdirSync, copyFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const outDir = join(root, "screenshots-for-mockups", "videos");
const desktopOut = join(process.env.HOME || "", "Desktop", "portfolio-site-videos");
const outWebm = join(outDir, "TEST_bella-human-scroll.webm");
const outMp4 = join(outDir, "TEST_bella-human-scroll.mp4");
const desktopMp4 = join(desktopOut, "TEST_bella-human-scroll.mp4");
const url = process.argv[2] || "http://localhost:3001/";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForLoaderThenHero(page) {
  const hadLoader = await page.evaluate(async () => {
    const isLikelyLoader = (el) => {
      if (!(el instanceof HTMLElement)) return false;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") return false;
      if (parseFloat(cs.opacity || "1") < 0.05) return false;
      if (cs.position !== "fixed" && cs.position !== "absolute") return false;
      const z = Number.parseInt(cs.zIndex || "0", 10);
      if (!Number.isFinite(z) || z < 50) return false;
      const r = el.getBoundingClientRect();
      return r.width >= innerWidth * 0.9 && r.height >= innerHeight * 0.9;
    };
    const hasLoader = () => [...document.querySelectorAll("body *")].some(isLikelyLoader);

    const start = performance.now();
    while (performance.now() - start < 4500) {
      if (hasLoader()) return true;
      await new Promise((r) => setTimeout(r, 60));
    }
    return false;
  });

  if (hadLoader) {
    await page.evaluate(async () => {
      const isLikelyLoader = (el) => {
        if (!(el instanceof HTMLElement)) return false;
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden") return false;
        if (parseFloat(cs.opacity || "1") < 0.05) return false;
        if (cs.position !== "fixed" && cs.position !== "absolute") return false;
        const z = Number.parseInt(cs.zIndex || "0", 10);
        if (!Number.isFinite(z) || z < 50) return false;
        const r = el.getBoundingClientRect();
        return r.width >= innerWidth * 0.9 && r.height >= innerHeight * 0.9;
      };
      const hasLoader = () => [...document.querySelectorAll("body *")].some(isLikelyLoader);
      const start = performance.now();
      while (performance.now() - start < 9000) {
        if (!hasLoader()) return;
        await new Promise((r) => setTimeout(r, 60));
      }
    });
  }

  await page.waitForFunction(
    () => {
      const h1 = document.querySelector("section[aria-labelledby='hero-heading'] h1");
      if (!(h1 instanceof HTMLElement)) return false;
      const cs = getComputedStyle(h1);
      const r = h1.getBoundingClientRect();
      return (
        cs.display !== "none" &&
        cs.visibility !== "hidden" &&
        parseFloat(cs.opacity || "1") > 0.4 &&
        r.width > 120 &&
        r.height > 24 &&
        r.top < innerHeight * 0.82
      );
    },
    { timeout: 10000 },
  );
}

async function humanScrollToBottom(page) {
  await page.mouse.move(740, 450);
  await page.click("body");

  for (;;) {
    const { y, max } = await page.evaluate(() => {
      const maxY = Math.max(
        0,
        Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - window.innerHeight,
      );
      return { y: window.scrollY || document.documentElement.scrollTop || 0, max: maxY };
    });
    if (y >= max - 3) break;

    const remaining = max - y;
    // One "mouse-like" chunk: burst of wheel ticks, visibly advancing each chunk.
    const ticks = remaining > 1400 ? 12 : remaining > 900 ? 10 : remaining > 500 ? 9 : 7;
    const perTick = remaining > 1400 ? 38 : remaining > 900 ? 34 : remaining > 500 ? 30 : 24;
    const beforeChunkY = y;

    for (let i = 0; i < ticks; i += 1) {
      const jitter = Math.random() * 2.5 - 1.25;
      await page.mouse.wheel(0, perTick + jitter);
      await sleep(17);
    }

    const afterChunkY = await page.evaluate(
      () => window.scrollY || document.documentElement.scrollTop || 0,
    );
    // Guarantee forward movement even if wheel is partially swallowed by page logic.
    if (afterChunkY - beforeChunkY < 40) {
      await page.evaluate((delta) => {
        window.scrollBy(0, delta);
        window.dispatchEvent(new Event("scroll"));
      }, Math.min(remaining, 220));
    }

    // Human pause between wheel bursts.
    await sleep(remaining < 420 ? 115 : 85);
    if (Math.random() < 0.16) await sleep(100 + Math.floor(Math.random() * 140));
  }

  await sleep(1000);
}

function toMp4(input, output) {
  const r = spawnSync(
    "ffmpeg",
    [
      "-y",
      "-i",
      input,
      "-vf",
      "fps=60,scale=1480:900:force_original_aspect_ratio=decrease,pad=1480:900:(ow-iw)/2:(oh-ih)/2:black,setsar=1",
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
      output,
    ],
    { encoding: "utf8" },
  );
  if (r.status !== 0) throw new Error((r.stderr || "ffmpeg failed").slice(-600));
}

async function main() {
  mkdirSync(outDir, { recursive: true });
  mkdirSync(desktopOut, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    args: [
      "--disable-background-timer-throttling",
      "--disable-backgrounding-occluded-windows",
      "--disable-renderer-backgrounding",
    ],
  });

  const context = await browser.newContext({
    viewport: { width: 1480, height: 900 },
    recordVideo: { dir: outDir, size: { width: 1480, height: 900 }, fps: 60 },
    colorScheme: "light",
    reducedMotion: "no-preference",
  });

  const page = await context.newPage();
  console.log(`REC from ${url}`);
  await page.goto(url, { waitUntil: "commit", timeout: 90000 });
  await waitForLoaderThenHero(page);

  // Keep hero visible for one full second after loader/hero appears.
  await sleep(1000);
  await humanScrollToBottom(page);

  const video = page.video();
  await context.close();
  await browser.close();

  if (!video) throw new Error("No video file recorded.");
  const rawPath = await video.path();
  copyFileSync(rawPath, outWebm);
  toMp4(outWebm, outMp4);
  if (existsSync(outMp4)) copyFileSync(outMp4, desktopMp4);

  console.log(`OK -> ${outMp4}`);
  console.log(`COPY -> ${desktopMp4}`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
