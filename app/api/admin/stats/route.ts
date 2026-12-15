import { isAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Song } from "@/models/Song";
import { NextResponse } from "next/server";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  await connectDB();
  const [songs, storage] = await Promise.all([
    Song.countDocuments(),
    Song.aggregate([{ $group: { _id: null, bytes: { $sum: "$size" } } }]),
  ]);
  return NextResponse.json({ songs, bytes: storage[0]?.bytes ?? 0 });
}
