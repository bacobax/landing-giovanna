import type { ImageRecord } from "./store-utils";
import {
  VIDEOS_FOLDER,
  deleteVideoAsset,
  mp4VideoUrl,
  replaceVideoBuffer,
  uploadVideoBuffer,
  type CloudinaryAsset,
} from "./cloudinary";

type StorageFields = Pick<ImageRecord, "src" | "storage" | "public_id" | "version">;

const toFields = (asset: CloudinaryAsset): StorageFields => ({
  src: asset.secure_url,
  storage: "cloudinary",
  public_id: asset.public_id,
  version: asset.version,
});

const publicIdOf = (video: ImageRecord): string => {
  if (!video.public_id) throw new Error(`Video ${video.id} has no Cloudinary public_id`);
  return video.public_id;
};

const isBrowserFormat = (name: string) => /\.(mp4|webm)$/i.test(name);

// Non-mp4/webm uploads (e.g. iPhone .mov) are played through a derived mp4. Generating it
// on the first view returns a 200 without Range support, which Safari refuses to play,
// so it is created up front (async, since large videos can't be transcoded synchronously).
const mp4Eager = (filename: string) =>
  isBrowserFormat(filename) ? {} : { eager: [{ format: "mp4" }], eager_async: true };

export const uploadNewVideo = async (buffer: Buffer, filename: string): Promise<StorageFields> =>
  toFields(
    await uploadVideoBuffer(buffer, {
      folder: VIDEOS_FOLDER,
      use_filename: true,
      unique_filename: true,
      overwrite: false,
      filename_override: filename,
      ...mp4Eager(filename),
    }),
  );

/**
 * URL the player is redirected to. Cloudinary serves Range requests itself.
 * mp4/webm originals are served as uploaded; anything else (e.g. .mov) is delivered as mp4.
 */
export const videoPlaybackUrl = (video: ImageRecord): string => {
  if (isBrowserFormat(video.src)) return video.src;
  return mp4VideoUrl(publicIdOf(video), video.version);
};

/** Replaces the file in place (same public_id); Cloudinary bumps the version, so src changes. */
export const replaceVideo = async (
  video: ImageRecord,
  buffer: Buffer,
  filename: string,
): Promise<StorageFields> =>
  toFields(await replaceVideoBuffer(publicIdOf(video), buffer, mp4Eager(filename)));

export const removeVideo = (video: ImageRecord): Promise<void> => deleteVideoAsset(publicIdOf(video));
