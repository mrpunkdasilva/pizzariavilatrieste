'use client';

import { useEffect, useRef, useState } from 'react';

interface Props {
  webp: string;
  jpg: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
}

export function MenuMedia({
  webp,
  jpg,
  alt,
  width,
  height,
  className = '',
  priority = false,
}: Props) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (imgRef.current?.complete) {
      setLoaded(true);
    }
  }, []);

  return (
    <picture className={`media-skeleton ${loaded ? 'is-loaded' : ''} ${className}`}>
      <source srcSet={webp} type="image/webp" />
      <img
        ref={imgRef}
        src={jpg}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
      />
    </picture>
  );
}
