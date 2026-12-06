import type { ImageRecord } from "./store-utils";
import { deleteVideoAsset, mp4VideoUrl } from "./cloudinary";

// Uploads happen directly from the browser to Cloudinary (see lib/upload-client.ts and
// /api/upload/sign). Non-mp4/webm files get an mp4 created up front (eager) at upload time.

const publicIdOf = (video: ImageRecord): string => {
  if (!video.public_id) throw new Error(`Video ${video.id} has no Cloudinary public_id`);
  return video.public_id;
};

const isBrowserFormat = (name: string) => /\.(mp4|webm)$/i.test(name);

/**
 * URL the player is redirected to. Cloudinary serves Range requests itself.
 * mp4/webm originals are served as uploaded; anything else (e.g. .mov) is delivered as mp4.
 */
export const videoPlaybackUrl = (video: ImageRecord): string => {
  if (isBrowserFormat(video.src)) return video.src;
  return mp4VideoUrl(publicIdOf(video), video.version);
};

export const removeVideo = (video: ImageRecord): Promise<void> => deleteVideoAsset(publicIdOf(video));
