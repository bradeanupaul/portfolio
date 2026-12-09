import { NextResponse } from "next/server";
import {
  createSessionToken,
  LEADRADAR_SESSION_COOKIE,
  sessionCookieOptions,
  verifyAdminCredentials,
} from "@/lib/leadradar/auth";
import { loginSchema } from "@/lib/leadradar/types";

const SESSION_MAX_AGE = 7 * 24 * 60 * 60;

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = loginSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: "Date de autentificare invalide." },
        { status: 400 },
      );
    }

    const { email, password } = parsed.data;
    if (!verifyAdminCredentials(email, password)) {
      return NextResponse.json(
        { ok: false, message: "Email sau parolă incorectă." },
        { status: 401 },
      );
    }

    const token = createSessionToken(email, Date.now());
    const response = NextResponse.json({ ok: true, email: email.toLowerCase() });
    response.cookies.set(
      LEADRADAR_SESSION_COOKIE,
      token,
      sessionCookieOptions(SESSION_MAX_AGE),
    );
    return response;
  } catch {
    return NextResponse.json(
      { ok: false, message: "Autentificarea nu a putut fi procesată." },
      { status: 500 },
    );
  }
}