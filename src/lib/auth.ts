import { createHmac, timingSafeEqual } from "node:crypto";
import usersJson from "@/data/users.json";
import type { DemoUser } from "@/types";

type FixtureUser = DemoUser & { password: string };
const users = usersJson as FixtureUser[];
export const sessionCookieName = "littlewild_demo_session";
const sessionSecret = process.env.DEMO_SESSION_SECRET ?? "demo-only-change-me-before-deploying";

export function checkCredentials(email: string, password: string): DemoUser | undefined {
  const user = users.find((entry) => entry.email.toLowerCase() === email.toLowerCase() && entry.password === password);
  if (!user) return undefined;
  return { id: user.id, name: user.name, email: user.email };
}

export function createSession(user: DemoUser): string {
  const payload = Buffer.from(JSON.stringify({ ...user, expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000 })).toString("base64url");
  const signature = createHmac("sha256", sessionSecret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function verifySession(value?: string): DemoUser | undefined {
  if (!value) return undefined;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return undefined;
  const expected = createHmac("sha256", sessionSecret).update(payload).digest();
  let supplied: Buffer;
  try { supplied = Buffer.from(signature, "base64url"); } catch { return undefined; }
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return undefined;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as DemoUser & { expiresAt: number };
    if (session.expiresAt <= Date.now() || !users.some((user) => user.id === session.id && user.email === session.email)) return undefined;
    return { id: session.id, name: session.name, email: session.email };
  } catch {
    return undefined;
  }
}
