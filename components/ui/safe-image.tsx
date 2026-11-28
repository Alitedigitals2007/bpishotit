"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

type SafeImageProps = Omit<ImageProps, "onError"> & {
  fallbackLabel?: string;
};

export function SafeImage({ fallbackLabel = "Image", alt, ...props }: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const remote = typeof props.src === "string" && props.src.startsWith("http");

  if (failed) {
    return (
      <div className="safe-image-fallback" role="img" aria-label={alt || fallbackLabel}>
        <span>{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <Image
      {...props}
      alt={alt}
      unoptimized={remote}
      onError={() => setFailed(true)}
    />
  );
}
