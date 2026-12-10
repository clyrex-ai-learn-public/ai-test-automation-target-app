import { randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { getProductById } from "@/lib/catalog";
import { sessionCookieName, verifySession } from "@/lib/auth";
import type { DemoOrder, Shipping } from "@/types";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const user = verifySession(cookieStore.get(sessionCookieName)?.value);
  if (!user) return NextResponse.json({ error: "Please sign in before placing an order." }, { status: 401 });
  const headerStore = await headers();
  const origin = headerStore.get("origin");
  if (origin && new URL(origin).host !== headerStore.get("host")) return NextResponse.json({ error: "This request could not be verified." }, { status: 403 });

  let body: { shipping?: unknown; items?: unknown };
  try { body = await request.json() as { shipping?: unknown; items?: unknown }; }
  catch { return NextResponse.json({ error: "Please review your checkout details." }, { status: 400 }); }
  const shipping = body.shipping as Shipping | undefined;
  const requiredFields: Array<keyof Shipping> = ["fullName", "email", "phone", "address", "city", "state", "postalCode", "country"];
  if (!shipping || !requiredFields.every((key) => typeof shipping[key] === "string" && shipping[key].trim().length > 0) || !/^\S+@\S+\.\S+$/.test(shipping.email)) {
    return NextResponse.json({ error: "Please complete all shipping fields with a valid email." }, { status: 400 });
  }
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 50) return NextResponse.json({ error: "Your bag is empty or could not be read." }, { status: 400 });
  const normalized: Array<{ productId: string; quantity: number }> = [];
  for (const entry of body.items) {
    if (!entry || typeof entry !== "object" || !("productId" in entry) || !("quantity" in entry)) return NextResponse.json({ error: "Your bag could not be verified." }, { status: 400 });
    const { productId, quantity } = entry as { productId: unknown; quantity: unknown };
    const product = typeof productId === "string" ? getProductById(productId) : undefined;
    if (!product || !product.available || typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > product.stock) return NextResponse.json({ error: "One of your items is no longer available in that quantity." }, { status: 400 });
    normalized.push({ productId: product.id, quantity });
  }
  const items = normalized.map(({ productId, quantity }) => {
    const product = getProductById(productId)!;
    return { productId, name: product.name, price: product.price, image: product.images[0] ?? "✳", quantity };
  });
  const order: DemoOrder = {
    id: `ORD-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString("hex").toUpperCase()}`,
    userEmail: user.email,
    items,
    subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    shipping: Object.fromEntries(requiredFields.map((field) => [field, shipping[field].trim()])) as Shipping,
    status: "Confirmed",
    createdAt: new Date().toISOString(),
  };
  return NextResponse.json({ order }, { status: 201 });
}
