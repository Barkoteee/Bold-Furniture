import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface LoaderProps {
  onComplete: () => void;
}

export function Loader({ onComplete }: LoaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (!visible) {
      onComplete();
      return;
    }

    const el = containerRef.current;
    if (!el) return;

    const ring = el.querySelector('.preload-arc') as SVGCircleElement | null;
    const symbol = el.querySelector('.preload-symbol-fill');

    const circumference = ring ? ring.getTotalLength() : 408;

    const tl = gsap.timeline({
      onComplete: () => {
        setVisible(false);
        onComplete();
      },
    });

    if (ring) {
      gsap.set(ring, {
        strokeDasharray: circumference,
        strokeDashoffset: circumference,
      });
      tl.to(
        ring,
        {
          strokeDashoffset: 0,
          duration: 1.75,
          ease: 'power2.inOut',
        },
        0.1
      );
    }

    if (symbol) {
      gsap.set(symbol, {
        clipPath: 'inset(100% 0% 0% 0%)',
        scale: 0.94,
      });
      tl.to(
        symbol,
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          duration: 1.62,
          ease: 'power2.inOut',
        },
        0.18
      );
    }

    tl.to(
      el,
      {
        clipPath: 'inset(0% 0% 100% 0%)',
        duration: 0.7,
        ease: 'power4.inOut',
      },
      2.05
    );

    return () => {
      tl.kill();
    };
  }, [visible, onComplete]);

  if (!visible) return null;

  return (
    <div
      ref={containerRef}
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-8 bg-[#F4EFE5] dark:bg-[#121110]"
      aria-label="Loading"
      role="status"
    >
      <div className="relative flex h-28 w-28 sm:h-40 sm:w-40 items-center justify-center">
        {/* Subtle circular loading ring around the symbol */}
        <svg
          viewBox="0 0 140 140"
          className="absolute inset-0 h-full w-full -rotate-90"
          aria-hidden="true"
        >
          <circle
            cx="70"
            cy="70"
            r="65"
            fill="none"
            stroke="#EA5B0C"
            strokeOpacity="0.16"
            strokeWidth="1.75"
          />
          <circle
            className="preload-arc"
            cx="70"
            cy="70"
            r="65"
            fill="none"
            stroke="#EA5B0C"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>

        {/* Faint base silhouette */}
        <img
          src="/assets/catalogue/bold-icon-orange.png"
          alt=""
          aria-hidden="true"
          decoding="sync"
          className="absolute h-14 w-14 sm:h-20 sm:w-20 object-contain opacity-18 select-none pointer-events-none"
        />

        {/* Animated orange fill reveal of the exact symbol */}
        <img
          src="/assets/catalogue/bold-icon-orange.png"
          alt="BOLD symbol"
          decoding="sync"
          className="preload-symbol-fill relative h-14 w-14 sm:h-20 sm:w-20 object-contain select-none pointer-events-none"
        />
      </div>
    </div>
  );
}
