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
  // Juventus exception: the supplied crest is near-black and disappears on the
  // dark UCL background, so render that one artwork light.
  const light = src.includes("juventus");
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`ucl-crest shrink-0 object-contain ${light ? "ucl-crest-light" : ""} ${
        glow ? "ucl-crest-glow" : ""
      }`}
    />
  );
}
