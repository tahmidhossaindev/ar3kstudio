/**
 * Unified media renderer supporting both images and MP4/WebM video clips,
 * with drag/context-menu save protections and portrait-safe object framing.
 */
export default function MediaFrame({
  media,
  src,
  alt = '',
  type,
  className = '',
  imgClassName = 'w-full h-full object-cover object-[50%_22%]',
  autoPlay = true,
  controls = false,
}) {
  const resolvedSrc = media?.src ?? src;
  const resolvedAlt = media?.alt ?? alt;
  const resolvedType =
    media?.type ??
    type ??
    (/\.(mp4|webm|mov)(\?.*)?$/i.test(resolvedSrc || '') ? 'video' : 'image');

  const objectPosStyle = media?.objectPosition
    ? { objectPosition: media.objectPosition }
    : undefined;

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className={`relative overflow-hidden bg-[#150F09] select-none ${className}`}
    >
      {resolvedType === 'video' ? (
        <video
          src={resolvedSrc}
          className={imgClassName}
          style={objectPosStyle}
          autoPlay={autoPlay}
          loop
          muted
          playsInline
          controls={controls}
          controlsList="nodownload"
          disablePictureInPicture
          onContextMenu={(e) => e.preventDefault()}
        />
      ) : (
        <img
          src={resolvedSrc}
          alt={resolvedAlt}
          loading="lazy"
          draggable={false}
          onContextMenu={(e) => e.preventDefault()}
          className={imgClassName}
          style={objectPosStyle}
        />
      )}
    </div>
  );
}
