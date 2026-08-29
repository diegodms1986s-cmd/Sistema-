export function FastImage({ src, alt }: { src: string; alt: string }) {
  if (!src) {
    return <div className="cover-ph" aria-hidden="true" />;
  }
  return (
    <img
      className="cover-thumb"
      src={src}
      alt={alt}
      width={400}
      height={400}
      loading="lazy"
      decoding="async"
    />
  );
}
