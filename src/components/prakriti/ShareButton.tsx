import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Share2, X } from 'lucide-react';

interface ShareButtonProps {
  title?: string;
  text?: string;
  url?: string;
  compact?: boolean;
}

export const ShareButton: React.FC<ShareButtonProps> = ({
  title = 'Prakriti Spices — Kerala Turmeric & Botanicals',
  text = 'Pure Kerala turmeric, rare black turmeric KH-2, and clean small-batch spices.',
  url,
  compact = true,
}) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : 'https://prakritispices.in/');

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const handleTrigger = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text, url: shareUrl });
        return;
      } catch {
        // User cancelled native share or browser refused -> fallback to popover
      }
    }
    setOpen((v) => !v);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${text} ${shareUrl}`)}`;
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`;
  const xHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => void handleTrigger()}
        aria-label="Share link"
        aria-expanded={open}
        className={
          compact
            ? 'inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-full sm:border sm:border-[#D8C9AE] sm:bg-[#F5EFE0] text-[#263A1B] hover:bg-[#EDE3CE]/70 transition-colors cursor-pointer'
            : 'inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#D8C9AE] bg-[#FBF7EE] px-4 py-2 text-[13px] font-medium text-[#263A1B] hover:bg-[#F3EAD7] transition-colors cursor-pointer'
        }
      >
        <Share2 className={compact ? 'h-[18px] w-[18px] sm:h-4 sm:w-4' : 'h-4 w-4'} aria-hidden="true" />
        {!compact && <span>Share</span>}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 z-50 w-60 rounded-xl border border-[#D8C9AE] bg-[#FBF7EE] shadow-[0_12px_28px_rgba(38,58,27,0.14)] p-3">
          <div className="flex items-center justify-between border-b border-[#E2D5BE] pb-2 mb-2.5">
            <span className="font-editorial text-[1.05rem] font-semibold text-[#263A1B]">
              Share Link
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close share menu"
              className="text-[#6E685B] hover:text-[#263A1B] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-1.5 text-[13px]">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex min-h-[38px] items-center rounded-lg px-3 font-medium text-[#263A1B] hover:bg-[#F3EAD7] transition-colors"
            >
              WhatsApp
            </a>
            <a
              href={telegramHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex min-h-[38px] items-center rounded-lg px-3 font-medium text-[#263A1B] hover:bg-[#F3EAD7] transition-colors"
            >
              Telegram
            </a>
            <a
              href={xHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex min-h-[38px] items-center rounded-lg px-3 font-medium text-[#263A1B] hover:bg-[#F3EAD7] transition-colors"
            >
              X / Twitter
            </a>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="flex min-h-[38px] w-full items-center justify-between rounded-lg bg-[#263A1B] px-3 font-medium text-[#FBF7EE] hover:bg-[#324A24] transition-colors cursor-pointer"
            >
              <span>{copied ? 'Copied for Instagram!' : 'Copy for Instagram'}</span>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
          <p className="mt-2 text-[11px] leading-[1.35] text-[#6E685B]">
            Paste the copied link into Instagram DMs, bio, or Stories to show the hero preview.
          </p>
        </div>
      )}
    </div>
  );
};
