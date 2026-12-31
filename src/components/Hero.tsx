import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { BRAND_ASSETS } from '../data/collection';
import { HeroChair3D, type HeroChairController } from './HeroChair3D';
import { Grainient } from './Grainient';
import { useLanguage } from '../i18n/LanguageContext';
import { useSiteStore } from '../store/siteStore';

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  ready: boolean;
  onExplore: () => void;
}

function bandOpacity(progress: number, fadeInStart: number, fullStart: number, fullEnd: number, fadeOutEnd: number): number {
  if (progress <= fadeInStart || progress >= fadeOutEnd) return 0;
  if (progress < fullStart) return (progress - fadeInStart) / (fullStart - fadeInStart);
  if (progress > fullEnd) return (fadeOutEnd - progress) / (fadeOutEnd - fullEnd);
  return 1;
}

export function Hero({ ready, onExplore }: HeroProps) {
  const { lang, t } = useLanguage();
  const { data } = useSiteStore();
  const bilingual = data.settings.bilingual;
  const heroCopy =
    lang === 'am'
      ? {
          verticalTagline: t.hero.verticalTagline,
          beat1Eyebrow: bilingual.amHeroEyebrow?.trim() || t.hero.beat1Eyebrow,
          beat1Line1: bilingual.amHeroLine1?.trim() || t.hero.beat1Line1,
          beat1Line2: bilingual.amHeroLine2?.trim() || t.hero.beat1Line2,
          beat1Desc: bilingual.amHeroDesc?.trim() || t.hero.beat1Desc,
          exploreBtn: t.hero.exploreBtn,
          catalogueBtn: t.hero.catalogueBtn,
          beat2Eyebrow: t.hero.beat2Eyebrow,
          beat2Title: t.hero.beat2Title,
          beat2Desc: t.hero.beat2Desc,
          beat3Eyebrow: t.hero.beat3Eyebrow,
          beat3Title: t.hero.beat3Title,
          beat3Desc: t.hero.beat3Desc,
        }
      : data.settings.hero;
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const beat1Ref = useRef<HTMLDivElement>(null);
  const beat2Ref = useRef<HTMLDivElement>(null);
  const beat3Ref = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const chairControllerRef = useRef<HeroChairController | null>(null);

  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      const lines = section.querySelectorAll('.hero-line-inner');
      const fades = section.querySelectorAll('.hero-fade');

      if (prefersReduced) {
        gsap.set(lines, { yPercent: 0, opacity: 1 });
        gsap.set(fades, { y: 0, opacity: 1 });
        return;
      }

      gsap.set(lines, { yPercent: 112, opacity: 0 });
      gsap.set(fades, { y: 18, opacity: 0 });

      if (ready) {
        const tl = gsap.timeline({ delay: 0.08 });
        tl.to(lines, {
          yPercent: 0,
          opacity: 1,
          duration: 0.92,
          stagger: 0.12,
          ease: 'power3.out',
        }).to(
          fades,
          {
            y: 0,
            opacity: 1,
            duration: 0.78,
            stagger: 0.08,
            ease: 'power2.out',
          },
          '-=0.52'
        );
      }
    }, section);

    return () => ctx.revert();
  }, [ready]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;

    const ctx = gsap.context(() => {
      // Apply DOM beat opacity & vertical drift without triggering React re-renders
      const updateBeats = (p: number) => {
        chairControllerRef.current?.setProgress(p);

        // Shift the warm burnt-orange radial spotlight gently behind the gliding 3D chair
        if (glowRef.current) {
          const glowX = isDesktop ? 76 - p * 52 : 50;
          glowRef.current.style.background = `radial-gradient(ellipse 52% 62% at ${glowX.toFixed(1)}% 49%, rgba(234, 91, 12, 0.46) 0%, rgba(107, 34, 8, 0.18) 46%, transparent 76%)`;
        }

        if (bgRef.current) {
          bgRef.current.style.transform = `scale(1.04) translate3d(${(p - 0.5) * -2.2}%, 0, 0)`;
        }

        if (beat1Ref.current) {
          const o = p <= 0.001 ? 1 : bandOpacity(p, -0.05, 0.0, 0.22, 0.36);
          beat1Ref.current.style.opacity = o.toFixed(3);
          beat1Ref.current.style.transform = `translate3d(0, ${(p * -42).toFixed(1)}px, 0)`;
          beat1Ref.current.style.pointerEvents = o > 0.35 ? 'auto' : 'none';
        }

        if (beat2Ref.current) {
          const o = bandOpacity(p, 0.32, 0.44, 0.58, 0.70);
          const shift = (0.5 - p) * 34;
          beat2Ref.current.style.opacity = o.toFixed(3);
          beat2Ref.current.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
          beat2Ref.current.style.pointerEvents = o > 0.35 ? 'auto' : 'none';
        }

        if (beat3Ref.current) {
          const o = bandOpacity(p, 0.66, 0.78, 1.0, 1.15);
          const shift = (1.0 - p) * 26;
          beat3Ref.current.style.opacity = o.toFixed(3);
          beat3Ref.current.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
          beat3Ref.current.style.pointerEvents = o > 0.35 ? 'auto' : 'none';
        }

        if (scrollCueRef.current) {
          const cueOpacity = Math.max(0, 1 - p * 8);
          scrollCueRef.current.style.opacity = cueOpacity.toFixed(3);
        }
      };

      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: isDesktop ? '+=230%' : '+=165%',
        pin: true,
        scrub: 0.65,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          updateBeats(self.progress);
        },
      });

      updateBeats(st.progress);
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative h-[100svh] min-h-[540px] sm:min-h-[640px] w-full overflow-hidden bg-[#0E0B09] dark:bg-[#090706] text-[#F4EFE5] flex flex-col justify-between"
    >
      {/* Animated silky Grainient backdrop (preserving chair & spotlight parallax) */}
      <div
        ref={bgRef}
        className="pointer-events-none absolute inset-0 scale-[1.04] will-change-transform"
        style={{
          background:
            'linear-gradient(124deg, #090807 0%, #16100C 32%, #4E1805 64%, #B54008 88%, #EA5B0C 114%)',
        }}
        aria-hidden="true"
      >
        <Grainient
          colors={['#120f17', '#2a0f0a', '#9a3412', '#f97316', '#fed7aa']}
          angle={176}
          flow={0.8}
          silk={0.35}
          grainAmount={0.08}
          stir={2}
        />
        <div
          ref={glowRef}
          className="absolute inset-0 transition-none opacity-45 mix-blend-soft-light"
          style={{
            background:
              'radial-gradient(ellipse 52% 62% at 76% 49%, rgba(234, 91, 12, 0.46) 0%, rgba(107, 34, 8, 0.18) 46%, transparent 76%)',
          }}
        />
      </div>

      {/* Slowly drifting diagonal warm light shaft */}
      <div
        className="pointer-events-none absolute -top-[35%] left-[22%] h-[175%] w-[28%] sunlight-band"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(244, 239, 229, 0.1) 48%, rgba(234, 91, 12, 0.18) 64%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      {/* Full-viewport 3D sculptural moving chair stage (Right -> Center -> Left on scroll) */}
      <div className="pointer-events-none absolute inset-0 z-10">
        {reducedMotion ? (
          <div className="absolute inset-y-0 right-0 w-full lg:w-[62%] flex items-end lg:items-center justify-end">
            <img
              src={BRAND_ASSETS.heroSculpturalChair}
              alt=""
              decoding="async"
              fetchPriority="high"
              className="w-full h-[64%] sm:h-[74%] lg:h-full object-cover object-center lg:object-[58%_54%] opacity-85 mix-blend-lighten"
              style={{
                maskImage:
                  'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.45) 18%, black 42%, black 92%, rgba(0,0,0,0.6) 100%)',
                WebkitMaskImage:
                  'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.45) 18%, black 42%, black 92%, rgba(0,0,0,0.6) 100%)',
              }}
            />
          </div>
        ) : (
          <HeroChair3D controllerRef={chairControllerRef} ready={ready} />
        )}
      </div>

      {/* Subtle edge vignette keeping display headlines razor-crisp on left & right beats */}
      <div
        className="pointer-events-none absolute inset-0 z-[12]"
        style={{
          background:
            'linear-gradient(90deg, rgba(9, 8, 7, 0.55) 0%, rgba(9, 8, 7, 0.08) 38%, rgba(9, 8, 7, 0.08) 62%, rgba(9, 8, 7, 0.5) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Mobile-only lower gradient scrim for razor-crisp contrast under the 3D chair */}
      <div
        className="pointer-events-none lg:hidden absolute inset-x-0 bottom-0 h-[64%] z-[13]"
        style={{
          background:
            'linear-gradient(180deg, transparent 0%, rgba(9, 8, 7, 0.62) 42%, rgba(9, 8, 7, 0.92) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Far-left vertical editorial rail utilizing the left edge of the hero */}
      <div
        className="pointer-events-none hidden xl:flex absolute left-7 top-1/2 -translate-y-1/2 z-20 flex-col items-center gap-6"
        aria-hidden="true"
      >
        <span className="h-16 w-[1px] bg-[#F4EFE5]/28" />
        <span
          className="font-geo text-[10px] tracking-[0.38em] uppercase text-[#F4EFE5]/62 whitespace-nowrap"
          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
        >
          {heroCopy.verticalTagline}
        </span>
        <span className="h-16 w-[1px] bg-[#EA5B0C]/70" />
      </div>

      {/* Main 3-beat scroll stage copy (zero backdrop-blur over WebGL canvas) */}
      <div className="relative z-20 flex-1 w-full px-4 sm:px-8 lg:px-12 xl:pl-24 xl:pr-14 pt-16 sm:pt-24 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-8 lg:pb-6 flex items-end lg:items-center">
        {/* BEAT 1: Headline LEFT, 3D Chair RIGHT */}
        <div
          ref={beat1Ref}
          className="w-full max-w-3xl will-change-transform pb-1 sm:pb-6 lg:pb-0 text-center lg:text-left mx-auto lg:mx-0"
        >
          <div className="overflow-hidden mb-2.5 sm:mb-5 lg:mb-6">
            <p className="hero-line-inner hero-eyebrow font-geo text-[11px] sm:text-sm font-medium tracking-[0.26em] sm:tracking-[0.36em] lg:tracking-[0.42em] uppercase text-[#F4EFE5]/88">
              {heroCopy.beat1Eyebrow}
            </p>
          </div>

          <h1 className="font-hero font-black leading-[0.94] sm:leading-[0.9] tracking-[-0.03em] text-[#F4EFE5]">
            <span className="block overflow-hidden pb-0.5 sm:pb-1">
              <span className="hero-line-inner block text-[clamp(2.25rem,8.4vw,7.2rem)]">
                {heroCopy.beat1Line1}
              </span>
            </span>
            <span className="block overflow-hidden pb-0.5 sm:pb-1">
              <span className="hero-line-inner block text-[clamp(2.25rem,8.4vw,7.2rem)]">
                {heroCopy.beat1Line2}
              </span>
            </span>
          </h1>

          <p className="hero-fade hero-body-copy mt-3.5 sm:mt-7 max-w-[330px] sm:max-w-md lg:max-w-lg mx-auto lg:mx-0 font-geo text-[14px] sm:text-lg leading-relaxed text-[#F4EFE5]/86">
            {heroCopy.beat1Desc}
          </p>

          <div className="mt-5 sm:mt-8 lg:mt-10 flex flex-col min-[380px]:flex-row flex-wrap items-center justify-center lg:justify-start gap-2.5 min-[380px]:gap-4 sm:gap-6">
            <button
              type="button"
              onClick={onExplore}
              className="hero-fade group inline-flex w-full min-[380px]:w-auto max-w-[290px] min-[380px]:max-w-none items-center justify-center gap-2 sm:gap-3 bg-[#EA5B0C] px-5 sm:px-8 py-3 sm:py-4 font-geo text-[11px] sm:text-[13px] font-semibold sm:font-medium tracking-[0.14em] sm:tracking-[0.22em] uppercase text-[#F4EFE5] transition-colors duration-300 ease-out hover:bg-[#6B2208] active:bg-[#6B2208] cursor-pointer whitespace-nowrap shrink-0 min-h-[46px] sm:min-h-[52px]"
            >
              <span>{heroCopy.exploreBtn}</span>
              <ArrowDownRight
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                strokeWidth={1.75}
              />
            </button>

            <a
              href="#catalogue"
              className="hero-fade inline-flex items-center justify-center gap-1.5 sm:gap-2 py-2 px-1 font-geo text-[11px] sm:text-[13px] font-medium tracking-[0.14em] sm:tracking-[0.2em] uppercase text-[#F4EFE5]/90 border-b border-[#F4EFE5]/38 hover:border-[#EA5B0C] hover:text-[#F4EFE5] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
            >
              <span>{heroCopy.catalogueBtn}</span>
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" strokeWidth={1.75} />
            </a>
          </div>

          {/* Minimal animated mobile scroll hint inviting users to rotate the 3D chair */}
          {!reducedMotion && (
            <div
              ref={scrollCueRef}
              className="hero-fade lg:hidden mt-4 flex flex-col items-center gap-1.5 pointer-events-none select-none"
              aria-hidden="true"
            >
              <span className="font-geo text-[10px] tracking-[0.3em] uppercase text-[#F4EFE5]/58">
                Scroll
              </span>
              <span className="bold-scroll-cue block h-4 w-[1px] bg-gradient-to-b from-[#EA5B0C] to-transparent" />
            </div>
          )}
        </div>

        {/* BEAT 2: Sculpted back view — Chair CENTER, poised framing text */}
        {!reducedMotion && (
          <div
            ref={beat2Ref}
            className="absolute inset-x-0 bottom-[max(1.75rem,env(safe-area-inset-bottom))] sm:bottom-8 lg:inset-x-12 xl:left-24 xl:right-14 lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 sm:gap-5 px-5 sm:px-8 lg:px-0 opacity-0 pointer-events-none will-change-transform"
          >
            <div className="max-w-sm text-center lg:text-left mx-auto lg:mx-0">
              <p className="hero-eyebrow font-geo text-[11px] sm:text-xs font-medium tracking-[0.24em] sm:tracking-[0.36em] uppercase text-[#F2813C] mb-2 sm:mb-3">
                {heroCopy.beat2Eyebrow}
              </p>
              <h2 className="font-hero text-[clamp(1.8rem,4.1vw,3.55rem)] font-black leading-[1.04] sm:leading-[1.0] tracking-[-0.025em] text-[#F4EFE5]">
                {heroCopy.beat2Title}
              </h2>
            </div>

            <div className="max-w-[300px] sm:max-w-[290px] text-center lg:text-right mx-auto lg:mx-0">
              <p className="hero-body-copy font-geo text-[13.5px] sm:text-base leading-relaxed text-[#F4EFE5]/84">
                {heroCopy.beat2Desc}
              </p>
            </div>
          </div>
        )}

        {/* BEAT 3: Headline RIGHT, 3D Chair LEFT */}
        {!reducedMotion && (
          <div
            ref={beat3Ref}
            className="absolute inset-x-0 bottom-[max(1.75rem,env(safe-area-inset-bottom))] sm:bottom-8 lg:bottom-auto lg:left-auto lg:right-12 xl:right-16 lg:top-1/2 lg:-translate-y-1/2 w-full max-w-2xl px-5 sm:px-8 lg:px-0 text-center lg:text-right mx-auto opacity-0 pointer-events-none will-change-transform"
          >
            <p className="hero-eyebrow font-geo text-[11px] sm:text-xs font-medium tracking-[0.24em] sm:tracking-[0.38em] uppercase text-[#F2813C] mb-2.5 sm:mb-4">
              {heroCopy.beat3Eyebrow}
            </p>
            <h2 className="font-hero font-black leading-[1.02] sm:leading-[0.98] tracking-[-0.028em] text-[#F4EFE5] text-[clamp(1.95rem,5.4vw,4.7rem)]">
              {heroCopy.beat3Title}
            </h2>
            <p className="hero-body-copy mt-3.5 sm:mt-6 max-w-md mx-auto lg:ml-auto lg:mr-0 font-geo text-[14px] sm:text-lg leading-relaxed text-[#F4EFE5]/84">
              {heroCopy.beat3Desc}
            </p>
            <div className="mt-6 sm:mt-8 flex justify-center lg:justify-end">
              <button
                type="button"
                onClick={onExplore}
                className="group inline-flex items-center justify-center gap-2.5 sm:gap-3 bg-[#EA5B0C] px-6 sm:px-8 py-3.5 sm:py-4 font-geo text-[11px] sm:text-[13px] font-medium tracking-[0.18em] sm:tracking-[0.22em] uppercase text-[#F4EFE5] transition-colors duration-300 ease-out hover:bg-[#6B2208] cursor-pointer whitespace-nowrap min-h-[48px] sm:min-h-[52px]"
              >
                <span>{heroCopy.exploreBtn}</span>
                <ArrowDownRight
                  className="w-4 h-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                  strokeWidth={1.75}
                />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
