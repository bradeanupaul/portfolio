"use client";

import { useState } from "react";
import { Moon, Radar, Sun } from "lucide-react";
import { useLeadRadarTheme } from "@/components/leadradar/theme";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const { theme, toggleTheme } = useLeadRadarTheme();

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const res = await fetch("/api/leadradar/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setError(data.message ?? "Email sau parolă greșită.");
        setPending(false);
        return;
      }
      window.location.assign("/leadradar");
    } catch {
      setError("Serverul nu răspunde.");
      setPending(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <button
        type="button"
        onClick={toggleTheme}
        className="lr-icon-btn absolute right-4 top-4"
        aria-label={theme === "dark" ? "Trece pe light" : "Trece pe dark"}
      >
        {theme === "dark" ? (
          <Sun className="h-5 w-5" strokeWidth={2.1} />
        ) : (
          <Moon className="h-5 w-5" strokeWidth={2.1} />
        )}
      </button>

      <div className="lr-panel w-full max-w-[420px] p-8 shadow-[var(--lr-shadow-lg)]">
        <div className="mb-8 flex flex-col items-center text-center">
          <span
            className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-[0_12px_32px_rgba(37,140,255,0.45)]"
            style={{
              background:
                "linear-gradient(145deg, #3ea0ff 0%, #258cff 50%, #1476ef 100%)",
            }}
          >
            <Radar className="h-6 w-6" aria-hidden strokeWidth={2.25} />
          </span>
          <p className="lr-kicker">Acces admin</p>
          <h1 className="lr-title mt-1 text-[1.45rem]">LeadRadar</h1>
          <p className="lr-subtitle">Intră cu contul de administrator</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="email" className="text-sm font-semibold">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="lr-input"
              placeholder="tu@email.com"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="password" className="text-sm font-semibold">
              Parolă
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="lr-input"
            />
          </div>
          {error ? (
            <p
              className="rounded-full bg-[rgba(251,113,133,0.14)] px-4 py-2 text-sm text-[var(--lr-danger)]"
              role="alert"
            >
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={pending}
            className="lr-btn lr-btn-primary w-full disabled:opacity-60"
          >
            {pending ? "Verific…" : "Intră"}
          </button>
        </form>
      </div>
    </div>
  );
}
