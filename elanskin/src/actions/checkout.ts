import { getProduct } from "@/lib/catalog";
import { shippingFor } from "@/lib/money";
import { checkoutPayloadSchema } from "@/lib/validators";

export type CheckoutResult =
  | { ok: true; code: string }
  | { ok: false; message: string; fields?: Record<string, string> };

function fieldErrors(error: { issues: { path: PropertyKey[]; message: string }[] }) {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !fields[key]) fields[key] = issue.message;
  }
  return fields;
}

/** Portfolio demo checkout — always succeeds without a backend. */
export async function placeOrder(input: unknown): Promise<CheckoutResult> {
  const parsed = checkoutPayloadSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Verifică câmpurile marcate.",
      fields: fieldErrors(parsed.error),
    };
  }

  for (const item of parsed.data.items) {
    if (!getProduct(item.slug)) {
      return { ok: false, message: "Un produs din coș nu mai este disponibil." };
    }
  }

  void shippingFor(0);
  await new Promise((r) => setTimeout(r, 200));
  const code = `ELNDEMO${Date.now().toString(36).toUpperCase().slice(-6)}`;
  return { ok: true, code };
}
