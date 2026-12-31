import React, { useLayoutEffect, useRef, useState } from 'react';
import { Leaf } from 'lucide-react';
import { getImageSeoBySrc } from '../../data/imageSeoCatalog';
import { isImageDecoded, markImageDecoded } from '../../utils/storageAndCache';

interface CachedImageProps {
  src: string;
  alt: string;
  title?: string;
  sizes?: string;
  decorative?: boolean;
  className?: string;
  style?: React.CSSProperties;
  priority?: boolean;
}

/**
 * High-speed responsive WebP image renderer:
 * - Synchronous cache detection (useLayoutEffect) prevents skeleton flashes on cached assets
 * - Priority/hero images paint immediately without opacity fade delay
 * - Off-screen lazy images use fetchPriority="low" + async decoding so the hero wins the network
 */
export const CachedImage: React.FC<CachedImageProps> = ({
  src,
  alt,
  title,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  decorative = false,
  className = 'h-full w-full object-cover object-center',
  style,
  priority = false,
}) => {
  const seoMeta = getImageSeoBySrc(src);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState<boolean>(() => priority || isImageDecoded(src));
  const [failed, setFailed] = useState(false);

  useLayoutEffect(() => {
    setFailed(false);
    const imgEl = imgRef.current;
    if (priority || isImageDecoded(src) || (imgEl && imgEl.complete && imgEl.naturalWidth > 0)) {
      markImageDecoded(src);
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src, priority]);

  const resolvedAlt = decorative ? '' : alt || seoMeta?.alt_text || '';
  const resolvedTitle = decorative ? undefined : title || seoMeta?.image_title;

  if (failed) {
    return (
      <div
        role={decorative ? undefined : 'img'}
        aria-label={decorative ? undefined : resolvedAlt}
        aria-hidden={decorative ? true : undefined}
        className="flex h-full w-full flex-col items-center justify-center bg-[#EFE5D0] px-3 text-center text-[#5D5A4F]"
      >
        <Leaf className="h-5 w-5 text-[#6E4F33] mb-1" aria-hidden="true" />
        {!decorative && (
          <span className="text-[11px] leading-tight line-clamp-2">{resolvedAlt}</span>
        )}
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#EFE5D0]">
      {!loaded && !priority && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#F3EAD7] via-[#EBE0C8] to-[#F6EFE1]"
        />
      )}
      <picture className="block h-full w-full">
        {seoMeta?.srcSet && (
          <source type="image/webp" srcSet={seoMeta.srcSet} sizes={sizes} />
        )}
        <img
          ref={imgRef}
          src={seoMeta?.fallbackJpg ?? src}
          alt={resolvedAlt}
          title={resolvedTitle}
          width={seoMeta?.image_width}
          height={seoMeta?.image_height}
          sizes={seoMeta?.srcSet ? sizes : undefined}
          referrerPolicy="no-referrer"
          loading={priority || loaded ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'low'}
          onLoad={() => {
            markImageDecoded(src);
            setLoaded(true);
          }}
          onError={() => setFailed(true)}
          style={style}
          className={`${className} ${
            priority || loaded ? 'opacity-100' : 'opacity-0 transition-opacity duration-150'
          }`}
        />
      </picture>
    </div>
  );
};
