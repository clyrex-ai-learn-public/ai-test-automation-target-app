import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/store";
import { sessionCookieName, verifySession } from "@/lib/auth";

export const metadata: Metadata = { title: "Checkout" };
export default async function CheckoutPage() {
  const cookieStore = await cookies();
  const user = verifySession(cookieStore.get(sessionCookieName)?.value);
  if (!user) redirect("/login?returnTo=%2Fcheckout");
  return <main className="page-main checkout-page"><div className="catalog-intro"><p className="eyebrow">THE LAST LITTLE STEP</p><h1>Let&apos;s get it to you<span className="brand-period">.</span></h1><p>Just the essentials. Nothing will be charged.</p></div><CheckoutForm user={user} /></main>;
}
