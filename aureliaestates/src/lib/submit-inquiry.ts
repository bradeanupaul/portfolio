export type InquiryResult = {
  ok: boolean;
  reference?: string;
  message?: string;
  errors?: Record<string, string>;
};

function demoReference(path: string) {
  const stamp = Date.now().toString(36).toUpperCase().slice(-6);
  if (path.includes("viewing")) return `AE-VIEW-${stamp}`;
  if (path.includes("seller")) return `AE-SELL-${stamp}`;
  return `AE-DEMO-${stamp}`;
}

export async function postInquiry(path: string, payload: unknown): Promise<InquiryResult> {
  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await response.json().catch(() => null)) as {
      ok?: boolean;
      reference?: string;
      message?: string;
      errors?: Record<string, string | string[]>;
    } | null;

    const errors: Record<string, string> = {};
    if (data?.errors) {
      for (const [key, value] of Object.entries(data.errors)) {
        errors[key] = Array.isArray(value) ? (value[0] ?? "") : value;
      }
    }

    if (data?.ok && response.ok) {
      return {
        ok: true,
        reference: data.reference,
        message: data.message,
        errors,
      };
    }

    // Validation issues from a live API should still surface.
    if (Object.keys(errors).length > 0) {
      return {
        ok: false,
        reference: data?.reference,
        message: data?.message ?? "Verificați câmpurile marcate.",
        errors,
      };
    }
  } catch {
    // Static portfolio export has no API.
  }

  // Portfolio demo: always finish the inquiry/viewing flow locally.
  await new Promise((r) => setTimeout(r, 220));
  return {
    ok: true,
    reference: demoReference(path),
    message: "Cererea demonstrativă a fost înregistrată local.",
  };
}
