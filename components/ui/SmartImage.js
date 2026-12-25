"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils/cn";

/**
 * next/image wrapper with a graceful fallback. If the remote image fails to
 * load (or no src is provided), `fallback` is rendered instead so the layout
 * never shows a broken image. The parent must be positioned (e.g. relative)
 * when using the default `fill` behaviour.
 */
export function SmartImage({
  src,
  alt,
  fill = true,
  sizes,
  className,
  fallback,
  ...props
}) {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      fallback ?? (
        <div
          className={cn(
            "flex h-full w-full items-center justify-center bg-surface text-navy/40",
            className,
          )}
          role="img"
          aria-label={alt}
        />
      )
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      sizes={sizes}
      className={className}
      onError={() => setErrored(true)}
      {...props}
    />
  );
}
