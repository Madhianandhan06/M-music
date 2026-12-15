import { createSessionToken, setAdminCookie } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";

function matches(actual: string, expected: string) {
  const a = Buffer.from(actual);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  if (
    !process.env.ADMIN_EMAIL ||
    !process.env.ADMIN_PASSWORD ||
    body.email !== process.env.ADMIN_EMAIL ||
    !matches(String(body.password ?? ""), process.env.ADMIN_PASSWORD)
  ) {
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  }
  await setAdminCookie(createSessionToken(process.env.ADMIN_EMAIL));
  return NextResponse.json({ ok: true });
}
