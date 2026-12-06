import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { verifyUploadedAsset } from "@/lib/cloudinary";
import { removeImage } from "@/lib/image-storage";
import { deleteImage, getImageById, updateImage } from "@/lib/store-utils";

type RouteContext = { params: Promise<{ fileid: string }> };

export async function GET(_: NextRequest, { params }: RouteContext) {
  const { fileid } = await params;
  const image = await getImageById(fileid);
  if (!image) {
    return NextResponse.json({ error: "Image not found" }, { status: 404 });
  }
  // Served straight from Cloudinary's CDN: proxying the bytes would hit Vercel's 4.5 MB response cap.
  // Temporary + no-store, so a replaced image (new version, new URL) is picked up.
  const res = NextResponse.redirect(image.src, 307);
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export async function DELETE(_: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { fileid } = await params;
  const image = await getImageById(fileid);
  if (!image) {
    return NextResponse.json({ error: "Image not found" }, { status: 404 });
  }
  try {
    await removeImage(image);
  } catch (err) {
    console.error("Failed to delete image file", fileid, err);
    return NextResponse.json({ error: "Failed to delete file" }, { status: 500 });
  }
  await deleteImage(fileid);
  return NextResponse.json({ success: true });
}

/**
 * Points the record at a file the browser already uploaded to Cloudinary
 * (signed with replaceId, so it overwrote the same public_id). Body (JSON): { public_id }
 */
export async function PUT(req: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { fileid } = await params;
  const image = await getImageById(fileid);
  if (!image) {
    return NextResponse.json({ error: "Image not found" }, { status: 404 });
  }
  const body = await req.json().catch(() => ({}));
  try {
    const asset = await verifyUploadedAsset(body.public_id, "image", image.public_id);
    await updateImage({
      ...image,
      src: asset.secure_url,
      storage: "cloudinary",
      public_id: asset.public_id,
      version: asset.version,
    });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Failed to update image file", fileid, err);
    return NextResponse.json({ error: "Failed to update file" }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { fileid } = await params;
  const existing = await getImageById(fileid);
  if (!existing) {
    return NextResponse.json({ error: "Image not found" }, { status: 404 });
  }
  const body = await req.json();
  const updated = {
    ...existing,
    show_reel: typeof body.show_reel === "boolean" ? body.show_reel : existing.show_reel,
    reel_only: typeof body.reel_only === "boolean" ? body.reel_only : existing.reel_only,
    title: typeof body.title === "string" ? body.title : existing.title,
    description: typeof body.description === "string" ? body.description : existing.description,
    year: typeof body.year === "string" ? body.year : existing.year,
    alt: typeof body.alt === "string" ? body.alt : existing.alt,
  };
  await updateImage(updated);
  return NextResponse.json({ success: true });
}
