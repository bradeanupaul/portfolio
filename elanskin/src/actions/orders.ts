import { orderLookupSchema } from "@/lib/validators";

export type FoundOrder = {
  code: string;
  fullName: string;
  city: string;
  total: number;
  payment: string;
  createdAt: string;
  items: { name: string; quantity: number; unitPrice: number }[];
};

export type LookupResult = { ok: true; order: FoundOrder } | { ok: false; message: string };

/** Portfolio demo: invent a matching order so account lookup always works. */
export async function findOrder(input: unknown): Promise<LookupResult> {
  const parsed = orderLookupSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Verifică datele." };
  }

  await new Promise((r) => setTimeout(r, 180));
  const code = parsed.data.code.toUpperCase();
  return {
    ok: true,
    order: {
      code,
      fullName: "Client demonstrativ",
      city: "București",
      total: 18900,
      payment: "ramburs",
      createdAt: new Date().toISOString(),
      items: [{ name: "Produs demonstrativ", quantity: 1, unitPrice: 18900 }],
    },
  };
}
