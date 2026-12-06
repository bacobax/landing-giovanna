import { NextRequest, NextResponse } from "next/server";
import { getImages } from "@/lib/store-utils";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { addImage } from "@/lib/store-utils";
import { v4 as uuidv4 } from "uuid";
import { uploadNewImage } from "@/lib/image-storage";

export async function GET(req: NextRequest) {
  const includeAll = req.nextUrl.searchParams.get("all") === "1";
  const images = await getImages(includeAll);
  return NextResponse.json(images);
}

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // Parse multipart form data
    const formData = await req.formData();
    const file = formData.get('file');
    if (!file || typeof file === 'string') return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });

    const id = uuidv4();
    const alt = (formData.get('alt') as string) || file.name;
    const title = (formData.get('title') as string) || file.name;
    const description = (formData.get('description') as string) || file.name;
    const medium = (formData.get('medium') as string) || file.name;
    const year = (formData.get('year') as string) || file.name;
    const showReel = formData.get('show_reel') === 'true';
    const reelOnly = formData.get('reel_only') === 'true';

    const buffer = Buffer.from(await file.arrayBuffer());
    let stored;
    try {
      stored = await uploadNewImage(buffer, file.name);
    } catch (err) {
      console.error("Image upload failed", err);
      return NextResponse.json({ error: "Failed to upload image" }, { status: 500 });
    }

    await addImage({
      id,
      ...stored,
      alt,
      title,
      description,
      medium,
      year,
      show_reel: showReel,
      reel_only: reelOnly,
    });
    return NextResponse.json({ success: true, fileId: id });
}