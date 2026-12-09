#!/usr/bin/env node

/**
 * LeadRadar worker CLI
 *   doctor | ping | tick | loop
 */

const command = process.argv[2] ?? "doctor";
const base =
  process.env.LEADRADAR_APP_URL?.trim() || "http://127.0.0.1:3000";
const cronSecret =
  process.env.LEADRADAR_CRON_SECRET?.trim() ||
  process.env.LEADRADAR_SUPABASE_SECRET?.trim() ||
  "";

const checks = [
  {
    name: "ADMIN_EMAILS",
    ok: Boolean(process.env.ADMIN_EMAILS?.trim()),
    hint: "Email(uri) admin.",
  },
  {
    name: "LEADRADAR_ADMIN_PASSWORD",
    ok: Boolean(process.env.LEADRADAR_ADMIN_PASSWORD?.trim()),
    hint: "Parolă login.",
  },
  {
    name: "LEADRADAR_SESSION_SECRET",
    ok: Boolean(process.env.LEADRADAR_SESSION_SECRET?.trim()),
    hint: "Secret cookie sesiune.",
  },
  {
    name: "LEADRADAR_SUPABASE_URL",
    ok: Boolean(process.env.LEADRADAR_SUPABASE_URL?.trim()),
    optional: true,
    hint: process.env.LEADRADAR_SUPABASE_URL ? "OK" : "Lipsește — demo local.",
  },
  {
    name: "LEADRADAR_SUPABASE_ANON_KEY",
    ok: Boolean(process.env.LEADRADAR_SUPABASE_ANON_KEY?.trim()),
    optional: true,
    hint: process.env.LEADRADAR_SUPABASE_ANON_KEY ? "OK" : "Necesar pentru RPC.",
  },
  {
    name: "LEADRADAR_SUPABASE_SECRET",
    ok: Boolean(process.env.LEADRADAR_SUPABASE_SECRET?.trim()),
    optional: true,
    hint: process.env.LEADRADAR_SUPABASE_SECRET ? "OK" : "Gate RPC.",
  },
  {
    name: "LEADRADAR_CRON_SECRET",
    ok: Boolean(process.env.LEADRADAR_CRON_SECRET?.trim()),
    optional: true,
    hint: process.env.LEADRADAR_CRON_SECRET
      ? "OK — worker/cron"
      : "Opțional; fallback pe SUPABASE_SECRET.",
  },
];

async function doctor() {
  console.log("LeadRadar doctor\n");
  let failures = 0;
  for (const check of checks) {
    const requiredFail = !check.ok && !check.optional;
    if (requiredFail) failures += 1;
    console.log(`${requiredFail ? "✗" : "✓"} ${check.name}`);
    console.log(`  ${check.hint}`);
  }
  if (failures > 0) {
    console.log(`\n${failures} verificări critice au eșuat.`);
    process.exitCode = 1;
  } else {
    console.log("\nOK. Worker: npm run leadradar:worker");
  }
}

async function ping() {
  const url = process.env.LEADRADAR_SUPABASE_URL?.trim();
  const key = process.env.LEADRADAR_SUPABASE_ANON_KEY?.trim();
  const secret = process.env.LEADRADAR_SUPABASE_SECRET?.trim();
  if (!url || !key || !secret) {
    console.error("Lipsește URL / anon key / secret.");
    process.exitCode = 1;
    return;
  }
  const res = await fetch(`${url}/rest/v1/rpc/lr_list_businesses`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ p_secret: secret }),
  });
  if (!res.ok) {
    console.error("Ping eșuat:", res.status, await res.text());
    process.exitCode = 1;
    return;
  }
  const rows = await res.json();
  console.log(`Ping OK · ${Array.isArray(rows) ? rows.length : 0} business(es)`);
}

async function tick() {
  if (!cronSecret) {
    console.error("Setează LEADRADAR_CRON_SECRET (sau SUPABASE_SECRET).");
    process.exitCode = 1;
    return;
  }
  const res = await fetch(`${base}/api/leadradar/jobs/tick`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cronSecret}`,
      "x-leadradar-cron": cronSecret,
    },
  });
  const text = await res.text();
  console.log(res.status, text);
  if (!res.ok) process.exitCode = 1;
}

async function loop() {
  console.log(`Worker loop → ${base}/api/leadradar/jobs/tick (la 15s)`);
  for (;;) {
    try {
      await tick();
    } catch (err) {
      console.error("Tick error:", err);
    }
    await new Promise((r) => setTimeout(r, 15000));
  }
}

if (command === "doctor") await doctor();
else if (command === "ping") await ping();
else if (command === "tick") await tick();
else if (command === "loop" || command === "worker") await loop();
else {
  console.error("Comenzi: doctor | ping | tick | loop");
  process.exitCode = 1;
}
