import { type MouseEvent, type PointerEvent, useRef, useState } from 'react';
import { ArrowDownToLine, ExternalLink, Loader2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useSiteStore } from '../store/siteStore';

export function CatalogueSection() {
  const { lang, t } = useLanguage();
  const { data, trackCatalogueDownload, trackCataloguePreview } = useSiteStore();
  const catalogue = data.mainCatalogue;
  const bookRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: -4, ry: -10, sheenX: 35, sheenY: 25 });
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (downloading) return;
    trackCatalogueDownload('main');
    setDownloading(true);
    try {
      const response = await fetch(catalogue.pdfUrl);
      if (!response.ok) throw new Error('Download failed');
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('pdf')) throw new Error('Invalid PDF response');
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = catalogue.downloadFileName || 'BOLD-Furniture-Catalogue-2027.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 10_000);
    } catch {
      const fallback = document.createElement('a');
      fallback.href = catalogue.pdfUrl;
      fallback.target = '_blank';
      fallback.rel = 'noopener noreferrer';
      document.body.appendChild(fallback);
      fallback.click();
      document.body.removeChild(fallback);
    } finally {
      setDownloading(false);
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const el = bookRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const ry = (px - 0.5) * 24;
    const rx = (0.5 - py) * 16;

    setTilt({
      rx,
      ry,
      sheenX: px * 100,
      sheenY: py * 100,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: -4, ry: -10, sheenX: 35, sheenY: 25 });
  };

  return (
    <section
      id="catalogue"
      className="relative scroll-mt-14 overflow-x-clip overflow-y-hidden bg-[#ECE5D8] dark:bg-[#1A1816] py-16 sm:py-32 lg:py-40 border-b border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 transition-colors duration-300"
    >
      {/* Quiet diagonal sunlight wash */}
      <div
        className="pointer-events-none absolute -top-20 left-[18%] h-[145%] w-[38%] opacity-35 dark:opacity-15"
        style={{
          background:
            'linear-gradient(108deg, transparent 10%, rgba(234, 91, 12, 0.25) 50%, transparent 90%)',
          transform: 'rotate(-16deg)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-14 lg:gap-12 items-center">
          {/* Left: 3D-tilting hardcover catalogue using the real Catalogue 2027 cover */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div
              ref={bookRef}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              className="relative py-5 sm:py-8 px-4 sm:px-10 cursor-grab active:cursor-grabbing"
              style={{ perspective: '1300px' }}
            >
              {/* Grounded soft showroom floor shadow */}
              <div
                className="pointer-events-none mx-auto absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 w-[78%] h-10 rounded-full blur-2xl"
                style={{
                  background: 'rgba(0, 0, 0, 0.34)',
                  transform: `translateX(calc(-50% + ${-tilt.ry * 0.6}px))`,
                  transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                aria-hidden="true"
              />

              {/* 3D Monograph Book */}
              <div
                className="relative w-[min(260px,74vw)] sm:w-[340px] md:w-[370px] aspect-[3/4] will-change-transform"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                {/* Spine edge */}
                <div
                  className="absolute inset-y-0 left-0 w-7 origin-left bg-[#6B2208]"
                  style={{
                    transform: 'rotateY(-90deg)',
                    boxShadow: 'inset -6px 0 14px rgba(0,0,0,0.32)',
                  }}
                  aria-hidden="true"
                />

                {/* Front cover image straight from page 1 of BOLD Furniture Catalogue 2027 PDF */}
                <div
                  className="relative w-full h-full bg-[#6B2208] overflow-hidden"
                  style={{
                    boxShadow:
                      '0 28px 60px -22px rgba(26, 18, 12, 0.48), inset 4px 0 12px rgba(0, 0, 0, 0.18)',
                  }}
                >
                  <img
                    src={catalogue.coverImage}
                    alt={t.catalogue.coverAlt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover select-none pointer-events-none"
                  />

                  {/* Pointer-tracking sunlight sheen */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: `radial-gradient(circle at ${tilt.sheenX}% ${tilt.sheenY}%, rgba(255, 248, 236, 0.24) 0%, rgba(255, 248, 236, 0.05) 34%, transparent 65%)`,
                      transition: 'background 180ms ease-out',
                    }}
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Editorial copy + Real PDF download & view buttons */}
          <div className="lg:col-span-6 lg:pl-8 max-w-xl mx-auto lg:mx-0 text-center lg:text-left">
            <p className="font-geo text-[11px] font-medium tracking-[0.28em] sm:tracking-[0.32em] uppercase text-[#6B2208] dark:text-[#F2813C] mb-3 sm:mb-4">
              {lang === 'am' ? t.catalogue.eyebrow : catalogue.eyebrow}
            </p>
            <h2 className="font-display text-[clamp(1.85rem,4.6vw,3.8rem)] font-normal leading-[1.08] sm:leading-[1.06] text-[#1A1A1A] dark:text-[#F4EFE5]">
              {lang === 'am' ? t.catalogue.title : catalogue.title}
            </h2>
            <p className="mt-4 sm:mt-6 font-geo text-[15px] sm:text-lg leading-relaxed text-[#544B43] dark:text-[#C5BAA8]">
              {lang === 'am' ? t.catalogue.body : catalogue.body}
            </p>

            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center lg:justify-start gap-3 sm:gap-4">
              <a
                href={catalogue.pdfUrl}
                download={catalogue.downloadFileName}
                onClick={handleDownload}
                aria-busy={downloading}
                className="group inline-flex w-full sm:w-auto items-center justify-center gap-3 bg-[#1A1A1A] dark:bg-[#EA5B0C] px-6 sm:px-8 py-4 font-geo text-xs font-medium tracking-[0.2em] sm:tracking-[0.22em] uppercase text-[#F4EFE5] transition-all duration-300 ease-out hover:bg-[#EA5B0C] dark:hover:bg-[#6B2208] active:scale-[0.99] whitespace-nowrap min-h-[50px]"
              >
                {downloading ? (
                  <Loader2 className="w-4 h-4 shrink-0 animate-spin" strokeWidth={1.75} />
                ) : (
                  <ArrowDownToLine className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                )}
                <span>
                  {downloading
                    ? 'Downloading...'
                    : lang === 'am'
                    ? t.catalogue.downloadBtn
                    : catalogue.downloadLabel}
                </span>
              </a>

              <a
                href={catalogue.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackCataloguePreview('main')}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 border border-[#1A1A1A]/25 dark:border-[#F4EFE5]/25 px-6 py-4 font-geo text-xs font-medium tracking-[0.2em] uppercase text-[#1A1A1A] dark:text-[#F4EFE5] transition-colors duration-200 hover:border-[#EA5B0C] hover:text-[#EA5B0C] whitespace-nowrap min-h-[50px]"
              >
                <span>{lang === 'am' ? t.catalogue.previewBtn : catalogue.previewLabel}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
