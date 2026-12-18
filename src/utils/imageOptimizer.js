/**
 * Browser-side DSLR photo optimizer.
 * Resizes images to at most 2048px on the longest side, bakes EXIF orientation
 * upright via createImageBitmap, and encodes crisp Q90 JPEG under ~500 KB.
 */

export function sanitizeImageFilename(originalName, existingSet = new Set()) {
  const rawBase = (originalName || 'photo')
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'photo';

  let candidate = `${rawBase}.JPG`;
  let counter = 2;
  const lowerExisting = new Set(Array.from(existingSet, (s) => s.toLowerCase()));
  while (lowerExisting.has(candidate.toLowerCase())) {
    candidate = `${rawBase}_${counter}.JPG`;
    counter += 1;
  }
  return candidate;
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const idx = result.indexOf(',');
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read optimized image.'));
    reader.readAsDataURL(blob);
  });
}

async function decodeUprightImage(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close?.(),
      };
    } catch {
      // Fallback below for browsers without imageOrientation option support
    }
  }

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        source: img,
        width: img.naturalWidth,
        height: img.naturalHeight,
        cleanup: () => URL.revokeObjectURL(url),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Could not decode ${file.name}`));
    };
    img.src = url;
  });
}

export async function optimizePhotoForWeb(file, existingFilenames = [], maxEdge = 2048, quality = 0.9) {
  const decoded = await decodeUprightImage(file);
  try {
    const { source, width, height } = decoded;
    const scale = Math.min(1, maxEdge / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, 0, 0, targetW, targetH);

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (out) => (out ? resolve(out) : reject(new Error('Canvas JPEG export failed'))),
        'image/jpeg',
        quality
      );
    });

    const base64 = await blobToBase64(blob);
    const previewUrl = URL.createObjectURL(blob);
    const ratio = Number((targetW / targetH).toFixed(2));
    const filename = sanitizeImageFilename(file.name, new Set(existingFilenames));

    return {
      filename,
      ratio,
      width: targetW,
      height: targetH,
      origBytes: file.size,
      optimizedBytes: blob.size,
      base64,
      previewUrl,
    };
  } finally {
    decoded.cleanup();
  }
}
