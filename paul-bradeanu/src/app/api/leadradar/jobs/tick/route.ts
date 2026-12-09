import { NextResponse } from "next/server";
import {
  getLeadRadarSecret,
  getLeadRadarSupabase,
  isLeadRadarSupabaseConfigured,
} from "@/lib/leadradar/supabase-server";
import { touchWorker } from "@/lib/leadradar/usage";

export const instant = false;

type JobRow = {
  id: string;
  job_type: string;
  payload: Record<string, unknown>;
};

function authorized(request: Request): boolean {
  const header = request.headers.get("authorization") ?? "";
  const bearer = header.startsWith("Bearer ") ? header.slice(7) : "";
  const cron = request.headers.get("x-leadradar-cron") ?? "";
  const expected =
    process.env.LEADRADAR_CRON_SECRET?.trim() ||
    process.env.CRON_SECRET?.trim() ||
    process.env.LEADRADAR_SUPABASE_SECRET?.trim() ||
    "";
  if (!expected) return false;
  return bearer === expected || cron === expected;
}

async function processJob(job: JobRow): Promise<void> {
  // Lightweight handlers — discovery/audit expand later with API keys.
  if (job.job_type === "ping") return;
  if (job.job_type === "discovery_stub") {
    // Placeholder: real Places/search needs GOOGLE_PLACES_API_KEY.
    return;
  }
}

export async function POST(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ ok: false, message: "Neautorizat." }, { status: 401 });
  }
  if (!isLeadRadarSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, message: "Store cloud neconfigurat." },
      { status: 503 },
    );
  }

  try {
    const supabase = getLeadRadarSupabase();
    const secret = getLeadRadarSecret();
    const ua = request.headers.get("user-agent") ?? "";
    const isVercelCron =
      Boolean(request.headers.get("x-vercel-cron")) ||
      ua.toLowerCase().includes("vercel-cron");
    await touchWorker({
      workerKey: isVercelCron ? "vercel-cron" : "local-worker",
      displayName: isVercelCron ? "Cron Vercel" : "Worker local",
      role: isVercelCron ? "cron" : "worker",
    });

    const { data, error } = await supabase.rpc("lr_claim_jobs", {
      p_secret: secret,
      p_limit: 5,
    });
    if (error) throw error;
    const jobs = (data ?? []) as JobRow[];
    let done = 0;
    let failed = 0;

    for (const job of jobs) {
      try {
        await processJob(job);
        await supabase.rpc("lr_finish_job", {
          p_secret: secret,
          p_id: job.id,
          p_ok: true,
        });
        done += 1;
      } catch (err) {
        await supabase.rpc("lr_finish_job", {
          p_secret: secret,
          p_id: job.id,
          p_ok: false,
          p_error: err instanceof Error ? err.message : "Eroare necunoscută",
        });
        failed += 1;
      }
    }

    return NextResponse.json({
      ok: true,
      claimed: jobs.length,
      done,
      failed,
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Tick eșuat." },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  return POST(request);
}
