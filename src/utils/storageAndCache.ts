import { useEffect, useState } from 'react';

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
// In-memory decoded-image registry + background preloader
// Prevents flicker, skeletons, or re-loading when scrolling or switching tabs.
// ---------------------------------------------------------------------------
const decodedUrls = new Set<string>();
const inflightUrls = new Map<string, Promise<void>>();

export function isImageDecoded(src: string): boolean {
  return decodedUrls.has(src);
}

export function markImageDecoded(src: string): void {
  if (src) decodedUrls.add(src);
}

export function preloadImage(src: string): Promise<void> {
  if (!src || decodedUrls.has(src)) return Promise.resolve();
  const existing = inflightUrls.get(src);
  if (existing) return existing;

  const p = new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      decodedUrls.add(src);
      inflightUrls.delete(src);
      resolve();
    };
    img.onerror = () => {
      inflightUrls.delete(src);
      resolve();
    };
    img.src = src;
    if (img.complete && img.naturalWidth > 0) {
      decodedUrls.add(src);
      inflightUrls.delete(src);
      resolve();
    }
  });

  inflightUrls.set(src, p);
  return p;
}

let preloadedOnce = false;

/** Warm up all provided image URLs once during idle time so scrolling never reloads */
export function preloadImageBatchOnce(urls: string[]): void {
  if (preloadedOnce || typeof window === 'undefined') return;
  preloadedOnce = true;

  const unique = Array.from(new Set(urls.filter(Boolean)));
  const run = () => {
    unique.forEach((url) => {
      void preloadImage(url);
    });
  };

  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof w.requestIdleCallback === 'function') {
    w.requestIdleCallback(run, { timeout: 600 });
  } else {
    globalThis.setTimeout(run, 120);
  }
}
