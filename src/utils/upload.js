import { mediaAPI } from "../services/api";
import { messageOf } from "./messages";
import { t } from "./i18n";

const MAX_SIDE = 1600;
const MAX_BYTES = 4 * 1024 * 1024;

/**
 * Makes a picture small enough to send. Drawing it again also removes hidden
 * details, such as the place where a phone took the photo.
 */
const shrink = async (file) => {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  canvas.getContext("2d").drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  // JPEG has no transparency. Browsers that cannot write WebP give PNG instead.
  const type = file.type === "image/jpeg" ? "image/jpeg" : "image/webp";
  return new Promise((resolve) => canvas.toBlob(resolve, type, 0.85));
};

/** Uploads a picture and returns its address. The error message can be shown. */
export const uploadPicture = async (file) => {
  let blob;
  try {
    blob = await shrink(file);
  } catch {
    throw new Error(t("এই ফাইলটি ছবি হিসেবে খোলা যায়নি। JPG, PNG বা WebP দিন।", "This file could not be opened as a picture. Use JPG, PNG or WebP."));
  }
  if (!blob || blob.size > MAX_BYTES) throw new Error(t("ছবিটি অনেক বড়। ছোট একটি ছবি দিন।", "The picture is too large. Choose a smaller one."));
  try {
    return (await mediaAPI.upload(blob)).data.url;
  } catch (err) {
    throw new Error(messageOf(err, t("ছবি আপলোড হয়নি। আবার চেষ্টা করুন।", "The picture was not uploaded. Please try again.")), {
      cause: err,
    });
  }
};
