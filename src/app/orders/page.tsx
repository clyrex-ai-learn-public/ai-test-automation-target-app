import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { OrdersList } from "@/components/store";
import { sessionCookieName, verifySession } from "@/lib/auth";

export const metadata: Metadata = { title: "Your orders" };
export default async function OrdersPage() {
  const cookieStore = await cookies();
  const user = verifySession(cookieStore.get(sessionCookieName)?.value);
  if (!user) redirect("/login?returnTo=%2Forders");
  return <OrdersList user={user} />;
}
