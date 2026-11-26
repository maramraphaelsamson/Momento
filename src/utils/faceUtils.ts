import JSZip from "jszip";

/**
 * Calculates CSS percentage coordinates for a normalized bounding box [ymin, xmin, ymax, xmax]
 */
export function getBBoxStyles(bbox: [number, number, number, number]) {
  const [ymin, xmin, ymax, xmax] = bbox;
  const top = `${Math.max(0, ymin * 100).toFixed(2)}%`;
  const left = `${Math.max(0, xmin * 100).toFixed(2)}%`;
  const width = `${Math.min(100, (xmax - xmin) * 100).toFixed(2)}%`;
  const height = `${Math.min(100, (ymax - ymin) * 100).toFixed(2)}%`;

  return {
    top,
    left,
    width,
    height,
  };
}

/**
 * Creates a crop style for avatar previews using object-position and transform
 */
export function getAvatarCropStyle(bbox: [number, number, number, number]) {
  const [ymin, xmin, ymax, xmax] = bbox;
  const centerX = ((xmin + xmax) / 2) * 100;
  const centerY = ((ymin + ymax) / 2) * 100;
  
  return {
    objectPosition: `${centerX}% ${centerY}%`,
  };
}

/**
 * Downloads a single photo
 */
export async function downloadPhoto(url: string, filename: string) {
  try {
    const response = await fetch(url, { mode: "cors" });
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = filename || "photo.jpg";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
  } catch {
    // Fallback: direct window open if cross-origin blocked
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.download = filename || "photo.jpg";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

/**
 * Downloads multiple photos as a single ZIP archive
 */
export async function downloadPhotosAsZip(
  photos: { url: string; filename: string }[],
  zipName: string,
  onProgress?: (progressPercent: number) => void
) {
  const zip = new JSZip();
  let completed = 0;

  for (let i = 0; i < photos.length; i++) {
    const photo = photos[i];
    try {
      const resp = await fetch(photo.url, { mode: "cors" });
      const blob = await resp.blob();
      const safeName = photo.filename || `Photo_${i + 1}.jpg`;
      zip.file(safeName, blob);
    } catch (e) {
      console.warn(`Could not fetch photo for ZIP: ${photo.url}`, e);
    }
    completed++;
    if (onProgress) {
      onProgress(Math.round((completed / photos.length) * 80));
    }
  }

  const content = await zip.generateAsync({ type: "blob" }, (metadata) => {
    if (onProgress) {
      onProgress(80 + Math.round(metadata.percent * 0.2));
    }
  });

  const blobUrl = window.URL.createObjectURL(content);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = zipName.endsWith(".zip") ? zipName : `${zipName}.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(blobUrl);
}
