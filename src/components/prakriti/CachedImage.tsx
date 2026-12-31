import React, { useEffect, useState } from 'react';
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
 * Renders responsive WebP images with zero re-load flash on scroll or tab switch,
 * automatically injecting SEO width, height, srcset, sizes, title, and JPEG fallback.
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
  const [loaded, setLoaded] = useState<boolean>(() => isImageDecoded(src));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    setLoaded(isImageDecoded(src));
  }, [src]);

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
      {!loaded && (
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
          src={seoMeta?.fallbackJpg ?? src}
          alt={resolvedAlt}
          title={resolvedTitle}
          width={seoMeta?.image_width}
          height={seoMeta?.image_height}
          sizes={seoMeta?.srcSet ? sizes : undefined}
          referrerPolicy="no-referrer"
          loading={priority || loaded ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'auto'}
          onLoad={() => {
            markImageDecoded(src);
            setLoaded(true);
          }}
          onError={() => setFailed(true)}
          style={style}
          className={`${className} ${
            loaded ? 'opacity-100' : 'opacity-0 transition-opacity duration-200'
          }`}
        />
      </picture>
    </div>
  );
};
