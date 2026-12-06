import path from "path";
import sharp from "sharp";
import type { ImageRecord } from "./store-utils";
import {
  GALLERY_FOLDER,
  deleteImageAsset,
  replaceImageBuffer,
  uploadImageBuffer,
  type CloudinaryAsset,
} from "./cloudinary";

/** Resize to 1200px wide and recompress, keeping png/webp and turning everything else into jpeg. */
export const compressImage = async (buffer: Buffer, filename: string): Promise<Buffer> => {
  const ext = path.extname(filename).toLowerCase();
  const img = sharp(buffer).resize({ width: 1200 });
  if (ext === ".png") return img.png({ quality: 80 }).toBuffer();
  if (ext === ".webp") return img.webp({ quality: 80 }).toBuffer();
  return img.jpeg({ quality: 80 }).toBuffer();
};

type StorageFields = Pick<ImageRecord, "src" | "storage" | "public_id" | "version">;

const toFields = (asset: CloudinaryAsset): StorageFields => ({
  src: asset.secure_url,
  storage: "cloudinary",
  public_id: asset.public_id,
  version: asset.version,
});

const uploadToGallery = async (compressed: Buffer, filename: string) =>
  toFields(
    await uploadImageBuffer(compressed, {
      folder: GALLERY_FOLDER,
      use_filename: true,
      unique_filename: true,
      overwrite: false,
      filename_override: filename,
    }),
  );

export const uploadNewImage = async (buffer: Buffer, filename: string): Promise<StorageFields> =>
  uploadToGallery(await compressImage(buffer, filename), filename);

export const readImage = async (image: ImageRecord): Promise<{ body: Buffer; contentType: string }> => {
  const res = await fetch(image.src);
  if (!res.ok) throw new Error(`Cloudinary fetch failed: ${res.status}`);
  return {
    body: Buffer.from(await res.arrayBuffer()),
    contentType: res.headers.get("content-type") ?? "image/jpeg",
  };
};

/** Replaces the file in place. Cloudinary bumps the version, so src changes and must be saved. */
export const replaceImage = async (
  image: ImageRecord,
  buffer: Buffer,
  filename: string,
): Promise<StorageFields> => {
  const compressed = await compressImage(buffer, filename);
  if (!image.public_id) return uploadToGallery(compressed, filename);
  return toFields(await replaceImageBuffer(image.public_id, compressed));
};

export const removeImage = async (image: ImageRecord): Promise<void> => {
  if (image.public_id) await deleteImageAsset(image.public_id);
};
