import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../i18n/LanguageContext';

gsap.registerPlugin(ScrollTrigger);

export function Statement() {
  const { lang, t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const words = section.querySelectorAll<HTMLSpanElement>('.statement-word');

    if (prefersReduced) {
      gsap.set(words, { opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { opacity: 0.18 },
        {
          opacity: 1,
          stagger: 0.14,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 76%',
            end: 'bottom 58%',
            scrub: 0.7,
          },
        }
      );
    }, section);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [lang]);

  return (
    <section
      id="statement"
      ref={sectionRef}
      className="relative overflow-x-clip overflow-y-hidden bg-[#F4EFE5] dark:bg-[#121110] py-14 sm:py-32 lg:py-48 border-b border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 transition-colors duration-300"
    >
      {/* Subtle diagonal morning shadow sweep across wall */}
      <div
        className="pointer-events-none absolute -top-24 right-[-12%] h-[150%] w-[48%] opacity-[0.38] dark:opacity-[0.14]"
        style={{
          background:
            'linear-gradient(110deg, transparent 15%, rgba(234, 91, 12, 0.22) 48%, rgba(227, 218, 201, 0.25) 75%, transparent 100%)',
          transform: 'rotate(-16deg)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="max-w-5xl">
          <p className="font-geo text-[11px] font-medium tracking-[0.28em] sm:tracking-[0.32em] uppercase text-[#6B2208] dark:text-[#F2813C] mb-5 sm:mb-8">
            {t.statement.eyebrow}
          </p>

          <h2 className="font-display text-[clamp(1.7rem,6.8vw,4.9rem)] font-light leading-[1.12] sm:leading-[1.08] tracking-[-0.02em] text-[#1A1A1A] dark:text-[#F4EFE5]">
            {t.statement.words.map((word, idx) => (
              <span
                key={`${lang}-${idx}`}
                className={`statement-word inline-block mr-[0.24em] sm:mr-[0.26em] transition-colors ${
                  idx >= t.statement.highlightStart
                    ? 'font-medium text-[#6B2208] dark:text-[#EA5B0C]'
                    : 'text-[#1A1A1A] dark:text-[#F4EFE5]'
                }`}
              >
                {word}
              </span>
            ))}
          </h2>

          <p className="mt-6 sm:mt-10 max-w-xl font-geo text-[15px] sm:text-lg leading-relaxed text-[#544B43] dark:text-[#C5BAA8]">
            {t.statement.subtitle}
          </p>
        </div>
      </div>
    </section>
  );
}
