import { v2 as cloudinary, type UploadApiOptions, type UploadApiResponse } from "cloudinary";

// Same Cloudinary setup as portfolio_v22 (lib/cloudinary.ts there).
export const GALLERY_FOLDER = "landing-giovanna/gallery";
export const VIDEOS_FOLDER = "landing-giovanna/videos";

type ResourceType = "image" | "video";

let configured = false;

const ensureConfigured = () => {
  if (configured) return;
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary environment variables are not fully configured");
  }
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
  configured = true;
};

export type CloudinaryAsset = {
  public_id: string;
  version: number;
  secure_url: string;
  format: string;
};

const toAsset = (res: UploadApiResponse): CloudinaryAsset => ({
  public_id: res.public_id,
  version: res.version,
  secure_url: res.secure_url,
  format: res.format,
});

// Videos go through the chunked uploader (6 MB parts) so files above the 100 MB
// single-request limit still upload; images use a plain upload stream.
const VIDEO_CHUNK_SIZE = 6_000_000;

const uploadBuffer = (
  buffer: Buffer,
  resourceType: ResourceType,
  options: UploadApiOptions = {},
): Promise<CloudinaryAsset> => {
  ensureConfigured();
  return new Promise((resolve, reject) => {
    const opts: UploadApiOptions = { resource_type: resourceType, ...options };
    const callback = (error?: unknown, result?: UploadApiResponse) => {
      if (error) return reject(error);
      if (!result) return reject(new Error("Cloudinary upload failed: empty response"));
      resolve(toAsset(result));
    };
    const stream =
      resourceType === "video"
        ? cloudinary.uploader.upload_chunked_stream({ chunk_size: VIDEO_CHUNK_SIZE, ...opts }, callback)
        : cloudinary.uploader.upload_stream(opts, callback);
    stream.on("error", reject);
    stream.end(buffer);
  });
};

const deleteAsset = async (publicId: string, resourceType: ResourceType) => {
  ensureConfigured();
  // destroy() defaults to resource_type "image" and answers "not found" for a video id,
  // so the type must always be passed explicitly.
  const res = await cloudinary.uploader.destroy(publicId, { resource_type: resourceType, invalidate: true });
  if (res?.result !== "ok" && res?.result !== "not found") {
    throw new Error(`Cloudinary destroy failed: ${res?.result}`);
  }
};

export const uploadImageBuffer = (buffer: Buffer, options: UploadApiOptions = {}) =>
  uploadBuffer(buffer, "image", options);

/** Replaces the asset in place. Cloudinary bumps the version, so the URL changes. */
export const replaceImageBuffer = (publicId: string, buffer: Buffer) =>
  uploadImageBuffer(buffer, { public_id: publicId, overwrite: true, invalidate: true });

export const deleteImageAsset = (publicId: string) => deleteAsset(publicId, "image");

export const uploadVideoBuffer = (buffer: Buffer, options: UploadApiOptions = {}) =>
  uploadBuffer(buffer, "video", options);

/** Replaces the video in place. Cloudinary bumps the version, so the URL changes. */
export const replaceVideoBuffer = (publicId: string, buffer: Buffer, options: UploadApiOptions = {}) =>
  uploadVideoBuffer(buffer, { ...options, public_id: publicId, overwrite: true, invalidate: true });

export const deleteVideoAsset = (publicId: string) => deleteAsset(publicId, "video");

/** Delivery URL for a stored video, transcoded to mp4 by Cloudinary (the players declare video/mp4). */
export const mp4VideoUrl = (publicId: string, version?: number) => {
  ensureConfigured();
  return cloudinary.url(publicId, { resource_type: "video", format: "mp4", version, secure: true });
};
