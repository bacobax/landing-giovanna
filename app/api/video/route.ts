import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { v4 as uuidv4 } from "uuid";
import { authOptions } from "@/lib/auth";
import { verifyUploadedAsset } from "@/lib/cloudinary";
import { addVideo, getVideos } from "@/lib/store-utils";

export async function GET(req: NextRequest) {
  const includeAll = req.nextUrl.searchParams.get("all") === "1";
  const videos = await getVideos(includeAll);
  return NextResponse.json(videos);
}

/**
 * Registers a video the browser already uploaded to Cloudinary (see /api/upload/sign).
 * Body (JSON): { public_id, title, description, year, alt, show_reel, reel_only }
 */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  let asset;
  try {
    asset = await verifyUploadedAsset(body.public_id, "video");
  } catch (err) {
    console.error("Rejected video asset", err);
    return NextResponse.json({ error: "Invalid upload" }, { status: 400 });
  }

  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const id = uuidv4();
  await addVideo({
    id,
    src: asset.secure_url,
    storage: "cloudinary",
    public_id: asset.public_id,
    version: asset.version,
    alt: str(body.alt),
    title: str(body.title),
    description: str(body.description),
    medium: "video",
    year: str(body.year) || new Date().getFullYear().toString(),
    show_reel: body.show_reel === true,
    reel_only: body.reel_only === true,
  });
  return NextResponse.json({ success: true, fileId: id });
}
