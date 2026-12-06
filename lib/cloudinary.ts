import { v2 as cloudinary } from "cloudinary";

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

const deleteAsset = async (publicId: string, resourceType: ResourceType) => {
  ensureConfigured();
  // destroy() defaults to resource_type "image" and answers "not found" for a video id,
  // so the type must always be passed explicitly.
  const res = await cloudinary.uploader.destroy(publicId, { resource_type: resourceType, invalidate: true });
  if (res?.result !== "ok" && res?.result !== "not found") {
    throw new Error(`Cloudinary destroy failed: ${res?.result}`);
  }
};

export const deleteImageAsset = (publicId: string) => deleteAsset(publicId, "image");

export const deleteVideoAsset = (publicId: string) => deleteAsset(publicId, "video");

// ---------------------------------------------------------------------------
// Direct (browser → Cloudinary) uploads.
// Vercel functions accept at most 4.5 MB per request, so files never pass through
// our API: the server only signs the upload parameters and later stores the result.
// ---------------------------------------------------------------------------

/** Long side cap and recompression applied by Cloudinary on arrival (replaces the old sharp step). */
const IMAGE_INCOMING_TRANSFORMATION = "c_limit,w_2000,h_2000/q_auto:good";

/** Formats browsers can't show (iPhone HEIC, TIFF…) are stored as jpg. */
const needsJpg = (filename: string) => /\.(heic|heif|tif|tiff|avif|bmp)$/i.test(filename);
const isBrowserVideo = (filename: string) => /\.(mp4|webm)$/i.test(filename);

/**
 * Signed whitelist of accepted formats: Cloudinary checks the real file and refuses
 * anything else (pdf, svg, zip…), whatever the browser claims.
 */
const ALLOWED_FORMATS: Record<ResourceType, string> = {
  image: "jpg,png,webp,gif,heic,heif,avif,tiff,bmp",
  video: "mp4,mov,webm",
};

export type SignedUpload = {
  url: string;
  apiKey: string;
  params: Record<string, string | number | boolean>;
  signature: string;
};

export const signUpload = ({
  kind,
  filename,
  replacePublicId,
}: {
  kind: ResourceType;
  filename: string;
  /** When set, the upload overwrites this asset (same public_id, new version). */
  replacePublicId?: string;
}): SignedUpload => {
  ensureConfigured();
  const { cloud_name, api_key, api_secret } = cloudinary.config();

  const params: Record<string, string | number | boolean> = {
    timestamp: Math.round(Date.now() / 1000),
    allowed_formats: ALLOWED_FORMATS[kind],
  };
  if (replacePublicId) {
    params.public_id = replacePublicId;
    params.overwrite = true;
    params.invalidate = true;
  } else {
    params.folder = kind === "image" ? GALLERY_FOLDER : VIDEOS_FOLDER;
  }
  if (kind === "image") {
    params.transformation = IMAGE_INCOMING_TRANSFORMATION;
    if (needsJpg(filename)) params.format = "jpg";
  } else if (!isBrowserVideo(filename)) {
    // e.g. iPhone .mov: create the mp4 up front, Safari can't play one generated on first view.
    params.eager = "f_mp4";
    params.eager_async = true;
  }

  return {
    url: `https://api.cloudinary.com/v1_1/${cloud_name}/${kind}/upload`,
    apiKey: api_key!,
    params,
    signature: cloudinary.utils.api_sign_request(params, api_secret!),
  };
};

/**
 * Checks that an asset reported by the browser really is one of ours, then reads its
 * details back from Cloudinary (never trust the client's url/version).
 */
export const verifyUploadedAsset = async (
  publicId: unknown,
  kind: ResourceType,
  expectedPublicId?: string,
): Promise<CloudinaryAsset> => {
  ensureConfigured();
  if (typeof publicId !== "string") throw new Error("Missing public_id");
  const folder = kind === "image" ? GALLERY_FOLDER : VIDEOS_FOLDER;
  if (expectedPublicId ? publicId !== expectedPublicId : !publicId.startsWith(`${folder}/`)) {
    throw new Error("Unexpected public_id");
  }
  const res = await cloudinary.api.resource(publicId, { resource_type: kind });
  return { public_id: res.public_id, version: res.version, secure_url: res.secure_url, format: res.format };
};

/** Delivery URL for a stored video, transcoded to mp4 by Cloudinary (the players declare video/mp4). */
export const mp4VideoUrl = (publicId: string, version?: number) => {
  ensureConfigured();
  return cloudinary.url(publicId, { resource_type: "video", format: "mp4", version, secure: true });
};
