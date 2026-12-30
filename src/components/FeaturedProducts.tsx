import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, FileText, X } from 'lucide-react';
import {
  COLLECTION_GROUPS,
  FEATURED_PRODUCTS,
  type CollectionGroup,
  type ProductItem,
} from '../data/collection';
import { useLanguage } from '../i18n/LanguageContext';

gsap.registerPlugin(ScrollTrigger);

interface FeaturedProductsProps {
  onInquire: () => void;
  activeGroup: CollectionGroup;
  onGroupChange: (group: CollectionGroup) => void;
}

const STAGE_SHAPES = [
  'rounded-[108px_14px_108px_14px]',
  'rounded-[160px_160px_14px_14px]',
  'rounded-[14px_112px_14px_112px]',
  'rounded-[160px_28px_28px_160px]',
  'rounded-[14px_132px_14px_14px]',
  'rounded-[116px_116px_116px_18px]',
] as const;

const THUMB_SHAPES = [
  'rounded-[18px_3px_18px_3px]',
  'rounded-[22px_22px_3px_3px]',
  'rounded-[3px_18px_3px_18px]',
  'rounded-[22px_6px_6px_22px]',
  'rounded-[3px_22px_3px_3px]',
  'rounded-[20px_20px_20px_4px]',
] as const;

const MOBILE_CARD_SHAPES = [
  'rounded-[36px_6px_36px_6px]',
  'rounded-[48px_48px_6px_6px]',
  'rounded-[6px_38px_6px_38px]',
  'rounded-[48px_10px_10px_48px]',
  'rounded-[6px_44px_6px_6px]',
  'rounded-[38px_38px_38px_8px]',
] as const;

