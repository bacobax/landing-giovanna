import { NextRequest, NextResponse } from "next/server";
import { deleteImage, getImageById, updateImage } from "@/lib/store-utils";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { readImage, removeImage, replaceImage } from "@/lib/image-storage";

// @ts-expect-error: the normal type i wuld have assigned to params arg was recognized as type error by nextjs
export async function GET(_: NextRequest, { params }) {
  const { fileid } = await params;
  const image = await getImageById(fileid);
  if (!image) {
    return NextResponse.json({ error: "Image not found" }, { status: 404 });
  }

  try {
    const { body, contentType } = await readImage(image);
    return new NextResponse(body, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `inline; fileid="${fileid}"`,
      },
    });
  } catch (err) {
    console.error("Failed to fetch image", fileid, err);
    return NextResponse.json({ error: "Failed to fetch file" }, { status: 500 });
  }
}

// @ts-expect-error: the normal type I would have assigned to params arg was recognized as type error by nextjs
export async function DELETE(_: NextRequest, { params }) {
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

// @ts-expect-error: the normal type I would have assigned to params arg was recognized as type error by nextjs
export async function PUT(request: NextRequest, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { fileid } = await params;
  const image = await getImageById(fileid);
  if (!image) {
    return NextResponse.json({ error: "Image not found" }, { status: 404 });
  }
  const formData = await request.formData();
  const file = formData.get("file");
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  try {
    const stored = await replaceImage(image, buffer, file.name);
    await updateImage({ ...image, ...stored });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Failed to update image file", fileid, err);
    return NextResponse.json({ error: "Failed to update file" }, { status: 500 });
  }
}

// @ts-expect-error: the normal type I would have assigned to params arg was recognized as type error by nextjs
export async function PATCH(req: NextRequest, { params }) {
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
    show_reel:
      typeof body.show_reel === "boolean" ? body.show_reel : existing.show_reel,
    reel_only:
      typeof body.reel_only === "boolean" ? body.reel_only : existing.reel_only,
    title: typeof body.title === "string" ? body.title : existing.title,
    description: typeof body.description === "string" ? body.description : existing.description,
    year: typeof body.year === "string" ? body.year : existing.year,
    alt: typeof body.alt === "string" ? body.alt : existing.alt,
  };
  await updateImage(updated);
  return NextResponse.json({ success: true });
}