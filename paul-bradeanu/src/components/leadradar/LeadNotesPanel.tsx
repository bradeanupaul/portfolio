"use client";

import { useState } from "react";
import type { NoteRow } from "@/lib/leadradar/store";

type LeadNotesPanelProps = {
  businessId: string;
  initialNotes: NoteRow[];
};

export function LeadNotesPanel({
  businessId,
  initialNotes,
}: LeadNotesPanelProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [body, setBody] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = body.trim();
    if (!trimmed) return;
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/leadradar/businesses/${businessId}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: trimmed }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        item?: NoteRow;
        message?: string;
      };
      if (!res.ok || !data.ok || !data.item) {
        setError(data.message ?? "Nota nu s-a salvat.");
        return;
      }
      setNotes((prev) => [data.item!, ...prev]);
      setBody("");
    } catch {
      setError("Rețeaua a eșuat.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="lr-panel p-5">
      <h2 className="lr-section-title">Note</h2>
      <p className="lr-section-hint mb-3">Ce s-a discutat / de făcut</p>
      <form onSubmit={onSubmit} className="mt-3 space-y-3">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          placeholder="Ce s-a discutat / de făcut"
          className="lr-input"
        />
        {error ? (
          <p className="text-sm text-[var(--lr-danger)]" role="alert">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={pending || !body.trim()}
          className="lr-btn lr-btn-primary disabled:opacity-60"
        >
          {pending ? "Salvez…" : "Adaugă notă"}
        </button>
      </form>
      <ul className="mt-4 divide-y divide-[var(--lr-line)]">
        {notes.length === 0 ? (
          <li className="py-6 text-center text-sm text-[var(--lr-muted)]">
            Nicio notă.
          </li>
        ) : (
          notes.map((note) => (
            <li key={note.id} className="py-3">
              <p className="whitespace-pre-wrap text-sm">{note.body}</p>
              <p className="mt-1 text-[11px] text-[var(--lr-muted)]">
                {new Date(note.created_at).toLocaleString("ro-RO")}
                {note.created_by ? ` · ${note.created_by}` : ""}
              </p>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}
