import { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  Phone,
  X,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { type CollectionGroup } from '../data/collection';
import { useLanguage } from '../i18n/LanguageContext';
import { useSiteStore } from '../store/siteStore';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
  onSelectCollection: (group: CollectionGroup) => void;
  onRequestQuote: () => void;
  onOpenAdmin: () => void;
}

type LegalModal = 'privacy' | 'terms' | null;

export function Footer({
  onNavigate,
  onSelectCollection,
  onRequestQuote,
  onOpenAdmin,
}: FooterProps) {
  const { lang, t } = useLanguage();
  const { visibleCategories, data } = useSiteStore();
  const s = data.settings;
  const getCatLabel = (cat: { label: string; labelAm?: string }) =>
    lang === 'am' && cat.labelAm?.trim() ? cat.labelAm : cat.label;
  const emailAddress = s.email;
  const directionsUrl = s.directionsUrl;
  const [callMenuOpen, setCallMenuOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<LegalModal>(null);
  const callWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!callMenuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (
        callWrapperRef.current &&
        !callWrapperRef.current.contains(event.target as Node)
      ) {
        setCallMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCallMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [callMenuOpen]);

  useEffect(() => {
    if (!legalModal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLegalModal(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [legalModal]);

  const companyLinks = [
    { label: t.footer.about, target: 'craft' },
    { label: t.footer.showroom, target: 'showroom' },
    { label: t.footer.catalogue, target: 'catalogue' },
    { label: t.footer.contact, target: 'showroom' },
  ];

  const isEmailPlaceholder = emailAddress.startsWith('[');

  return (
    <>
      {/* Closing CTA Section just above the footer */}
      <section className="bg-[#EA5B0C] text-[#FFFFFF] transition-colors duration-300">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-14 sm:py-24 lg:py-28">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-7 sm:gap-10">
            <div className="max-w-2xl">
              <h2 className="font-display text-[clamp(1.8rem,4.6vw,3.6rem)] font-normal leading-[1.1] sm:leading-[1.08] text-[#FFFFFF]">
                {t.footer.ctaTitle}
              </h2>
              <p className="mt-3 sm:mt-4 font-geo text-[15px] sm:text-lg text-[#FFFFFF]/90">
                {t.footer.ctaSubtitle}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 shrink-0">
              <button
                type="button"
                onClick={onRequestQuote}
                className="inline-flex w-full sm:w-auto min-h-[50px] items-center justify-center border border-[#FFFFFF]/55 px-7 font-geo text-xs font-semibold tracking-[0.2em] uppercase text-[#FFFFFF] transition-colors duration-200 hover:bg-[#FFFFFF] hover:text-[#EA5B0C] cursor-pointer whitespace-nowrap"
              >
                Request a Quote
              </button>

              {/* Inverted dark Call us button with two real lines */}
              <div ref={callWrapperRef} className="relative">
                <button
                  type="button"
                  aria-expanded={callMenuOpen}
                  aria-haspopup="true"
                  aria-controls="footer-call-menu"
                  onClick={() => setCallMenuOpen((prev) => !prev)}
                  className="inline-flex w-full sm:w-auto min-h-[50px] items-center justify-center gap-2.5 bg-[#1A1A1A] px-7 font-geo text-xs font-semibold tracking-[0.2em] uppercase text-[#FFFFFF] transition-colors duration-200 hover:bg-[#0A0908] cursor-pointer whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>{t.footer.callUsBtn}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      callMenuOpen ? 'rotate-180' : ''
                    }`}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>

                {callMenuOpen && (
                  <div
                    id="footer-call-menu"
                    role="menu"
                    className="bold-sheet-in absolute left-0 sm:left-auto sm:right-0 bottom-full mb-2.5 min-w-[220px] w-full sm:w-auto max-w-full border border-[#F4EFE5]/18 bg-[#121110] shadow-2xl divide-y divide-[#F4EFE5]/12 z-20"
                  >
                    {s.phoneLines.map((line, idx) => (
                      <a
                        key={line.id}
                        href={line.href}
                        role="menuitem"
                        onClick={() => setCallMenuOpen(false)}
                        className="group flex items-center justify-between gap-4 px-4 py-3.5 min-h-[48px] text-[#F4EFE5] hover:bg-[#1E1A17] transition-colors"
                      >
                        <span className="flex flex-col">
                          <span className="font-geo text-[10px] tracking-[0.2em] uppercase text-[#B5ACA0]">
                            {idx === 0 ? t.footer.line1 : t.footer.line2}
                          </span>
                          <span className="mt-0.5 font-geo text-sm font-medium tabular-nums group-hover:text-[#EA5B0C] transition-colors">
                            {line.display}
                          </span>
                        </span>
                        <Phone
                          className="w-4 h-4 shrink-0 text-[#EA5B0C]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Thin orange line above the footer */}
      <footer className="bg-[#1A1A1A] dark:bg-[#0A0908] border-t border-[#EA5B0C] text-[#B5ACA0] pb-[env(safe-area-inset-bottom)] transition-colors duration-300">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-12 sm:pt-20 pb-8 sm:pb-10">
          {/* Four-column footer grid (2-col link rhythm on mobile) */}
          <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-9 sm:gap-10">
            {/* Column 1: Brand */}
            <div className="col-span-2 lg:col-span-4 max-w-sm">
              <button
                type="button"
                onClick={() => onNavigate('hero')}
                aria-label={t.footer.backToTopAria}
                className="inline-flex items-center gap-3 cursor-pointer focus-visible:outline-offset-4 min-h-[44px]"
              >
                <BrandMark className="w-7 h-7 shrink-0" tone="orange" />
                <span className="font-geo text-sm font-semibold tracking-[0.28em] text-[#F4EFE5]">
                  BOLD
                </span>
              </button>

              <p className="mt-4 font-display text-lg tracking-[-0.02em] text-[#F4EFE5]">
                {t.footer.tagline}
              </p>
              <p className="mt-2.5 font-geo text-sm leading-relaxed text-[#B5ACA0]">
                {t.footer.studioBlurb}
              </p>
            </div>

            {/* Column 2: Shop */}
            <div className="col-span-1 lg:col-span-2">
              <h3 className="font-geo text-[11px] font-medium tracking-[0.24em] uppercase text-[#F4EFE5] mb-3.5 sm:mb-5">
                {t.footer.shopHeading}
              </h3>
              <ul className="flex flex-col gap-1 sm:gap-2">
                {visibleCategories.map((group) => (
                  <li key={group.id}>
                    <button
                      type="button"
                      onClick={() => onSelectCollection(group.id)}
                      className="inline-flex items-center font-geo text-sm text-[#B5ACA0] hover:text-[#EA5B0C] transition-colors duration-150 cursor-pointer text-left py-1.5"
                    >
                      {getCatLabel(group)}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Company */}
            <div className="col-span-1 lg:col-span-2">
              <h3 className="font-geo text-[11px] font-medium tracking-[0.24em] uppercase text-[#F4EFE5] mb-3.5 sm:mb-5">
                {t.footer.companyHeading}
              </h3>
              <ul className="flex flex-col gap-1 sm:gap-2">
                {companyLinks.map((link) => (
                  <li key={link.label}>
                    <button
                      type="button"
                      onClick={() => onNavigate(link.target)}
                      className="inline-flex items-center font-geo text-sm text-[#B5ACA0] hover:text-[#EA5B0C] transition-colors duration-150 cursor-pointer text-left py-1.5"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Visit us */}
            <div className="col-span-2 lg:col-span-4">
              <h3 className="font-geo text-[11px] font-medium tracking-[0.24em] uppercase text-[#F4EFE5] mb-4 sm:mb-5">
                {t.footer.visitHeading}
              </h3>
              <ul className="flex flex-col gap-3.5 font-geo text-sm text-[#B5ACA0]">
                <li className="flex items-start gap-3">
                  <MapPin
                    className="w-4 h-4 mt-0.5 shrink-0 text-[#B5ACA0]"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <div className="flex flex-col gap-2">
                    <p>
                      <span className="text-[#F4EFE5] font-medium mr-1.5">
                        {lang === 'am' ? t.footer.hqLabel : s.hqLabel}:
                      </span>
                      {lang === 'am' ? t.footer.hqAddress : s.hqAddress}
                    </p>
                    <p>
                      <span className="text-[#F4EFE5] font-medium mr-1.5">
                        {lang === 'am' ? t.footer.workshopLabel : s.workshopLabel}:
                      </span>
                      {lang === 'am' ? t.footer.workshopAddress : s.workshopAddress}
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Phone
                    className="w-4 h-4 mt-0.5 shrink-0 text-[#B5ACA0]"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <div className="flex flex-col gap-1.5">
                    {s.phoneLines.map((phone) => (
                      <a
                        key={phone.id}
                        href={phone.href}
                        className="inline-flex min-h-[34px] sm:min-h-0 items-center tabular-nums text-[#B5ACA0] hover:text-[#EA5B0C] transition-colors duration-150 py-0.5 w-fit"
                      >
                        {phone.display}
                      </a>
                    ))}
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Mail
                    className="w-4 h-4 mt-0.5 shrink-0 text-[#B5ACA0]"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  {isEmailPlaceholder ? (
                    <span>{emailAddress}</span>
                  ) : (
                    <a
                      href={`mailto:${emailAddress}`}
                      className="text-[#B5ACA0] hover:text-[#EA5B0C] transition-colors duration-150"
                    >
                      {emailAddress}
                    </a>
                  )}
                </li>

                <li className="flex items-start gap-3">
                  <Clock
                    className="w-4 h-4 mt-0.5 shrink-0 text-[#B5ACA0]"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <span>{lang === 'am' ? t.footer.hoursValue : s.footerHoursValue}</span>
                </li>
              </ul>

              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-1.5 font-geo text-xs font-medium tracking-[0.18em] uppercase text-[#F4EFE5] hover:text-[#EA5B0C] transition-colors duration-150 py-1"
              >
                <span>{t.footer.getDirections}</span>
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Bottom Strip */}
          <div className="mt-10 sm:mt-14 pt-6 sm:pt-8 border-t border-[#F4EFE5]/12 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-5 font-geo text-xs tracking-[0.06em] sm:tracking-[0.08em] text-[#9E958A]">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <p className="w-full sm:w-auto py-1">
                © {new Date().getFullYear()} BOLD Furniture ·{' '}
                {t.footer.rightsCountry}
              </p>
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="inline-flex min-h-[38px] sm:min-h-0 items-center hover:text-[#EA5B0C] transition-colors duration-150 cursor-pointer"
              >
                {t.footer.privacy}
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="inline-flex min-h-[38px] sm:min-h-0 items-center hover:text-[#EA5B0C] transition-colors duration-150 cursor-pointer"
              >
                {t.footer.terms}
              </button>
              <a
                href="/admin"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenAdmin();
                }}
                className="inline-flex min-h-[38px] sm:min-h-0 items-center hover:text-[#EA5B0C] transition-colors duration-150 cursor-pointer"
              >
                Admin
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
              <button
                type="button"
                onClick={() => onNavigate('hero')}
                aria-label={t.footer.backToTopAria}
                className="inline-flex min-h-[40px] sm:min-h-0 items-center gap-1.5 text-[#F4EFE5] hover:text-[#EA5B0C] transition-colors duration-150 cursor-pointer"
              >
                <span>{t.footer.backToTop}</span>
                <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              </button>

              <a
                href="https://barkot-studio-creative-agency.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 border border-[#F4EFE5]/20 px-3 py-1.5 text-[#F4EFE5]/90 hover:border-[#EA5B0C] hover:text-[#EA5B0C] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA5B0C]"
              >
                <span>{t.footer.designedBy}</span>
                <ArrowUpRight
                  className="w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Lightweight Privacy / Terms modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="footer-legal-title"
        >
          <div
            className="bold-overlay-in absolute inset-0 bg-[#0A0908]/75 backdrop-blur-[2px]"
            onClick={() => setLegalModal(null)}
            aria-hidden="true"
          />
          <div className="bold-sheet-in relative z-10 w-full max-w-md rounded-t-[20px] sm:rounded-none border border-[#F4EFE5]/18 bg-[#1A1A1A] text-[#F4EFE5] p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8 shadow-2xl">
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#F4EFE5]/22 sm:hidden" aria-hidden="true" />
            <div className="flex items-center justify-between gap-4 border-b border-[#F4EFE5]/12 pb-4">
              <h3
                id="footer-legal-title"
                className="font-display text-2xl font-normal text-[#F4EFE5]"
              >
                {legalModal === 'privacy' ? t.footer.privacy : t.footer.terms}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label={t.footer.legalNoticeClose}
                className="inline-flex h-10 w-10 items-center justify-center text-[#B5ACA0] hover:text-[#EA5B0C] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>
            <p className="mt-5 font-geo text-sm leading-relaxed text-[#B5ACA0]">
              {legalModal === 'privacy'
                ? lang === 'am'
                  ? t.footer.privacyBody
                  : s.privacyBody
                : lang === 'am'
                ? t.footer.termsBody
                : s.termsBody}
            </p>
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="mt-7 w-full min-h-[44px] bg-[#EA5B0C] px-5 font-geo text-xs font-semibold tracking-[0.18em] uppercase text-[#FFFFFF] hover:bg-[#6B2208] transition-colors cursor-pointer"
            >
              {t.footer.legalNoticeClose}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
