export function Crest({
  src,
  alt,
  size = 18,
  glow = false,
}: {
  src: string;
  alt: string;
  size?: number;
  glow?: boolean;
}) {
  if (!src) return null;
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`ucl-crest shrink-0 object-contain ${glow ? "ucl-crest-glow" : ""}`}
    />
  );
}
