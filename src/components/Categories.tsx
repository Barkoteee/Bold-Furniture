import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { type CollectionGroup } from '../data/collection';
import { useLanguage } from '../i18n/LanguageContext';
import { useSiteStore } from '../store/siteStore';

gsap.registerPlugin(ScrollTrigger);

interface CategoriesProps {
  onSelectCollection?: (group: CollectionGroup) => void;
}

export function Categories({ onSelectCollection }: CategoriesProps) {
  const { lang, t } = useLanguage();
  const { sortedRooms, data } = useSiteStore();
  const roomsEyebrow = lang === 'am' ? t.categoriesSection.eyebrow : data.settings.roomsEyebrow;
  const roomsTitle =
    lang === 'am'
      ? data.settings.bilingual.amRoomsTitle?.trim() || t.categoriesSection.title
      : data.settings.roomsTitle;
  const getRoomText = (room: { id: string; title: string; note: string }) => {
    if (lang !== 'am') return { title: room.title, note: room.note };
    const amMap = t.categoriesSection.items as Record<string, { title: string; note: string }>;
    return amMap[room.id] ?? { title: room.title, note: room.note };
  };
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const mobileScrollerRef = useRef<HTMLDivElement>(null);
  const [activeMobileIdx, setActiveMobileIdx] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const getScrollAmount = () =>
        Math.max(0, track.scrollWidth - window.innerWidth);

      const tween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          pin: true,
          scrub: 0.85,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          end: () => `+=${Math.max(getScrollAmount(), window.innerWidth)}`,
          onUpdate: (self) => {
            if (progressRef.current) {
              progressRef.current.style.transform = `scaleX(${self.progress})`;
            }
          },
        },
      });

      // Smooth subtle zoom on each panel's artwork as it travels into view
      const panels = track.querySelectorAll<HTMLElement>('.category-art');
      panels.forEach((art) => {
        gsap.fromTo(
          art,
          { scale: 1.09 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: art,
              containerAnimation: tween,
              start: 'left right',
              end: 'center center',
              scrub: true,
            },
          }
        );
      });

      return () => {
        tween.kill();
      };
    });

    return () => mm.revert();
  }, []);

  const scrollMobileTo = (index: number) => {
    const scroller = mobileScrollerRef.current;
    if (!scroller) return;
    const clamped = Math.max(0, Math.min(sortedRooms.length - 1, index));
    const child = scroller.children[clamped] as HTMLElement | undefined;
    if (child) {
      const padLeft = parseFloat(window.getComputedStyle(scroller).paddingLeft) || 20;
      scroller.scrollTo({ left: Math.max(0, child.offsetLeft - padLeft), behavior: 'smooth' });
      setActiveMobileIdx(clamped);
    }
  };

  const handleMobileScroll = () => {
    const scroller = mobileScrollerRef.current;
    if (!scroller) return;
    const children = Array.from(scroller.children) as HTMLElement[];
    const center = scroller.scrollLeft + scroller.clientWidth * 0.35;
    let closest = 0;
    let bestDist = Infinity;
    children.forEach((child, idx) => {
      const dist = Math.abs(child.offsetLeft - center);
      if (dist < bestDist) {
        bestDist = dist;
        closest = idx;
      }
    });
    setActiveMobileIdx(closest);
  };

  return (
    <section
      id="categories"
      ref={sectionRef}
      className="relative scroll-mt-14 bg-[#ECE5D8] dark:bg-[#1A1816] text-[#1A1A1A] dark:text-[#F4EFE5] overflow-x-clip overflow-y-hidden border-b border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 transition-colors duration-300"
    >
      {/* Desktop pinned sideways showroom gallery */}
      <div className="hidden lg:flex flex-col justify-between h-[100svh] min-h-[680px] py-16">
        {/* Header bar */}
        <div className="mx-auto w-full max-w-[1440px] px-12 flex items-end justify-between gap-8">
          <div>
            <p className="font-geo text-[11px] font-medium tracking-[0.32em] uppercase text-[#6B2208] dark:text-[#F2813C] mb-3">
              {roomsEyebrow}
            </p>
            <h2 className="font-display text-[clamp(2.1rem,3.6vw,3.1rem)] font-normal leading-[1.08] text-[#1A1A1A] dark:text-[#F4EFE5]">
              {roomsTitle}
            </h2>
          </div>
          <p className="font-geo text-xs tracking-[0.22em] uppercase text-[#544B43] dark:text-[#C5BAA8]">
            {t.categoriesSection.scrollHint}
          </p>
        </div>

        {/* Horizontal panel track */}
        <div className="flex-1 flex items-center my-8 overflow-visible">
          <div
            ref={trackRef}
            className="flex items-stretch gap-10 pl-12 pr-20 will-change-transform"
          >
            {sortedRooms.map((category) => (
                <article
                  key={category.id}
                  onClick={() => onSelectCollection?.(category.group)}
                  className="group relative flex-none w-[44vw] max-w-[640px] flex flex-col gap-5 cursor-pointer"
                >
                  <div
                    className={`relative w-full aspect-[16/10] overflow-hidden ${
                      category.imageFit === 'contain'
                        ? 'bg-[#FFFFFF]'
                        : 'bg-[#E3DAC9] dark:bg-[#26221F]'
                    }`}
                  >
                    <div className="category-art w-full h-full transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                      <img
                        src={category.image}
                        alt={category.imageAlt}
                        loading="lazy"
                        decoding="async"
                        className={`w-full h-full ${
                          category.imageFit === 'contain'
                            ? 'object-contain p-5'
                            : 'object-cover'
                        }`}
                      />
                    </div>
                    <span className="absolute top-4 left-4 bg-[#121110]/78 backdrop-blur-[2px] px-2.5 py-1 font-geo text-[10px] font-medium tracking-[0.22em] uppercase text-[#F4EFE5]">
                      {category.group}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-6 border-t border-[#1A1A1A]/14 dark:border-[#F4EFE5]/14 pt-4">
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span className="font-geo text-xs tracking-[0.22em] text-[#EA5B0C] tabular-nums shrink-0">
                        {category.index}
                      </span>
                      <h3 className="font-display text-2xl xl:text-[28px] font-normal text-[#1A1A1A] dark:text-[#F4EFE5] group-hover:text-[#EA5B0C] transition-colors whitespace-nowrap">
                        {getRoomText(category).title}
                      </h3>
                    </div>
                    <p className="font-geo text-sm text-[#544B43] dark:text-[#C5BAA8] text-right max-w-[240px]">
                      {getRoomText(category).note}
                    </p>
                  </div>
                </article>
            ))}
          </div>
        </div>

        {/* Hairline scroll progress */}
        <div className="mx-auto w-full max-w-[1440px] px-12 flex items-center gap-6">
          <span className="font-geo text-[11px] tracking-[0.24em] text-[#544B43] dark:text-[#C5BAA8] tabular-nums">
            01
          </span>
          <div className="relative h-[1px] flex-1 bg-[#1A1A1A]/15 dark:bg-[#F4EFE5]/18 overflow-hidden">
            <div
              ref={progressRef}
              className="absolute inset-0 origin-left bg-[#EA5B0C]"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
          <span className="font-geo text-[11px] tracking-[0.24em] text-[#544B43] dark:text-[#C5BAA8] tabular-nums">
            {String(sortedRooms.length).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Mobile & Tablet touch swipe cards */}
      <div className="lg:hidden py-14 sm:py-24">
        <div className="px-5 sm:px-8 flex flex-nowrap items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div className="min-w-0 flex-1">
            <p className="font-geo text-[11px] font-medium tracking-[0.26em] sm:tracking-[0.3em] uppercase text-[#6B2208] dark:text-[#F2813C] mb-2">
              {roomsEyebrow}
            </p>
            <h2 className="font-display text-[clamp(1.65rem,5.5vw,2.75rem)] font-normal leading-[1.1] text-[#1A1A1A] dark:text-[#F4EFE5]">
              {roomsTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollMobileTo(activeMobileIdx - 1)}
              disabled={activeMobileIdx === 0}
              aria-label={t.categoriesSection.prevAria}
              className="inline-flex h-11 w-11 items-center justify-center border border-[#1A1A1A]/20 dark:border-[#F4EFE5]/22 text-[#1A1A1A] dark:text-[#F4EFE5] disabled:opacity-35 transition-colors hover:border-[#EA5B0C] hover:text-[#EA5B0C] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={() => scrollMobileTo(activeMobileIdx + 1)}
              disabled={activeMobileIdx === sortedRooms.length - 1}
              aria-label={t.categoriesSection.nextAria}
              className="inline-flex h-11 w-11 items-center justify-center border border-[#1A1A1A]/20 dark:border-[#F4EFE5]/22 text-[#1A1A1A] dark:text-[#F4EFE5] disabled:opacity-35 transition-colors hover:border-[#EA5B0C] hover:text-[#EA5B0C] cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
            </button>
          </div>
        </div>

        <div
          ref={mobileScrollerRef}
          onScroll={handleMobileScroll}
          className="no-scrollbar flex gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory scroll-px-5 sm:scroll-px-8 px-5 sm:px-8 pb-2"
        >
          {sortedRooms.map((category) => (
              <article
                key={category.id}
                onClick={() => onSelectCollection?.(category.group)}
                className="group flex-none w-[82vw] max-w-[380px] sm:max-w-none sm:w-[68vw] snap-start flex flex-col gap-3.5 sm:gap-4 cursor-pointer active:scale-[0.99] transition-transform duration-150"
              >
                <div
                  className={`relative w-full aspect-[4/3] overflow-hidden ${
                    category.imageFit === 'contain'
                      ? 'bg-[#FFFFFF]'
                      : 'bg-[#E3DAC9] dark:bg-[#26221F]'
                  }`}
                >
                  <img
                    src={category.image}
                    alt={category.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className={`w-full h-full ${
                      category.imageFit === 'contain'
                        ? 'object-contain p-3'
                        : 'object-cover'
                    }`}
                  />
                  <span className="absolute top-3 left-3 bg-[#121110]/82 backdrop-blur-[2px] px-2.5 py-1 font-geo text-[10px] font-medium tracking-[0.2em] uppercase text-[#F4EFE5]">
                    {category.group}
                  </span>
                </div>
                <div className="border-t border-[#1A1A1A]/14 dark:border-[#F4EFE5]/14 pt-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-baseline gap-2.5 sm:gap-3 min-w-0">
                      <span className="font-geo text-xs tracking-[0.2em] text-[#EA5B0C] tabular-nums shrink-0">
                        {category.index}
                      </span>
                      <h3 className="font-display text-xl sm:text-2xl font-normal leading-snug text-[#1A1A1A] dark:text-[#F4EFE5] group-hover:text-[#EA5B0C] transition-colors">
                        {getRoomText(category).title}
                      </h3>
                    </div>
                    <ArrowUpRight
                      className="w-4 h-4 mt-1 shrink-0 text-[#1A1A1A]/45 dark:text-[#F4EFE5]/45 group-hover:text-[#EA5B0C] transition-colors"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1.5 font-geo text-[13.5px] sm:text-sm leading-relaxed text-[#544B43] dark:text-[#C5BAA8]">
                    {getRoomText(category).note}
                  </p>
                </div>
              </article>
          ))}
        </div>

        {/* Clean index selector dots with generous tap height */}
        <div className="px-5 sm:px-8 mt-3 flex items-center gap-1">
          {sortedRooms.map((category, idx) => (
              <button
                key={category.id}
                type="button"
                onClick={() => scrollMobileTo(idx)}
                aria-label={`${t.categoriesSection.viewAriaPrefix} ${category.title}`}
                className="inline-flex h-11 items-center px-1 cursor-pointer"
              >
                <span
                  className={`block h-[2px] transition-all duration-300 ${
                    idx === activeMobileIdx
                      ? 'w-10 bg-[#EA5B0C]'
                      : 'w-4 bg-[#1A1A1A]/20 dark:bg-[#F4EFE5]/22'
                  }`}
                />
              </button>
          ))}
        </div>
      </div>
    </section>
  );
}
