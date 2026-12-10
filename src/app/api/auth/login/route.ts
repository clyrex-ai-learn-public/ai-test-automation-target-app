import { NextResponse } from "next/server";
import { checkCredentials, createSession, sessionCookieName } from "@/lib/auth";

export async function POST(request: Request) {
  let body: { email?: unknown; password?: unknown };
  try { body = await request.json() as { email?: unknown; password?: unknown }; }
  catch { return NextResponse.json({ error: "Please enter a valid email and password." }, { status: 400 }); }
  if (typeof body.email !== "string" || typeof body.password !== "string" || !body.email.includes("@") || !body.password) {
    return NextResponse.json({ error: "Please enter a valid email and password." }, { status: 400 });
  }
  const user = checkCredentials(body.email, body.password);
  if (!user) return NextResponse.json({ error: "Those details don't match an account. Please try again." }, { status: 401 });
  const response = NextResponse.json({ user });
  response.cookies.set(sessionCookieName, createSession(user), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 7 * 24 * 60 * 60 });
  return response;
}
