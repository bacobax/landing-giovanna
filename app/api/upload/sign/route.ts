import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { signUpload } from "@/lib/cloudinary";
import { getImageById, getVideoById } from "@/lib/store-utils";

/**
 * Signs a direct browser → Cloudinary upload.
 * Body: { kind: "image" | "video", filename: string, replaceId?: string }
 */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const kind = body.kind === "video" ? "video" : body.kind === "image" ? "image" : null;
  const filename = typeof body.filename === "string" ? body.filename : "";
  if (!kind) return NextResponse.json({ error: "Invalid kind" }, { status: 400 });

  let replacePublicId: string | undefined;
  if (typeof body.replaceId === "string") {
    const record = kind === "image" ? await getImageById(body.replaceId) : await getVideoById(body.replaceId);
    if (!record) return NextResponse.json({ error: "Media not found" }, { status: 404 });
    replacePublicId = record.public_id;
  }

  try {
    return NextResponse.json(signUpload({ kind, filename, replacePublicId }));
  } catch (err) {
    console.error("Failed to sign upload", err);
    return NextResponse.json({ error: "Upload not configured" }, { status: 500 });
  }
}
