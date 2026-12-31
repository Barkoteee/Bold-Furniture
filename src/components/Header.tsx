import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { ChevronDown, Menu, Moon, Phone, Sun, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { type CollectionGroup } from '../data/collection';
import { useLanguage } from '../i18n/LanguageContext';
import { useSiteStore } from '../store/siteStore';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigate: (sectionId: string) => void;
  onSelectCollection: (group: CollectionGroup) => void;
}

type NavKey = 'collection' | 'about' | 'showroom' | 'contact';

export function Header({
  theme,
  onToggleTheme,
  onNavigate,
  onSelectCollection,
}: HeaderProps) {
  const { lang, t } = useLanguage();
  const { visibleCategories, visibleProducts, data } = useSiteStore();
  const phoneLines = data.settings.phoneLines;
  const getCatLabel = (cat: { label: string; labelAm?: string }) =>
    lang === 'am' && cat.labelAm?.trim() ? cat.labelAm : cat.label;
  const [scrolled, setScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState<NavKey | null>(null);

  // Desktop Collection dropdown state
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownWrapperRef = useRef<HTMLDivElement>(null);
  const dropdownTriggerRef = useRef<HTMLButtonElement>(null);
  const dropdownItemsRef = useRef<Array<HTMLAnchorElement | null>>([]);
  const closeTimeoutRef = useRef<number | null>(null);

  // Desktop Call us dropdown state (two real phone numbers)
  const [callOpen, setCallOpen] = useState(false);
  const callWrapperRef = useRef<HTMLDivElement>(null);
  const callTriggerRef = useRef<HTMLButtonElement>(null);
  const callItemsRef = useRef<Array<HTMLAnchorElement | null>>([]);

  // Mobile overlay state
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileCollectionOpen, setMobileCollectionOpen] = useState(true);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const mobileCloseRef = useRef<HTMLButtonElement>(null);

  // Track manual contact selection so Showroom & Contact can both highlight cleanly
  const manualContactRef = useRef(false);

  const directLinks: ReadonlyArray<{
    key: Exclude<NavKey, 'collection'>;
    id: string;
    label: string;
  }> = [
    { key: 'about', id: 'craft', label: t.nav.about },
    { key: 'showroom', id: 'showroom', label: t.nav.showroom },
    { key: 'contact', id: 'showroom', label: t.nav.contact },
  ];

  const clearCloseTimeout = () => {
    if (closeTimeoutRef.current !== null) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  };

  // Sticky scroll background state + active section highlight
  useEffect(() => {
    const updateScrollState = () => {
      const y = window.scrollY;
      setScrolled(y > 40);

      const probe = y + 140;
      const categoriesEl = document.getElementById('categories');
      const featuredEl = document.getElementById('featured');
      const craftEl = document.getElementById('craft');
      const catalogueEl = document.getElementById('catalogue');
      const showroomEl = document.getElementById('showroom');

      const docBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 80;

      if (docBottom) {
        setActiveNav(manualContactRef.current ? 'contact' : 'showroom');
        return;
      }

      if (showroomEl && probe >= showroomEl.offsetTop) {
        setActiveNav(manualContactRef.current ? 'contact' : 'showroom');
      } else if (catalogueEl && probe >= catalogueEl.offsetTop) {
        manualContactRef.current = false;
        setActiveNav(null);
      } else if (craftEl && probe >= craftEl.offsetTop) {
        manualContactRef.current = false;
        setActiveNav('about');
      } else if (
        (featuredEl && probe >= featuredEl.offsetTop) ||
        (categoriesEl && probe >= categoriesEl.offsetTop)
      ) {
        manualContactRef.current = false;
        setActiveNav('collection');
      } else {
        manualContactRef.current = false;
        setActiveNav(null);
      }
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, []);

  // Close desktop dropdowns on outside click
  useEffect(() => {
    if (!dropdownOpen && !callOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        dropdownOpen &&
        dropdownWrapperRef.current &&
        !dropdownWrapperRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
      if (
        callOpen &&
        callWrapperRef.current &&
        !callWrapperRef.current.contains(event.target as Node)
      ) {
        setCallOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [dropdownOpen, callOpen]);

  // Global Escape handler
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (mobileOpen) {
        setMobileOpen(false);
        requestAnimationFrame(() => hamburgerRef.current?.focus());
      } else if (callOpen) {
        setCallOpen(false);
        requestAnimationFrame(() => callTriggerRef.current?.focus());
      } else if (dropdownOpen) {
        setDropdownOpen(false);
        requestAnimationFrame(() => dropdownTriggerRef.current?.focus());
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, dropdownOpen, callOpen]);

  // Lock body scroll when mobile overlay is open
  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => mobileCloseRef.current?.focus());
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  // Auto-close mobile overlay if viewport grows past 900px
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px)');
    const handleChange = () => {
      if (mq.matches) setMobileOpen(false);
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => () => clearCloseTimeout(), []);

  const handleLinkNavigate = useCallback(
    (
      event: ReactMouseEvent<HTMLAnchorElement>,
      sectionId: string,
      navKey: NavKey | null = null
    ) => {
      event.preventDefault();
      manualContactRef.current = navKey === 'contact';
      setActiveNav(navKey);
      setDropdownOpen(false);
      setCallOpen(false);
      setMobileOpen(false);
      onNavigate(sectionId);
    },
    [onNavigate]
  );

  const handleCollectionSelect = useCallback(
    (event: ReactMouseEvent<HTMLAnchorElement>, group: CollectionGroup) => {
      event.preventDefault();
      manualContactRef.current = false;
      setActiveNav('collection');
      setDropdownOpen(false);
      setCallOpen(false);
      setMobileOpen(false);
      onSelectCollection(group);
    },
    [onSelectCollection]
  );

  const handleDropdownMouseEnter = () => {
    clearCloseTimeout();
    setCallOpen(false);
    setDropdownOpen(true);
  };

  const handleDropdownMouseLeave = () => {
    clearCloseTimeout();
    closeTimeoutRef.current = window.setTimeout(() => {
      setDropdownOpen(false);
    }, 160);
  };

  const handleDropdownTriggerKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>
  ) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setDropdownOpen(true);
      requestAnimationFrame(() => dropdownItemsRef.current[0]?.focus());
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setDropdownOpen((prev) => !prev);
    }
  };

  const handleDropdownItemKeyDown = (
    event: ReactKeyboardEvent<HTMLAnchorElement>,
    index: number
  ) => {
    const count = visibleCategories.length;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      dropdownItemsRef.current[(index + 1) % count]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      dropdownItemsRef.current[(index - 1 + count) % count]?.focus();
    }
  };

  const handleCallTriggerKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>
  ) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setCallOpen(true);
      requestAnimationFrame(() => callItemsRef.current[0]?.focus());
    }
  };

  const handleCallItemKeyDown = (
    event: ReactKeyboardEvent<HTMLAnchorElement>,
    index: number
  ) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      callItemsRef.current[(index + 1) % phoneLines.length]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      callItemsRef.current[
        (index - 1 + phoneLines.length) % phoneLines.length
      ]?.focus();
    }
  };

  const desktopLinkColor = scrolled
    ? 'text-[#1A1A1A] hover:text-[#1A1A1A] dark:text-[#F4EFE5] dark:hover:text-[#F4EFE5]'
    : 'text-[#F4EFE5] hover:text-[#FFFFFF]';

  const subtleIconColor = scrolled
    ? 'text-[#1A1A1A] border-[#1A1A1A]/20 hover:border-[#EA5B0C] hover:text-[#EA5B0C] dark:text-[#F4EFE5] dark:border-[#F4EFE5]/22 dark:hover:border-[#EA5B0C] dark:hover:text-[#EA5B0C]'
    : 'text-[#F4EFE5] border-[#F4EFE5]/30 hover:border-[#EA5B0C] hover:text-[#EA5B0C]';

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 pt-[env(safe-area-inset-top)] transition-[background-color,border-color,backdrop-filter] duration-300 ease-out ${
          scrolled
            ? 'bg-[#F4EFE5]/95 dark:bg-[#121110]/90 backdrop-blur-md border-b border-[#1A1A1A]/15 dark:border-[#F4EFE5]/14 text-[#1A1A1A] dark:text-[#F4EFE5]'
            : 'bg-transparent border-b border-transparent text-[#F4EFE5]'
        }`}
      >
        <div className="mx-auto flex h-14 sm:h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-5 min-[900px]:px-6 xl:px-12">
          {/* 1. Logo: symbol + BOLD */}
          <a
            href="#hero"
            onClick={(e) => handleLinkNavigate(e, 'hero', null)}
            className="bold-nav-focus inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 min-h-[44px] pr-2"
            aria-label={t.nav.homeAria}
          >
            <BrandMark
              className="w-7 h-7 shrink-0"
              tone={scrolled ? 'orange' : 'light'}
            />
            <span className="font-geo text-sm font-semibold tracking-[0.28em]">
              BOLD
            </span>
          </a>

          {/* 2. Desktop Navigation Links (>= 900px) */}
          <nav
            className="hidden min-[900px]:flex items-center gap-5 lg:gap-7 xl:gap-8"
            aria-label={t.nav.mainAria}
          >
            {/* Collection Dropdown */}
            <div
              ref={dropdownWrapperRef}
              className="relative"
              onMouseEnter={handleDropdownMouseEnter}
              onMouseLeave={handleDropdownMouseLeave}
            >
              <button
                ref={dropdownTriggerRef}
                type="button"
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
                aria-controls="collection-dropdown"
                data-active={activeNav === 'collection'}
                onClick={() => {
                  setCallOpen(false);
                  setDropdownOpen((prev) => !prev);
                }}
                onKeyDown={handleDropdownTriggerKeyDown}
                className={`bold-nav-link bold-nav-focus inline-flex items-center gap-1 py-2 font-geo text-[12px] font-medium tracking-[0.18em] uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 ${desktopLinkColor}`}
              >
                <span>{t.nav.collection}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    dropdownOpen ? 'rotate-180 text-[#EA5B0C]' : ''
                  }`}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </button>

              <div
                id="collection-dropdown"
                role="menu"
                aria-label={t.nav.collectionAria}
                data-open={dropdownOpen}
                className="bold-nav-dropdown absolute left-0 top-full pt-3 min-w-[320px]"
              >
                <div className="border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 bg-[#F4EFE5] dark:bg-[#141210] shadow-xl py-2 divide-y divide-[#1A1A1A]/8 dark:divide-[#F4EFE5]/8">
                  {visibleCategories.map((group, idx) => {
                    const count = visibleProducts.filter(
                      (p) => p.group === group.id
                    ).length;
                    return (
                      <a
                        key={group.id}
                        ref={(el) => {
                          dropdownItemsRef.current[idx] = el;
                        }}
                        href={`#featured-${group.id}`}
                        role="menuitem"
                        tabIndex={dropdownOpen ? 0 : -1}
                        onClick={(e) => handleCollectionSelect(e, group.id)}
                        onKeyDown={(e) => handleDropdownItemKeyDown(e, idx)}
                        className="bold-nav-focus group flex items-center justify-between gap-4 px-5 py-3.5 min-h-[52px] text-[#1A1A1A] dark:text-[#F4EFE5] hover:bg-[#ECE5D8] dark:hover:bg-[#1E1A17] hover:text-[#EA5B0C] dark:hover:text-[#EA5B0C] transition-colors duration-150"
                      >
                        <span className="flex items-start gap-3 min-w-0">
                          <span className="font-geo text-[10px] tracking-[0.18em] text-[#EA5B0C] tabular-nums shrink-0 mt-1">
                            {group.index}
                          </span>
                          <span className="flex flex-col min-w-0">
                            <span className="font-geo text-[13px] font-medium tracking-[0.06em] uppercase leading-tight">
                              {getCatLabel(group)}
                            </span>
                            <span className="mt-0.5 font-geo text-[11px] font-normal text-[#544B43] dark:text-[#C5BAA8] leading-snug line-clamp-1">
                              {group.note}
                            </span>
                          </span>
                        </span>
                        <span className="font-geo text-[10px] tracking-[0.16em] text-[#544B43]/80 dark:text-[#C5BAA8]/80 tabular-nums shrink-0 group-hover:text-[#EA5B0C] transition-colors">
                          {String(count).padStart(2, '0')}
                        </span>
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* About, Showroom, Contact */}
            {directLinks.map((link) => (
              <a
                key={link.key}
                href={`#${link.id}`}
                data-active={activeNav === link.key}
                aria-current={activeNav === link.key ? 'true' : undefined}
                onClick={(e) => handleLinkNavigate(e, link.id, link.key)}
                className={`bold-nav-link bold-nav-focus inline-flex items-center py-2 font-geo text-[12px] font-medium tracking-[0.18em] uppercase whitespace-nowrap shrink-0 transition-colors duration-200 ${desktopLinkColor}`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* 3. Right Side Controls (>= 900px) — Theme toggle, Call us (2-number chooser) */}
          <div className="hidden min-[900px]:flex items-center gap-2 xl:gap-2.5 shrink-0">
            {/* Subtle theme toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark' ? t.nav.switchToLight : t.nav.switchToDark
              }
              title={
                theme === 'dark' ? t.nav.lightThemeTitle : t.nav.darkThemeTitle
              }
              className={`bold-nav-focus inline-flex h-9 w-9 items-center justify-center border transition-colors duration-200 cursor-pointer shrink-0 ${subtleIconColor}`}
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5" strokeWidth={1.75} />
              ) : (
                <Moon className="w-3.5 h-3.5" strokeWidth={1.75} />
              )}
            </button>

            {/* Primary CTA: Call us with 2-number chooser */}
            <div ref={callWrapperRef} className="relative shrink-0">
              <button
                ref={callTriggerRef}
                type="button"
                aria-expanded={callOpen}
                aria-haspopup="true"
                aria-controls="call-us-dropdown"
                onClick={() => {
                  setDropdownOpen(false);
                  setCallOpen((prev) => !prev);
                }}
                onKeyDown={handleCallTriggerKeyDown}
                className="bold-nav-focus inline-flex h-10 items-center gap-2 bg-[#EA5B0C] px-4 font-geo text-[11px] font-semibold tracking-[0.18em] uppercase text-[#FFFFFF] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 hover:bg-[#6B2208]"
              >
                <Phone
                  className="w-3.5 h-3.5 shrink-0"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>{t.nav.callUs}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    callOpen ? 'rotate-180' : ''
                  }`}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </button>

              <div
                id="call-us-dropdown"
                role="menu"
                aria-label={t.nav.callMenuAria}
                data-open={callOpen}
                className="bold-nav-dropdown absolute right-0 top-full pt-3 min-w-[236px]"
              >
                <div className="border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 bg-[#F4EFE5] dark:bg-[#141210] shadow-xl py-1.5 divide-y divide-[#1A1A1A]/10 dark:divide-[#F4EFE5]/10">
                  {phoneLines.map((line, idx) => (
                    <a
                      key={line.id}
                      ref={(el) => {
                        callItemsRef.current[idx] = el;
                      }}
                      href={line.href}
                      role="menuitem"
                      tabIndex={callOpen ? 0 : -1}
                      onClick={() => setCallOpen(false)}
                      onKeyDown={(e) => handleCallItemKeyDown(e, idx)}
                      className="bold-nav-focus group flex items-center justify-between gap-3 px-4 py-3 min-h-[48px] text-[#1A1A1A] dark:text-[#F4EFE5] hover:bg-[#ECE5D8] dark:hover:bg-[#1E1A17] transition-colors duration-150"
                    >
                      <span className="flex flex-col">
                        <span className="font-geo text-[10px] font-medium tracking-[0.18em] uppercase text-[#6B2208] dark:text-[#F2813C]">
                          {idx === 0 ? t.nav.line1 : t.nav.line2}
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
              </div>
            </div>
          </div>

          {/* Mobile Right Controls (< 900px) */}
          <div className="min-[900px]:hidden flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark' ? t.nav.switchToLight : t.nav.switchToDark
              }
              className={`bold-nav-focus inline-flex h-11 w-11 items-center justify-center cursor-pointer transition-colors duration-200 active:scale-95 ${
                scrolled
                  ? 'text-[#1A1A1A] dark:text-[#F4EFE5] hover:text-[#EA5B0C]'
                  : 'text-[#F4EFE5] hover:text-[#EA5B0C]'
              }`}
            >
              {theme === 'dark' ? (
                <Sun className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Moon className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>

            <button
              ref={hamburgerRef}
              type="button"
              aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-overlay"
              onClick={() => setMobileOpen((prev) => !prev)}
              className={`bold-nav-focus inline-flex h-11 w-11 items-center justify-center cursor-pointer transition-colors duration-200 active:scale-95 shrink-0 ${
                scrolled ? 'text-[#1A1A1A] dark:text-[#F4EFE5]' : 'text-[#F4EFE5]'
              }`}
            >
              <Menu className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Overlay (< 900px) */}
      <div
        id="mobile-nav-overlay"
        role="dialog"
        aria-modal="true"
        aria-label={t.nav.mobileDialogAria}
        hidden={!mobileOpen}
        className={`bold-nav-overlay bold-overlay-in fixed inset-0 z-[60] text-[#F4EFE5] min-[900px]:hidden ${
          mobileOpen ? 'flex flex-col' : 'hidden'
        }`}
      >
        {/* Overlay Top Row */}
        <div className="flex min-h-[56px] pt-[env(safe-area-inset-top)] shrink-0 items-center justify-between px-4 sm:px-5 border-b border-[#F4EFE5]/12">
          <a
            href="#hero"
            onClick={(e) => handleLinkNavigate(e, 'hero', null)}
            className="bold-nav-focus inline-flex items-center gap-2.5 min-h-[44px] pr-2"
            aria-label={t.nav.homeAria}
          >
            <BrandMark className="w-7 h-7 shrink-0" tone="orange" />
            <span className="font-geo text-sm font-semibold tracking-[0.28em] text-[#F4EFE5]">
              BOLD
            </span>
          </a>

          <button
            ref={mobileCloseRef}
            type="button"
            aria-label={t.nav.closeMenu}
            onClick={() => {
              setMobileOpen(false);
              requestAnimationFrame(() => hamburgerRef.current?.focus());
            }}
            className="bold-nav-focus inline-flex h-11 w-11 items-center justify-center text-[#F4EFE5] hover:text-[#EA5B0C] cursor-pointer transition-colors duration-200"
          >
            <X className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        {/* Overlay Body */}
        <nav
          aria-label={t.nav.mobileAria}
          className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-6 pt-4 pb-6 sm:pt-8 sm:pb-8 flex flex-col justify-between gap-6 sm:gap-10"
        >
          <ul className="flex flex-col divide-y divide-[#F4EFE5]/12">
            {/* Collection Accordion */}
            <li className="py-2">
              <button
                type="button"
                aria-expanded={mobileCollectionOpen}
                aria-controls="mobile-collection-sublinks"
                onClick={() => setMobileCollectionOpen((prev) => !prev)}
                className="bold-nav-focus flex w-full min-h-[56px] items-center justify-between text-left cursor-pointer"
              >
                <span
                  className={`font-display text-2xl sm:text-3xl tracking-tight ${
                    activeNav === 'collection'
                      ? 'text-[#EA5B0C]'
                      : 'text-[#F4EFE5]'
                  }`}
                >
                  {t.nav.collection}
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-[#EA5B0C] transition-transform duration-200 ${
                    mobileCollectionOpen ? 'rotate-180' : ''
                  }`}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </button>

              {mobileCollectionOpen && (
                <ul
                  id="mobile-collection-sublinks"
                  className="mt-1 mb-3 pl-4 border-l border-[#F4EFE5]/18 flex flex-col"
                >
                  {visibleCategories.map((group) => {
                    const count = visibleProducts.filter(
                      (p) => p.group === group.id
                    ).length;
                    return (
                      <li key={group.id}>
                        <a
                          href={`#featured-${group.id}`}
                          onClick={(e) => handleCollectionSelect(e, group.id)}
                          className="bold-nav-focus flex min-h-[48px] items-center justify-between gap-3 py-2 font-geo text-sm tracking-[0.06em] text-[#F4EFE5]/90 hover:text-[#EA5B0C] transition-colors duration-150"
                        >
                          <span className="flex items-baseline gap-3">
                            <span className="text-[11px] text-[#EA5B0C] tabular-nums shrink-0">
                              {group.index}
                            </span>
                            <span className="uppercase tracking-[0.12em] font-medium">
                              {getCatLabel(group)}
                            </span>
                          </span>
                          <span className="text-[11px] text-[#F4EFE5]/50 tabular-nums shrink-0">
                            {String(count).padStart(2, '0')}
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>

            {/* About, Showroom, Contact */}
            {directLinks.map((link) => (
              <li key={link.key} className="py-2">
                <a
                  href={`#${link.id}`}
                  aria-current={activeNav === link.key ? 'true' : undefined}
                  onClick={(e) => handleLinkNavigate(e, link.id, link.key)}
                  className={`bold-nav-focus flex min-h-[52px] items-center font-display text-2xl sm:text-3xl tracking-tight transition-colors duration-150 ${
                    activeNav === link.key
                      ? 'text-[#EA5B0C]'
                      : 'text-[#F4EFE5] hover:text-[#EA5B0C]'
                  }`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          {/* Theme Control */}
          <div className="flex items-center pt-5 border-t border-[#F4EFE5]/15">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark' ? t.nav.switchToLight : t.nav.switchToDark
              }
              className="bold-nav-focus inline-flex h-11 items-center gap-2 border border-[#F4EFE5]/28 px-4 font-geo text-xs uppercase tracking-[0.14em] text-[#F4EFE5] hover:border-[#EA5B0C] hover:text-[#EA5B0C] cursor-pointer transition-colors duration-150"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4" strokeWidth={1.75} />
                  <span>{t.nav.lightLabel}</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4" strokeWidth={1.75} />
                  <span>{t.nav.darkLabel}</span>
                </>
              )}
            </button>
          </div>
        </nav>

        {/* Direct phone lines inside the mobile menu drawer */}
        <div
          className="shrink-0 grid grid-cols-2 gap-px bg-[#F4EFE5]/15 border-t border-[#F4EFE5]/15 pb-[env(safe-area-inset-bottom)]"
          role="region"
          aria-label={t.nav.quickContactAria}
        >
          <a
            href={phoneLines[0]?.href ?? 'tel:+251930036202'}
            className="bold-nav-focus flex min-h-[60px] flex-col items-center justify-center bg-[#EA5B0C] text-[#FFFFFF] active:bg-[#6B2208] active:scale-[0.99] transition-all duration-150 px-2.5 overflow-hidden"
          >
            <span className="inline-flex items-center gap-1.5 font-geo text-[10px] font-semibold tracking-[0.16em] uppercase">
              <Phone className="w-3 h-3 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              {t.nav.line1}
            </span>
            <span className="mt-0.5 font-geo text-[11px] font-medium tabular-nums tracking-[0.02em] truncate max-w-full">
              {phoneLines[0]?.display ?? '+251 93 003 6202'}
            </span>
          </a>
          <a
            href={phoneLines[1]?.href ?? 'tel:+251942636835'}
            className="bold-nav-focus flex min-h-[60px] flex-col items-center justify-center bg-[#121110] text-[#F4EFE5] active:bg-[#1E1A17] active:scale-[0.99] transition-all duration-150 px-2.5 overflow-hidden"
          >
            <span className="inline-flex items-center gap-1.5 font-geo text-[10px] font-semibold tracking-[0.16em] uppercase text-[#EA5B0C]">
              <Phone className="w-3 h-3 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              {t.nav.line2}
            </span>
            <span className="mt-0.5 font-geo text-[11px] font-medium tabular-nums tracking-[0.02em] truncate max-w-full">
              {phoneLines[1]?.display ?? '+251 94 263 6835'}
            </span>
          </a>
        </div>
      </div>
    </>
  );
}
