interface BrandMarkProps {
  className?: string;
  tone?: 'orange' | 'light';
}

/**
 * Exact transparent crop of the real BOLD Furniture chair-inside-O emblem
 * extracted from the brand artwork for razor-sharp rendering in the header
 * and showroom map marker.
 */
export function BrandMark({
  className = 'w-7 h-7',
  tone = 'orange',
}: BrandMarkProps) {
  const src =
    tone === 'light'
      ? '/assets/catalogue/bold-icon-white.png'
      : '/assets/catalogue/bold-icon-orange.png';

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      decoding="async"
      className={`${className} object-contain select-none pointer-events-none`}
    />
  );
}
