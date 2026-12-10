export type DemoSlot = {
  id: string;
  startsAt: string;
  endsAt: string;
  label: string;
};

function localDemoSlots(artistSlug: string): DemoSlot[] {
  const labels = ["Dimineață", "După-amiază", "Seară"];
  const now = Date.now();
  return labels.map((label, i) => {
    const start = new Date(now + (i + 1) * 24 * 60 * 60 * 1000);
    start.setHours(10 + i * 3, 0, 0, 0);
    const end = new Date(start.getTime() + 90 * 60 * 1000);
    return {
      id: `demo-${artistSlug}-${i}`,
      startsAt: start.toISOString(),
      endsAt: end.toISOString(),
      label,
    };
  });
}

export async function fetchDemoSlotsForArtist(
  artistSlug: string,
): Promise<{ slots: DemoSlot[]; error: string | null }> {
  try {
    const res = await fetch(
      `/api/demo-slots?artist=${encodeURIComponent(artistSlug)}`,
    );
    const data = (await res.json()) as {
      ok: boolean;
      slots?: DemoSlot[];
      error?: string;
    };
    if (res.ok && data.ok && data.slots && data.slots.length > 0) {
      return { slots: data.slots, error: null };
    }
  } catch {
    // Static portfolio export has no API.
  }

  return { slots: localDemoSlots(artistSlug), error: null };
}