import { isAdmin } from "@/lib/auth";
import { configureB2Cors } from "@/lib/b2-cors";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const configuredOrigins = (process.env.B2_ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  const requestOrigin = request.headers.get("origin");
  const origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    process.env.APP_ORIGIN,
    ...configuredOrigins,
    ...(requestOrigin ? [requestOrigin] : []),
  ].filter(
    (origin): origin is string =>
      Boolean(origin && (origin.startsWith("http://") || origin.startsWith("https://"))),
  );

  try {
    const result = await configureB2Cors(origins);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not configure B2 CORS." },
      { status: 502 },
    );
  }
}
