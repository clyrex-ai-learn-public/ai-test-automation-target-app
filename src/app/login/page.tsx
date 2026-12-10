import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { LoginForm } from "@/components/store";
import { sessionCookieName, verifySession } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ returnTo?: string }> }) {
  const cookieStore = await cookies();
  if (verifySession(cookieStore.get(sessionCookieName)?.value)) redirect("/orders");
  const { returnTo } = await searchParams;
  return <main className="page-main login-page"><div className="login-card"><div className="login-art"><span>✳</span><p>Come on in.<br /><em>Stay awhile.</em></p><small>A COLOCLOTHES ACCOUNT</small></div><div className="login-copy"><p className="eyebrow">YOUR COLOCLOTHES ACCOUNT</p><h1>Welcome back.</h1><p>Sign in to find your orders and pick up where you left off.</p><LoginForm returnTo={returnTo} /><div className="demo-credentials"><strong>Sample sign-in details</strong><span>Email: alex@example.com</span><span>Password: summer2025</span></div><Link className="text-link" href="/products">Continue shopping without signing in ↗</Link></div></div></main>;
}
