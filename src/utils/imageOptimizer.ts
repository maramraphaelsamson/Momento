/**
 * High-performance client-side image optimizer for bulk event photo uploads.
 * Downscales ultra-large DSLR/smartphone photos (10MB-40MB) to high-definition
 * 2200px JPEG files (typically 400KB-1.2MB), maintaining crisp facial features
 * for AI vector detection while drastically speeding up network uploads.
 */

export interface OptimizationProgress {
  current: number;
  total: number;
  currentFileName: string;
}

export async function optimizeImageFile(
  file: File,
  maxDimension: number = 2200,
  quality: number = 0.86
): Promise<File> {
  // If not an image or is SVG/GIF, return as-is
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml" || file.type === "image/gif") {
    return file;
  }

  // If already under 1MB and small, skip canvas processing
  if (file.size < 900 * 1024) {
    return file;
  }

  return new Promise((resolve) => {
    let settled = false;
    const safeResolve = (resFile: File) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(resFile);
      }
    };

    // 4-second decode safety timeout
    const timer = setTimeout(() => {
      safeResolve(file);
    }, 4000);

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        URL.revokeObjectURL(objectUrl);
        const { width, height } = img;

        let targetWidth = width;
        let targetHeight = height;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            targetWidth = maxDimension;
            targetHeight = Math.round((height * maxDimension) / width);
          } else {
            targetHeight = maxDimension;
            targetWidth = Math.round((width * maxDimension) / height);
          }
        }

        // If dimensions didn't shrink and original is moderately sized, keep original
        if (targetWidth === width && targetHeight === height && file.size < 2 * 1024 * 1024) {
          return safeResolve(file);
        }

        const canvas = document.createElement("canvas");
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          return safeResolve(file);
        }

        // High quality smoothing
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              return safeResolve(file);
            }

            // Generate clean filename
            const originalName = file.name;
            const cleanName = originalName.replace(/\.[^/.]+$/, "") + ".jpg";
            const optimizedFile = new File([blob], cleanName, {
              type: "image/jpeg",
              lastModified: file.lastModified || Date.now(),
            });

            // Only use optimized if it's actually smaller
            if (optimizedFile.size < file.size) {
              safeResolve(optimizedFile);
            } else {
              safeResolve(file);
            }
          },
          "image/jpeg",
          quality
        );
      } catch (err) {
        safeResolve(file);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      safeResolve(file);
    };

    img.src = objectUrl;
  });
}

export async function optimizeImageBatch(
  files: File[],
  onProgress?: (progress: OptimizationProgress) => void
): Promise<File[]> {
  const optimizedFiles: File[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (onProgress) {
      onProgress({
        current: i + 1,
        total: files.length,
        currentFileName: file.name,
      });
    }

    try {
      const optimized = await optimizeImageFile(file);
      optimizedFiles.push(optimized);
    } catch {
      optimizedFiles.push(file);
    }
  }

  return optimizedFiles;
}
