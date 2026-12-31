import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../i18n/LanguageContext';

gsap.registerPlugin(ScrollTrigger);

export function CraftSection() {
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const steps = section.querySelectorAll<HTMLElement>('.craft-step');
      steps.forEach((step, idx) => {
        ScrollTrigger.create({
          trigger: step,
          start: 'top 60%',
          end: 'bottom 40%',
          onEnter: () => setActiveIdx(idx),
          onEnterBack: () => setActiveIdx(idx),
        });
      });
    }, section);

    return () => ctx.revert();
  }, []);

  const chapters = t.craft.chapters;
  const current = chapters[activeIdx] ?? chapters[0];

  return (
    <section
      id="craft"
      ref={sectionRef}
      className="relative scroll-mt-14 bg-[#1A1A1A] dark:bg-[#0D0B0A] text-[#F4EFE5] border-b border-[#F4EFE5]/10 transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 sm:py-32 lg:py-36">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-14 lg:gap-20 items-start">
          {/* Left column: Sticky typographic chapter summary (no pictures) */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <p className="font-geo text-[11px] font-medium tracking-[0.28em] sm:tracking-[0.32em] uppercase text-[#EA5B0C] mb-3 sm:mb-5">
              {t.craft.eyebrow}
            </p>
            <h2 className="font-display text-[clamp(1.85rem,4.5vw,3.6rem)] font-normal leading-[1.08] sm:leading-[1.06] text-[#F4EFE5]">
              {t.craft.title}
            </h2>

            {/* Mobile quick-jump chapter stepper */}
            <div
              className="mt-6 lg:hidden flex items-center gap-2 border-t border-[#F4EFE5]/14 pt-4"
              role="tablist"
              aria-label="Story chapters"
            >
              {chapters.map((item, idx) => {
                const isSelected = idx === activeIdx;
                return (
                  <button
                    key={item.id}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    onClick={() => {
                      setActiveIdx(idx);
                      document
                        .getElementById(`craft-step-${item.id}`)
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className={`relative flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 border-b-2 px-2 font-geo text-[11px] tracking-[0.18em] uppercase transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#EA5B0C] text-[#F4EFE5]'
                        : 'border-[#F4EFE5]/16 text-[#F4EFE5]/55 hover:text-[#F4EFE5]/85'
                    }`}
                  >
                    <span className={`tabular-nums ${isSelected ? 'text-[#EA5B0C]' : ''}`}>
                      {item.index}
                    </span>
                    <span className="truncate">{item.eyebrow}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-10 hidden lg:block border-t border-[#F4EFE5]/14 pt-8">
              <div className="flex items-baseline gap-4">
                <span className="font-display text-6xl font-normal text-[#EA5B0C] tabular-nums leading-none">
                  {current.index}
                </span>
                <div>
                  <p className="font-geo text-[11px] tracking-[0.26em] uppercase text-[#F4EFE5]/70">
                    {current.eyebrow}
                  </p>
                  <p className="mt-1.5 font-geo text-sm text-[#F4EFE5]/58">
                    {current.detail}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex items-center gap-2">
                {chapters.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    aria-label={`${t.craft.readAriaPrefix} ${item.title}`}
                    className={`h-[2px] transition-all duration-300 cursor-pointer ${
                      idx === activeIdx
                        ? 'w-12 bg-[#EA5B0C]'
                        : 'w-5 bg-[#F4EFE5]/22 hover:bg-[#F4EFE5]/45'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right column: Three clean text-only scrolling company chapters */}
          <div className="lg:col-span-7 flex flex-col divide-y divide-[#F4EFE5]/14 border-t border-b border-[#F4EFE5]/14">
            {chapters.map((chapter, idx) => {
              const isActive = idx === activeIdx;
              return (
                <div
                  id={`craft-step-${chapter.id}`}
                  key={chapter.id}
                  className="craft-step scroll-mt-20 py-8 sm:py-12 lg:py-16"
                >
                  <button
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className="text-left group cursor-pointer w-full"
                  >
                    <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-5">
                      <span
                        className={`font-geo text-xs tracking-[0.24em] tabular-nums transition-colors duration-300 ${
                          isActive ? 'text-[#EA5B0C]' : 'text-[#F4EFE5]/45'
                        }`}
                      >
                        {chapter.index}
                      </span>
                      <span
                        className={`font-geo text-[11px] tracking-[0.2em] sm:tracking-[0.24em] uppercase transition-colors duration-300 ${
                          isActive ? 'text-[#F4EFE5]/82' : 'text-[#F4EFE5]/45'
                        }`}
                      >
                        {chapter.eyebrow}
                      </span>
                    </div>

                    <h3
                      className={`font-display text-2xl sm:text-4xl font-normal leading-tight transition-colors duration-300 ${
                        isActive ? 'text-[#F4EFE5]' : 'text-[#F4EFE5]/58 group-hover:text-[#F4EFE5]/85'
                      }`}
                    >
                      {chapter.title}
                    </h3>

                    <p
                      className={`mt-3.5 sm:mt-5 max-w-xl font-geo text-[15px] sm:text-lg leading-relaxed transition-colors duration-300 ${
                        isActive ? 'text-[#F4EFE5]/84' : 'text-[#F4EFE5]/52'
                      }`}
                    >
                      {chapter.body}
                    </p>

                    <p className="mt-4 font-geo text-[11px] tracking-[0.14em] uppercase text-[#EA5B0C]/85 lg:hidden">
                      {chapter.detail}
                    </p>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
