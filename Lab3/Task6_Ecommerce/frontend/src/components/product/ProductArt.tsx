import type { ReactNode } from 'react';
import type { ProductArtKind } from '../../data/productContent';

interface ProductArtProps {
  kind: ProductArtKind;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

function getArtwork(kind: ProductArtKind): ReactNode {
  switch (kind) {
    case 'headphones':
      return (
        <>
          <path d="M38 72V60a42 42 0 0 1 84 0v12" />
          <rect x="28" y="62" width="20" height="34" rx="9" fill="currentColor" stroke="none" opacity="0.9" />
          <rect x="112" y="62" width="20" height="34" rx="9" fill="currentColor" stroke="none" opacity="0.9" />
          <path d="M48 72a10 10 0 0 1 10 10v6" opacity="0.35" />
        </>
      );
    case 'watch':
      return (
        <>
          <rect x="56" y="38" width="48" height="54" rx="14" />
          <path d="M66 38V24h28v14M66 92v14h28V92" />
          <rect x="68" y="54" width="24" height="20" rx="4" opacity="0.45" />
          <path d="M80 58v6l4 3" />
        </>
      );
    case 'shoes':
      return (
        <>
          <path d="M34 82c8-4 16-10 22-18l6-9 12 6c6 3 13 4 20 5l18 2c7 1 12 6 12 13v6H34z" />
          <path d="M34 87h82" opacity="0.4" />
          <path d="m65 64 10 5M73 58l11 6" />
        </>
      );
    case 'backpack':
      return (
        <>
          <path d="M60 44V36a20 20 0 0 1 40 0v8" />
          <rect x="46" y="42" width="68" height="62" rx="16" />
          <rect x="62" y="70" width="36" height="20" rx="6" opacity="0.5" />
          <path d="M46 58h68" opacity="0.35" />
        </>
      );
    case 'sunglasses':
      return (
        <>
          <path d="M36 58c0-8 6-12 16-12h10c6 0 10 4 10 10s-5 10-12 10H48c-7 0-12-3-12-8z" />
          <path d="M124 58c0-8-6-12-16-12h-10c-6 0-10 4-10 10s5 10 12 10h12c7 0 12-3 12-8z" />
          <path d="M72 54h16M36 52l-12-6M124 52l12-6" />
        </>
      );
    case 'lamp':
      return (
        <>
          <path d="M58 46h44l14 36H44z" />
          <path d="M80 82v22M62 104h36" />
          <path d="M66 56h28" opacity="0.4" />
        </>
      );
    default:
      return (
        <>
          <path d="M48 42h64v58H48z" />
          <path d="M48 62h64M68 42V32h24v10" />
        </>
      );
  }
}

export function ProductArt({ kind, size = 'md', className }: ProductArtProps) {
  return (
    <div
      className={`product-art product-art--${kind} product-art--${size}${className ? ` ${className}` : ''}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 160 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {getArtwork(kind)}
      </svg>
    </div>
  );
}
