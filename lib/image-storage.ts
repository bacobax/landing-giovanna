import type { ImageRecord } from "./store-utils";
import { deleteImageAsset } from "./cloudinary";

// Uploads happen directly from the browser to Cloudinary (see lib/upload-client.ts and
// /api/upload/sign); resizing/recompression is a Cloudinary incoming transformation.

export const removeImage = async (image: ImageRecord): Promise<void> => {
  if (image.public_id) await deleteImageAsset(image.public_id);
};
