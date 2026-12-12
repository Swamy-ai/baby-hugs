// Unsigned uploads to the store's Cloudinary account (same preset the old admin used).
const CLOUD_NAME = "lakshmiswamy";
const UPLOAD_PRESET = "imageupload";
const MAX_BYTES = 10 * 1024 * 1024;

export async function uploadImage(file) {
  if (!file.type.startsWith("image/")) throw new Error(`${file.name} is not an image`);
  if (file.size > MAX_BYTES) throw new Error(`${file.name} is larger than 10 MB`);
  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", UPLOAD_PRESET);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, { method: "POST", body });
  if (!res.ok) throw new Error(`Upload failed for ${file.name} (${res.status})`);
  const data = await res.json();
  return data.secure_url;
}
