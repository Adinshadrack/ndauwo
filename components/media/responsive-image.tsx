import Image, { ImageProps } from "next/image";

type ResponsiveImageProps = Omit<ImageProps, "alt"> & {
  /**
   * Required, not optional: every image either describes its content or is
   * explicitly decorative with "".
   */
  alt: string;
  className?: string;
};

export function ResponsiveImage({
  className = "",
  alt,
  ...props
}: ResponsiveImageProps) {
  return (
    <Image
      {...props}
      alt={alt}
      className={`object-cover ${className}`}
    />
  );
}
