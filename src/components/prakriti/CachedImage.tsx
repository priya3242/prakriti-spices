import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Leaf } from 'lucide-react';
import { getImageSeoBySrc, type ImageSeoRecord } from '../../data/imageSeoCatalog';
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

const MAX_RETRIES = 2;

function getPlaceholderTone(category?: ImageSeoRecord['category']): string {
  switch (category) {
    case 'black_turmeric':
      return 'from-[#E8E2D7] via-[#D8D3CA] to-[#EFE8DB]';
    case 'cultivation':
    case 'agriculture':
      return 'from-[#E4E7D7] via-[#D5DBC8] to-[#EDE8DA]';
    case 'hero':
      return 'from-[#F1E4C9] via-[#E8D5B0] to-[#F5ECDA]';
    case 'story_illustration':
      return 'from-[#EEE3CC] via-[#E3D5B9] to-[#F3EBD8]';
    default:
      return 'from-[#F3EAD7] via-[#EAE0C8] to-[#F6EFE1]';
  }
}

/**
 * Zero-lag responsive WebP image renderer built for flaky & slow mobile internet:
 * - Instant color-matched botanical placeholder tone (no jarring blank white box)
 * - Synchronous browser-cache detection (useLayoutEffect) prevents flicker on repeat renders
 * - Priority/hero images paint immediately with zero fade delay
 * - Automatic transient retry with backoff + online-reconnect recovery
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
  const [retryCount, setRetryCount] = useState(0);
  const [failed, setFailed] = useState(false);

  useLayoutEffect(() => {
    setFailed(false);
    setRetryCount(0);
    const imgEl = imgRef.current;
    if (priority || isImageDecoded(src) || (imgEl && imgEl.complete && imgEl.naturalWidth > 0)) {
      markImageDecoded(src);
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src, priority]);

  // Auto-retry when a flaky connection drops and comes back online
  useEffect(() => {
    if (!failed || typeof window === 'undefined') return;
    const onOnline = () => {
      setFailed(false);
      setRetryCount((n) => n + 1);
    };
    window.addEventListener('online', onOnline, { once: true });
    return () => window.removeEventListener('online', onOnline);
  }, [failed]);

  const handleImageError = () => {
    if (retryCount < MAX_RETRIES) {
      const delayMs = retryCount === 0 ? 700 : 1800;
      window.setTimeout(() => {
        setRetryCount((n) => n + 1);
      }, delayMs);
    } else {
      setFailed(true);
    }
  };

  const resolvedAlt = decorative ? '' : alt || seoMeta?.alt_text || '';
  const resolvedTitle = decorative ? undefined : title || seoMeta?.image_title;
  const toneClass = getPlaceholderTone(seoMeta?.category);
  const retrySuffix = retryCount > 0 ? `?r=${retryCount}` : '';

  if (failed) {
    return (
      <div
        role={decorative ? undefined : 'img'}
        aria-label={decorative ? undefined : resolvedAlt}
        aria-hidden={decorative ? true : undefined}
        className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${toneClass} px-3 text-center text-[#5D5A4F]`}
      >
        <Leaf className="h-5 w-5 text-[#6E4F33] mb-1" aria-hidden="true" />
        {!decorative && (
          <span className="text-[11px] leading-tight line-clamp-2">{resolvedAlt}</span>
        )}
      </div>
    );
  }

  return (
    <div className={`relative h-full w-full overflow-hidden bg-gradient-to-br ${toneClass}`}>
      <picture className="block h-full w-full">
        {seoMeta?.srcSet && (
          <source
            type="image/webp"
            srcSet={
              retrySuffix
                ? seoMeta.srcSet
                    .split(',')
                    .map((entry) => {
                      const parts = entry.trim().split(/\s+/);
                      return parts.length === 2
                        ? `${parts[0]}${retrySuffix} ${parts[1]}`
                        : entry.trim();
                    })
                    .join(', ')
                : seoMeta.srcSet
            }
            sizes={sizes}
          />
        )}
        <img
          ref={imgRef}
          src={`${seoMeta?.fallbackJpg ?? src}${retrySuffix}`}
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
          onError={handleImageError}
          style={style}
          className={`${className} ${
            priority || loaded ? 'opacity-100' : 'opacity-0 transition-opacity duration-150'
          }`}
        />
      </picture>
    </div>
  );
};
