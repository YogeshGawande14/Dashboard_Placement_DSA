const MAX_PROFILE_IMAGE_DATA_URL_LENGTH = 1_200_000;
const MAX_PROFILE_IMAGE_SIDE = 512;

/** Compress a user-selected image in the browser before storing its data URL. */
export async function compressProfileImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file.");
  const bitmap = await createImageBitmap(file);
  try {
    const longestSide = Math.max(bitmap.width, bitmap.height);
    const scale = Math.min(1, MAX_PROFILE_IMAGE_SIDE / longestSide);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This browser couldn't prepare the image.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    let dataUrl = canvas.toDataURL("image/webp", 0.78);
    if (!dataUrl.startsWith("data:image/webp")) {
      dataUrl = canvas.toDataURL("image/jpeg", 0.76);
    }
    if (dataUrl.length > MAX_PROFILE_IMAGE_DATA_URL_LENGTH) {
      throw new Error("This image is still too large after compression. Choose a smaller image.");
    }
    return dataUrl;
  } finally {
    bitmap.close();
  }
}