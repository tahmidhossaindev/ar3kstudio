import { useState } from 'react';

export const DEFAULT_COVER_CROP = { top: 0, right: 0, bottom: 0, left: 0 };

export function normalizeCoverCrop(crop) {
  const clamp = (v, min, max) => Math.max(min, Math.min(max, Number(v) || 0));
  let top = clamp(crop?.top, 0, 45);
  let bottom = clamp(crop?.bottom, 0, 45);
  let left = clamp(crop?.left, 0, 45);
  let right = clamp(crop?.right, 0, 45);

  if (left + right > 80) right = 80 - left;
  if (top + bottom > 80) bottom = 80 - top;

  return { top, right, bottom, left };
}

/**
 * Renders an image inside a fixed aspect-ratio frame using exact 4-direction
 * percentage crop trims (top, right, bottom, left) with zero stretching or bars.
 */
export default function CoverCropImage({
  src,
  alt = '',
  crop,
  containerAspect = 0.8,
  initialRatio = 1,
  fallbackObjectPosition = '50% 20%',
  imgClassName = '',
}) {
  const [naturalRatio, setNaturalRatio] = useState(initialRatio || 1);
  const { top, right, bottom, left } = normalizeCoverCrop(crop);

  const hasCrop = top > 0 || right > 0 || bottom > 0 || left > 0;
  if (!hasCrop) {
    return (
      <div
        onContextMenu={(e) => e.preventDefault()}
        className="relative w-full h-full overflow-hidden bg-[#150F09] select-none"
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          onContextMenu={(e) => e.preventDefault()}
          onLoad={(e) => {
            const { naturalWidth, naturalHeight } = e.currentTarget;
            if (naturalWidth && naturalHeight) {
              setNaturalRatio(naturalWidth / naturalHeight);
            }
          }}
          className={`w-full h-full object-cover ${imgClassName}`}
          style={{ objectPosition: fallbackObjectPosition }}
        />
      </div>
    );
  }

  const u = (100 - left - right) / 100;
  const v = (100 - top - bottom) / 100;
  const rImg = naturalRatio || initialRatio || 1;
  const rCrop = rImg * (u / v);

  let fullW;
  let fullH;
  if (rCrop >= containerAspect) {
    // Cropped region is wider than container: match height of cropped region to container height
    fullH = 100 / v;
    fullW = fullH * (rImg / containerAspect);
  } else {
    // Cropped region is taller than container: match width of cropped region to container width
    fullW = 100 / u;
    fullH = fullW * (containerAspect / rImg);
  }

  const cx = (left + (100 - right)) / 2 / 100;
  const cy = (top + (100 - bottom)) / 2 / 100;

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className="relative w-full h-full overflow-hidden bg-[#150F09] select-none"
    >
      <div className={`relative w-full h-full ${imgClassName}`}>
        <img
          src={src}
          alt={alt}
          draggable={false}
          onContextMenu={(e) => e.preventDefault()}
          onLoad={(e) => {
            const { naturalWidth, naturalHeight } = e.currentTarget;
            if (naturalWidth && naturalHeight) {
              setNaturalRatio(naturalWidth / naturalHeight);
            }
          }}
          className="max-w-none max-h-none absolute"
          style={{
            width: `${fullW}%`,
            height: `${fullH}%`,
            left: `calc(50% - ${fullW * cx}%)`,
            top: `calc(50% - ${fullH * cy}%)`,
          }}
        />
      </div>
    </div>
  );
}
