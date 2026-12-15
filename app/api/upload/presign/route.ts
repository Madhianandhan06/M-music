import { isAdmin } from "@/lib/auth";
import { AUDIO_EXTENSIONS, MAX_AUDIO_BYTES, MAX_COVER_BYTES } from "@/lib/constants";
import { createPresignedUploadUrl, createStorageKey } from "@/lib/b2";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const body = await request.json();
  const kind = body.kind === "cover" ? "cover" : "audio";
  const fileName = String(body.fileName ?? "");
  const contentType = String(body.contentType ?? "");
  const size = Number(body.size);
  const extension = fileName.split(".").pop()?.toLowerCase();
  const maxSize = kind === "audio" ? MAX_AUDIO_BYTES : MAX_COVER_BYTES;

  if (!fileName || !Number.isFinite(size) || size <= 0 || size > maxSize) {
    return NextResponse.json({ error: "Invalid file size." }, { status: 400 });
  }
  if (
    kind === "audio" &&
    (!extension || !AUDIO_EXTENSIONS.includes(extension as (typeof AUDIO_EXTENSIONS)[number]))
  ) {
    return NextResponse.json({ error: "Unsupported audio type." }, { status: 400 });
  }
  if (
    kind === "cover" &&
    !["image/jpeg", "image/png", "image/webp"].includes(contentType)
  ) {
    return NextResponse.json({ error: "Unsupported cover type." }, { status: 400 });
  }

  const key = createStorageKey(kind, fileName);
  const uploadUrl = await createPresignedUploadUrl(key, contentType, size);
  return NextResponse.json({ key, uploadUrl });
}
