import { NextRequest, NextResponse } from "next/server";
import { getVideoById, updateVideo, deleteVideo } from "@/lib/store-utils";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { verifyUploadedAsset } from "@/lib/cloudinary";
import { removeVideo, videoPlaybackUrl } from "@/lib/video-storage";

type RouteContext = { params: Promise<{ fileid: string }> };

export async function GET(_: NextRequest, { params }: RouteContext) {
  const { fileid } = await params;
  const video = await getVideoById(fileid);
  if (!video) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }

  try {
    // The player follows the redirect and Cloudinary's CDN answers its Range requests.
    // Temporary + no-store, so a replaced video (new version, new URL) is picked up.
    const res = NextResponse.redirect(videoPlaybackUrl(video), 307);
    res.headers.set("Cache-Control", "no-store");
    return res;
  } catch (err) {
    console.error("Failed to resolve video URL", fileid, err);
    return NextResponse.json({ error: "Failed to fetch file" }, { status: 500 });
  }
}

export async function DELETE(_: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { fileid } = await params;
  const video = await getVideoById(fileid);
  if (!video) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }
  try {
    await removeVideo(video);
  } catch (err) {
    console.error("Failed to delete video file", fileid, err);
    return NextResponse.json({ error: "Failed to delete file" }, { status: 500 });
  }
  await deleteVideo(fileid);
  return NextResponse.json({ success: true });
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { fileid } = await params;
  const video = await getVideoById(fileid);
  if (!video) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }
  // The browser already uploaded the new file to Cloudinary (signed with replaceId,
  // overwriting the same public_id). Body (JSON): { public_id }
  const body = await request.json().catch(() => ({}));
  try {
    const asset = await verifyUploadedAsset(body.public_id, "video", video.public_id);
    await updateVideo({
      ...video,
      src: asset.secure_url,
      storage: "cloudinary",
      public_id: asset.public_id,
      version: asset.version,
    });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Failed to update video file", fileid, err);
    return NextResponse.json({ error: "Failed to update file" }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { fileid } = await params;
  const existing = await getVideoById(fileid);
  if (!existing) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }
  const body = await req.json();
  const updated = {
    ...existing,
    show_reel:
      typeof body.show_reel === "boolean" ? body.show_reel : existing.show_reel,
    reel_only:
      typeof body.reel_only === "boolean" ? body.reel_only : existing.reel_only,
    title: typeof body.title === "string" ? body.title : existing.title,
    description: typeof body.description === "string" ? body.description : existing.description,
    year: typeof body.year === "string" ? body.year : existing.year,
    alt: typeof body.alt === "string" ? body.alt : existing.alt,
  };
  await updateVideo(updated);
  return NextResponse.json({ success: true });
}
