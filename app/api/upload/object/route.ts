import { isAdmin } from "@/lib/auth";
import { MAX_AUDIO_BYTES, MAX_COVER_BYTES } from "@/lib/constants";
import { getB2Client } from "@/lib/b2";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const key = formData.get("key");
  if (!(file instanceof File) || typeof key !== "string") {
    return NextResponse.json({ error: "Missing upload file or storage key." }, { status: 400 });
  }
  const isAudio = key.startsWith("audio/");
  const isCover = key.startsWith("cover/");
  if (!isAudio && !isCover) {
    return NextResponse.json({ error: "Invalid storage key." }, { status: 400 });
  }
  const maxSize = isAudio ? MAX_AUDIO_BYTES : MAX_COVER_BYTES;
  if (file.size <= 0 || file.size > maxSize) {
    return NextResponse.json({ error: "File size is outside the allowed limit." }, { status: 400 });
  }

  try {
    await getB2Client().send(
      new PutObjectCommand({
        Bucket: process.env.B2_BUCKET_NAME,
        Key: key,
        ContentType: file.type || "application/octet-stream",
        ContentLength: file.size,
        Body: Buffer.from(await file.arrayBuffer()),
      }),
    );
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "B2 upload failed.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
