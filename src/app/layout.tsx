import type { Metadata } from "next";
import { cookies } from "next/headers";
import { SiteFooter, SiteHeader, StoreProvider } from "@/components/store";
import { sessionCookieName, verifySession } from "@/lib/auth";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "The ColoClothes — Everyday style, thoughtfully chosen", template: "%s | The ColoClothes" },
  description: "Discover considered clothing and everyday essentials at The ColoClothes.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const user = verifySession(cookieStore.get(sessionCookieName)?.value) ?? null;
  return <html lang="en"><body><StoreProvider><SiteHeader user={user} />{children}<SiteFooter /></StoreProvider></body></html>;
}