export function FeaturedProducts({
  onInquire,
  activeGroup,
  onGroupChange,
}: FeaturedProductsProps) {
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const stageImageRef = useRef<HTMLImageElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selected, setSelected] = useState<ProductItem | null>(null);

  const visibleProducts = useMemo(
    () => FEATURED_PRODUCTS.filter((p) => p.group === activeGroup),
    [activeGroup]
  );

  const activeGroupMeta = useMemo(
    () =>
      COLLECTION_GROUPS.find((g) => g.id === activeGroup) ??
      COLLECTION_GROUPS[0],
    [activeGroup]
  );

  // Reset highlighted index when collection category changes
  useEffect(() => {
    setActiveIndex(0);
  }, [activeGroup]);

  const activeProduct = visibleProducts[activeIndex] ?? visibleProducts[0];
  const activeCopy = activeProduct
    ? t.featured.items[activeProduct.id as keyof typeof t.featured.items]
    : undefined;
  const selectedCopy = selected
    ? t.featured.items[selected.id as keyof typeof t.featured.items]
    : null;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const mask = section.querySelector<HTMLElement>('.featured-stage-mask');
      if (mask) {
        gsap.fromTo(
          mask,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.0,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: mask,
              start: 'top 84%',
              once: true,
            },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  // Subtle cross-zoom settle whenever visitor selects a new piece or category
  useEffect(() => {
    const img = stageImageRef.current;
    if (!img) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    gsap.fromTo(
      img,
      { opacity: 0.45, scale: 1.04 },
      { opacity: 1, scale: 1, duration: 0.55, ease: 'power3.out', overwrite: 'auto' }
    );
  }, [activeIndex, activeGroup]);

  useEffect(() => {
    if (!selected) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [selected]);

  if (!activeProduct) return null;

  const isStageContain = activeProduct.imageFit === 'contain';

  return (
    <section
      id="featured"
      ref={sectionRef}
      className="relative bg-[#F4EFE5] dark:bg-[#121110] py-14 sm:py-24 lg:py-28 border-b border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Compact editorial header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-5 mb-6 sm:mb-9">
          <div className="max-w-xl">
            <p className="font-geo text-[11px] font-medium tracking-[0.28em] sm:tracking-[0.32em] uppercase text-[#6B2208] dark:text-[#F2813C] mb-2.5 sm:mb-3">
              {t.featured.eyebrow}
            </p>
            <h2 className="font-display text-[clamp(1.8rem,4vw,3.4rem)] font-normal leading-[1.08] sm:leading-[1.06] text-[#1A1A1A] dark:text-[#F4EFE5]">
              {t.featured.title}
            </h2>
          </div>
          <p className="font-geo text-[13.5px] sm:text-sm text-[#544B43] dark:text-[#C5BAA8] max-w-xs md:text-right">
            {t.featured.subtitle}
          </p>
        </div>

        {/* Hairline Category Tabs: Office · Public · School · Lab */}
        <div
          role="tablist"
          aria-label="Furniture collection categories"
          className="no-scrollbar flex items-center gap-6 sm:gap-10 overflow-x-auto border-b border-[#1A1A1A]/14 dark:border-[#F4EFE5]/14 mb-8 sm:mb-12"
        >
          {COLLECTION_GROUPS.map((group) => {
            const isSelected = group.id === activeGroup;
            const count = FEATURED_PRODUCTS.filter(
              (p) => p.group === group.id
            ).length;
            return (
              <button
                key={group.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                aria-controls={`collection-panel-${group.id}`}
                onClick={() => onGroupChange(group.id)}
                className={`relative shrink-0 inline-flex items-baseline gap-2.5 py-3.5 sm:py-4 min-h-[46px] font-geo text-xs sm:text-[13px] font-medium tracking-[0.2em] uppercase whitespace-nowrap cursor-pointer transition-colors duration-200 ${
                  isSelected
                    ? 'text-[#EA5B0C]'
                    : 'text-[#544B43] dark:text-[#C5BAA8] hover:text-[#1A1A1A] dark:hover:text-[#F4EFE5]'
                }`}
              >
                <span>{group.label}</span>
                <span
                  className={`text-[10px] tabular-nums tracking-[0.12em] ${
                    isSelected
                      ? 'text-[#EA5B0C]'
                      : 'text-[#544B43]/65 dark:text-[#C5BAA8]/55'
                  }`}
                >
                  {String(count).padStart(2, '0')}
                </span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-[2px] bg-[#EA5B0C] transition-transform duration-300 origin-left ${
                    isSelected ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Desktop & Tablet: Refined interactive split showcase */}
        <div
          id={`collection-panel-${activeGroup}`}
          role="tabpanel"
          className="hidden lg:grid lg:grid-cols-12 gap-12 xl:gap-16 items-start"
        >
          {/* Left: Compact active showcase photograph */}
          <div className="lg:col-span-6 xl:col-span-6 sticky top-24">
            <button
              type="button"
              onClick={() => setSelected(activeProduct)}
              className="group block w-full text-left cursor-pointer focus-visible:outline-offset-4"
            >
              <div className="relative pb-3 pr-3">
                {/* Offset hairline echo frame matching the sculpted image silhouette */}
                <div
                  className={`pointer-events-none absolute top-0 left-0 bottom-3 right-3 translate-x-2.5 translate-y-2.5 border border-[#EA5B0C]/45 dark:border-[#EA5B0C]/50 transition-[border-radius,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-3.5 group-hover:translate-y-3.5 ${
                    STAGE_SHAPES[activeIndex % STAGE_SHAPES.length]
                  }`}
                  aria-hidden="true"
                />

                <div
                  className={`featured-stage-mask relative w-full aspect-[16/11] overflow-hidden transition-[border-radius] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isStageContain
                      ? 'bg-[#FFFFFF]'
                      : 'bg-[#E3DAC9] dark:bg-[#221F1C]'
                  } ${STAGE_SHAPES[activeIndex % STAGE_SHAPES.length]}`}
                >
                  <img
                    ref={stageImageRef}
                    src={activeProduct.image}
                    alt={activeCopy ? activeCopy.alt : activeProduct.imageAlt}
                    decoding="async"
                    className={`w-full h-full transition-transform duration-700 ease-out group-hover:scale-[1.035] will-change-transform ${
                      isStageContain ? 'object-contain p-6' : 'object-cover'
                    }`}
                  />
                </div>
              </div>

              <div className="mt-5 flex items-baseline justify-between gap-6 border-t border-[#1A1A1A]/12 dark:border-[#F4EFE5]/14 pt-4">
                <div className="min-w-0">
                  <p className="font-geo text-[11px] tracking-[0.24em] uppercase text-[#6B2208] dark:text-[#F2813C]">
                    {activeProduct.modelCode ? `${activeProduct.modelCode} · ` : ''}
                    {activeCopy ? activeCopy.series : activeProduct.series} ·{' '}
                    {activeCopy ? activeCopy.category : activeProduct.category}
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl xl:text-[26px] font-normal text-[#1A1A1A] dark:text-[#F4EFE5] group-hover:text-[#EA5B0C] transition-colors">
                    {activeCopy ? activeCopy.name : activeProduct.name}
                  </h3>
                </div>

                <span className="inline-flex items-center gap-1.5 font-geo text-[11px] font-medium tracking-[0.22em] uppercase text-[#1A1A1A]/75 dark:text-[#F4EFE5]/75 group-hover:text-[#EA5B0C] transition-colors whitespace-nowrap shrink-0">
                  <span>{t.featured.viewDetails}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </span>
              </div>

              <p className="mt-2.5 font-geo text-sm leading-relaxed text-[#544B43] dark:text-[#C5BAA8] max-w-xl">
                {activeCopy ? activeCopy.summary : activeProduct.summary}
              </p>
            </button>
          </div>

          {/* Right: Sleek architectural hairline index list with crisp mini-thumbnails */}
          <div className="lg:col-span-6 xl:col-span-6">
            <div className="border-t border-[#1A1A1A]/14 dark:border-[#F4EFE5]/14">
              {visibleProducts.map((product, idx) => {
                const isActive = idx === activeIndex;
                const copy =
                  t.featured.items[product.id as keyof typeof t.featured.items];
                const isThumbContain = product.imageFit === 'contain';
                return (
                  <button
                    key={product.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onFocus={() => setActiveIndex(idx)}
                    onClick={() => {
                      setActiveIndex(idx);
                      setSelected(product);
                    }}
                    className={`group relative w-full py-4 sm:py-4.5 border-b border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 flex items-center gap-5 text-left transition-colors duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-[#ECE5D8]/65 dark:bg-[#1B1816]/85 px-4'
                        : 'hover:bg-[#ECE5D8]/40 dark:hover:bg-[#1B1816]/50 px-2'
                    }`}
                  >
                    {/* Active subtle indicator line */}
                    <span
                      className={`absolute left-0 top-0 bottom-0 w-[2px] bg-[#EA5B0C] transition-opacity duration-200 ${
                        isActive ? 'opacity-100' : 'opacity-0'
                      }`}
                      aria-hidden="true"
                    />

                    <span
                      className={`font-geo text-[11px] tracking-[0.2em] tabular-nums shrink-0 transition-colors ${
                        isActive
                          ? 'text-[#EA5B0C]'
                          : 'text-[#544B43]/75 dark:text-[#C5BAA8]/65'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    <div
                      className={`w-20 aspect-[4/3] overflow-hidden shrink-0 transition-[border-radius] duration-500 ${
                        isThumbContain
                          ? 'bg-[#FFFFFF]'
                          : 'bg-[#E3DAC9] dark:bg-[#221F1C]'
                      } ${THUMB_SHAPES[idx % THUMB_SHAPES.length]} ${
                        isActive
                          ? 'ring-1 ring-[#EA5B0C]/65 ring-offset-2 ring-offset-[#F4EFE5] dark:ring-offset-[#121110]'
                          : ''
                      }`}
                    >
                      <img
                        src={product.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className={`w-full h-full transition-transform duration-500 ease-out ${
                          isThumbContain ? 'object-contain p-1.5' : 'object-cover'
                        } ${isActive ? 'scale-[1.06]' : 'group-hover:scale-[1.05]'}`}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="font-geo text-[10px] tracking-[0.24em] uppercase text-[#6B2208] dark:text-[#F2813C]">
                        {product.modelCode
                          ? `${product.modelCode} · `
                          : ''}
                        {copy ? copy.category : product.category}
                      </p>
                      <h3
                        className={`mt-0.5 font-display text-xl xl:text-[22px] font-normal truncate transition-colors ${
                          isActive
                            ? 'text-[#EA5B0C]'
                            : 'text-[#1A1A1A] dark:text-[#F4EFE5] group-hover:text-[#EA5B0C]'
                        }`}
                      >
                        {copy ? copy.name : product.name}
                      </h3>
                    </div>

                    <ArrowUpRight
                      className={`w-4 h-4 shrink-0 transition-all duration-300 ${
                        isActive
                          ? 'text-[#EA5B0C] translate-x-0.5 -translate-y-0.5'
                          : 'text-[#1A1A1A]/35 dark:text-[#F4EFE5]/35 group-hover:text-[#EA5B0C]'
                      }`}
                      strokeWidth={1.6}
                    />
                  </button>
                );
              })}
            </div>

            {/* Source PDF catalogue link for the active category */}
            <div className="mt-6 flex items-center justify-between gap-4">
              <span className="font-geo text-[11px] tracking-[0.14em] text-[#544B43] dark:text-[#C5BAA8]">
                {activeGroupMeta.note}
              </span>
              <a
                href={activeGroupMeta.cataloguePdf}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-geo text-[11px] font-medium tracking-[0.2em] uppercase text-[#6B2208] dark:text-[#F2813C] hover:text-[#EA5B0C] transition-colors whitespace-nowrap shrink-0"
              >
                <FileText className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>{activeGroupMeta.catalogueLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </a>
            </div>
          </div>
        </div>

        {/* Mobile & Tablet: Compact 2-column editorial grid */}
        <div className="lg:hidden">
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:gap-x-6 sm:gap-y-8">
            {visibleProducts.map((product, idx) => {
              const copy =
                t.featured.items[product.id as keyof typeof t.featured.items];
              const isCardContain = product.imageFit === 'contain';
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setSelected(product);
                  }}
                  className="group block w-full text-left cursor-pointer"
                >
                  <div
                    className={`relative w-full aspect-[4/3] sm:aspect-[16/11] overflow-hidden ${
                      isCardContain
                        ? 'bg-[#FFFFFF]'
                        : 'bg-[#E3DAC9] dark:bg-[#221F1C]'
                    } ${MOBILE_CARD_SHAPES[idx % MOBILE_CARD_SHAPES.length]}`}
                  >
                    <img
                      src={product.image}
                      alt={copy ? copy.alt : product.imageAlt}
                      loading="lazy"
                      decoding="async"
                      className={`w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.04] ${
                        isCardContain ? 'object-contain p-3' : 'object-cover'
                      }`}
                    />
                  </div>

                  <div className="mt-2.5 sm:mt-3 flex items-start justify-between gap-2 sm:gap-3 border-t border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 pt-2.5 sm:pt-3">
                    <div className="min-w-0">
                      <p className="font-geo text-[9px] sm:text-[10px] tracking-[0.12em] sm:tracking-[0.22em] uppercase text-[#6B2208] dark:text-[#F2813C] line-clamp-1">
                        <span className="tabular-nums mr-1.5 sm:mr-2 text-[#EA5B0C]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        {product.modelCode
                          ? product.modelCode
                          : copy
                          ? copy.category
                          : product.category}
                      </p>
                      <h3 className="mt-1 font-display text-[15px] leading-snug sm:text-lg font-normal text-[#1A1A1A] dark:text-[#F4EFE5] group-hover:text-[#EA5B0C] transition-colors">
                        {copy ? copy.name : product.name}
                      </h3>
                    </div>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4 mt-0.5 sm:mt-1 shrink-0 text-[#1A1A1A]/40 dark:text-[#F4EFE5]/40 group-hover:text-[#EA5B0C]"
                      strokeWidth={1.6}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-8 pt-4 border-t border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 flex items-center justify-between gap-4">
            <a
              href={activeGroupMeta.cataloguePdf}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-geo text-[11px] font-medium tracking-[0.18em] uppercase text-[#6B2208] dark:text-[#F2813C] hover:text-[#EA5B0C] transition-colors min-h-[44px]"
            >
              <FileText className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>{activeGroupMeta.catalogueLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
            </a>
          </div>
        </div>
      </div>

      {/* Product Detail Slide-Over Drawer */}
      {selected && (
        <div
          className="fixed inset-0 z-[70] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-product-title"
        >
          <div
            className="absolute inset-0 bg-[#1A1A1A]/60 backdrop-blur-[2px]"
            onClick={() => setSelected(null)}
            aria-hidden="true"
          />

          <div className="relative z-10 flex h-[100dvh] w-full max-w-lg flex-col bg-[#F4EFE5] dark:bg-[#171513] text-[#1A1A1A] dark:text-[#F4EFE5] shadow-2xl overflow-y-auto overscroll-contain">
            <div className="sticky top-0 z-10 flex items-center justify-between px-5 sm:px-8 min-h-[56px] pt-[env(safe-area-inset-top)] bg-[#F4EFE5]/95 dark:bg-[#171513]/95 backdrop-blur-sm border-b border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 shrink-0">
              <span className="font-geo text-[11px] tracking-[0.22em] sm:tracking-[0.26em] uppercase text-[#6B2208] dark:text-[#F2813C] truncate pr-3">
                {selected.modelCode ? `${selected.modelCode} · ` : ''}
                {selectedCopy ? selectedCopy.category : selected.category}
              </span>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label={t.featured.closeDrawerAria}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-[#1A1A1A] dark:text-[#F4EFE5] hover:text-[#EA5B0C] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.6} />
              </button>
            </div>

            <div
              className={`w-full aspect-[16/10] sm:aspect-[4/3] shrink-0 overflow-hidden rounded-br-[44px] sm:rounded-br-[64px] ${
                selected.imageFit === 'contain'
                  ? 'bg-[#FFFFFF]'
                  : 'bg-[#E3DAC9] dark:bg-[#221F1C]'
              }`}
            >
              <img
                src={selected.image}
                alt={selectedCopy ? selectedCopy.alt : selected.imageAlt}
                className={`w-full h-full ${
                  selected.imageFit === 'contain'
                    ? 'object-contain p-5'
                    : 'object-cover'
                }`}
              />
            </div>

            <div className="flex-1 flex flex-col justify-between px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8 gap-6 sm:gap-8">
              <div>
                <p className="font-geo text-[11px] tracking-[0.22em] sm:tracking-[0.24em] uppercase text-[#6B2208] dark:text-[#F2813C] mb-2">
                  {selectedCopy ? selectedCopy.series : selected.series}
                </p>
                <h3
                  id="drawer-product-title"
                  className="font-display text-2xl sm:text-4xl font-normal leading-tight text-[#1A1A1A] dark:text-[#F4EFE5]"
                >
                  {selectedCopy ? selectedCopy.name : selected.name}
                </h3>
                <p className="mt-4 sm:mt-5 font-geo text-[15px] sm:text-base leading-relaxed text-[#544B43] dark:text-[#C5BAA8]">
                  {selectedCopy ? selectedCopy.summary : selected.summary}
                </p>

                {selected.specs && (
                  <div className="mt-6 border-t border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 pt-4 sm:pt-5">
                    <p className="font-geo text-[11px] tracking-[0.22em] sm:tracking-[0.24em] uppercase text-[#6B2208] dark:text-[#F2813C]">
                      Specifications
                    </p>
                    <p className="mt-2 font-geo text-sm text-[#544B43] dark:text-[#C5BAA8]">
                      {selected.specs}
                    </p>
                  </div>
                )}

                <div className="mt-6 border-t border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 pt-4 sm:pt-5">
                  <p className="font-geo text-[11px] tracking-[0.22em] sm:tracking-[0.24em] uppercase text-[#6B2208] dark:text-[#F2813C]">
                    {t.featured.finishesHeading}
                  </p>
                  <p className="mt-2 font-geo text-sm text-[#544B43] dark:text-[#C5BAA8]">
                    {t.featured.finishesBody}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelected(null);
                  onInquire();
                }}
                className="w-full bg-[#1A1A1A] dark:bg-[#EA5B0C] px-6 py-4 font-geo text-xs font-medium tracking-[0.2em] uppercase text-[#F4EFE5] transition-colors duration-200 hover:bg-[#EA5B0C] dark:hover:bg-[#6B2208] cursor-pointer min-h-[50px]"
              >
                {t.featured.inquireBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
