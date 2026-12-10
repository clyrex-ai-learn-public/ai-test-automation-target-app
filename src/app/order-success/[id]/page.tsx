import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { OrderDetail } from "@/components/store";
import { sessionCookieName, verifySession } from "@/lib/auth";

export const metadata: Metadata = { title: "Order confirmed" };
export default async function OrderSuccessPage({ params }: { params: Promise<{ id: string }> }) {
  const cookieStore = await cookies();
  const user = verifySession(cookieStore.get(sessionCookieName)?.value);
  if (!user) redirect("/login?returnTo=%2Forders");
  return <OrderDetail orderId={(await params).id} user={user} success />;
}
