import { useEffect, useState } from 'react';
import { getImageSeoBySrc } from '../data/imageSeoCatalog';

const STORAGE_PREFIX = 'prakriti_spices_v1_';

/** Read a JSON value safely from localStorage with fallback */
export function loadSaved<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/** Write a JSON value safely to localStorage */
export function saveValue<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode restrictions cleanly
  }
}

/** React state hook automatically synced to localStorage */
export function usePersistentState<T>(
  key: string,
  initialValue: T
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => loadSaved<T>(key, initialValue));

  useEffect(() => {
    saveValue<T>(key, state);
  }, [key, state]);

  return [state, setState];
}

// ---------------------------------------------------------------------------
// Fast responsive decoded-image registry & bandwidth-aware background warmer
// - Picks ONLY the matching srcSet width for the current screen × DPR
// - Respects Data Saver & slow 2G connections
// - Throttles warm-up to 2 concurrent requests so the hero always wins
// ---------------------------------------------------------------------------
const decodedUrls = new Set<string>();
const inflightUrls = new Map<string, Promise<void>>();

export function isImageDecoded(src: string): boolean {
  return decodedUrls.has(src);
}

export function markImageDecoded(src: string): void {
  if (src) decodedUrls.add(src);
}

function shouldSkipBackgroundPreload(): boolean {
  if (typeof navigator === 'undefined') return true;
  const conn = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g';
}

/** Pick the smallest srcSet candidate that satisfies target viewport pixel width */
export function pickOptimalSrcFromSet(srcSet: string, targetCssWidth: number): string | null {
  if (!srcSet) return null;
  const dpr =
    typeof window !== 'undefined' ? Math.min(Math.max(window.devicePixelRatio || 1, 1), 2) : 1;
  const neededPx = Math.max(160, Math.round(targetCssWidth * dpr));

  const candidates = srcSet
    .split(',')
    .map((part) => part.trim().split(/\s+/))
    .map(([url, desc]) => ({
      url,
      width: desc && desc.endsWith('w') ? Number.parseInt(desc, 10) : Number.POSITIVE_INFINITY,
    }))
    .filter((c) => Boolean(c.url))
    .sort((a, b) => a.width - b.width);

  if (candidates.length === 0) return null;
  return (candidates.find((c) => c.width >= neededPx) ?? candidates[candidates.length - 1]).url;
}

function resolveWarmUrl(src: string, targetCssWidth: number): string {
  const meta = getImageSeoBySrc(src);
  if (meta?.srcSet) {
    return pickOptimalSrcFromSet(meta.srcSet, targetCssWidth) ?? src;
  }
  return src;
}

export function preloadImage(src: string, targetCssWidth?: number): Promise<void> {
  if (!src || decodedUrls.has(src)) return Promise.resolve();
  const targetUrl =
    typeof targetCssWidth === 'number' ? resolveWarmUrl(src, targetCssWidth) : src;
  if (decodedUrls.has(targetUrl)) return Promise.resolve();

  const existing = inflightUrls.get(targetUrl);
  if (existing) return existing;

  const p = new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      decodedUrls.add(src);
      decodedUrls.add(targetUrl);
      inflightUrls.delete(targetUrl);
      if (typeof img.decode === 'function') {
        img.decode().catch(() => undefined).finally(() => resolve());
      } else {
        resolve();
      }
    };
    img.onerror = () => {
      inflightUrls.delete(targetUrl);
      resolve();
    };
    img.src = targetUrl;
    if (img.complete && img.naturalWidth > 0) {
      decodedUrls.add(src);
      decodedUrls.add(targetUrl);
      inflightUrls.delete(targetUrl);
      resolve();
    }
  });

  inflightUrls.set(targetUrl, p);
  return p;
}

let preloadedOnce = false;

/** Warm a small, viewport-sized batch during idle time (max 2 concurrent) */
export function preloadImageBatchOnce(urls: string[], targetCssWidth = 360): void {
  if (preloadedOnce || typeof window === 'undefined' || shouldSkipBackgroundPreload()) return;
  preloadedOnce = true;

  const unique = Array.from(new Set(urls.filter(Boolean)));
  const runQueue = () => {
    let idx = 0;
    const worker = async () => {
      while (idx < unique.length) {
        const nextUrl = unique[idx];
        idx += 1;
        await preloadImage(nextUrl, targetCssWidth);
      }
    };
    void Promise.all([worker(), worker()]);
  };

  const schedule = () => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (typeof w.requestIdleCallback === 'function') {
      w.requestIdleCallback(runQueue, { timeout: 1200 });
    } else {
      globalThis.setTimeout(runQueue, 250);
    }
  };

  if (document.readyState === 'complete') {
    schedule();
  } else {
    window.addEventListener('load', schedule, { once: true });
  }
}

/** Warm a single adjacent/upcoming image at viewport-matched width without blocking UI */
export function warmResponsiveImage(src: string, targetCssWidth: number): void {
  if (typeof window === 'undefined' || shouldSkipBackgroundPreload() || !src) return;
  void preloadImage(src, targetCssWidth);
}
