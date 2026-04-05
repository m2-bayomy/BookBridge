'use client';

import { useEffect, useState } from 'react';
import { Expand, X } from 'lucide-react';

type ImageLightboxProps = {
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
  caption?: string | null;
};

export function ImageLightbox({ src, alt, className = '', imageClassName = '', caption = null }: ImageLightboxProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`group relative block w-full overflow-hidden ${className}`}
        aria-label={`Open image: ${alt}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          className={`h-full w-full object-cover transition duration-500 group-hover:scale-[1.02] ${imageClassName}`}
        />
        <span className="pointer-events-none absolute inset-x-4 bottom-4 inline-flex w-fit items-center gap-2 rounded-full bg-slate-950/72 px-3 py-2 text-xs font-semibold text-white opacity-0 shadow-lg transition group-hover:opacity-100">
          <Expand className="h-3.5 w-3.5" /> Open photo
        </span>
      </button>

      {isOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/88 p-4 sm:p-8" role="dialog" aria-modal="true">
          <button type="button" className="absolute inset-0 cursor-default" onClick={() => setIsOpen(false)} aria-label="Close image preview" />
          <div className="relative z-10 w-full max-w-5xl">
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/14 bg-white/10 text-white backdrop-blur"
                aria-label="Close image preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-hidden rounded-[28px] border border-white/12 bg-black/40 shadow-2xl backdrop-blur">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={alt} className="max-h-[78vh] w-full object-contain bg-black/20" />
            </div>
            {caption ? <p className="mt-3 text-center text-sm text-white/74">{caption}</p> : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
