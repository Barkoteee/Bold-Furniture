/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Loader } from './components/Loader';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Statement } from './components/Statement';
import { Categories } from './components/Categories';
import { FeaturedProducts } from './components/FeaturedProducts';
import { CraftSection } from './components/CraftSection';
import { CatalogueSection } from './components/CatalogueSection';
import { ShowroomSection } from './components/ShowroomSection';
import { Footer } from './components/Footer';
import { QuoteModal } from './components/QuoteModal';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { LanguageProvider } from './i18n/LanguageContext';
import { SiteStoreProvider, useSiteStore } from './store/siteStore';
import type { CollectionGroup } from './data/collection';

gsap.registerPlugin(ScrollTrigger);

type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'bold_furniture_theme';

function isAdminPath(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.pathname.replace(/\/+$/, '') === '/admin';
}

function PublicSite({
  theme,
  onToggleTheme,
  onOpenAdmin,
}: {
  theme: Theme;
  onToggleTheme: () => void;
  onOpenAdmin: () => void;
}) {
  const { visibleCategories, trackPageVisit, trackCategoryView } = useSiteStore();
  const [loaderDone, setLoaderDone] = useState(false);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const [activeCollection, setActiveCollection] =
    useState<CollectionGroup>(() => visibleCategories[0]?.id ?? 'office');
  const [quoteModalState, setQuoteModalState] = useState<{
    open: boolean;
    productId?: string;
    productName?: string;
  }>({ open: false });
  const lenisRef = useRef<Lenis | null>(null);
  const visitedRef = useRef(false);

  // Track one real page visit per mount of the public homepage
  useEffect(() => {
    if (visitedRef.current) return;
    visitedRef.current = true;
    trackPageVisit();
  }, [trackPageVisit]);

  // Ensure active collection stays valid if admin hides a category
  useEffect(() => {
    if (
      visibleCategories.length > 0 &&
      !visibleCategories.some((c) => c.id === activeCollection)
    ) {
      setActiveCollection(visibleCategories[0].id);
    }
  }, [visibleCategories, activeCollection]);

  const handleLoaderComplete = useCallback(() => {
    setLoaderDone(true);
  }, []);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleNavigate = useCallback(
    (sectionId: string, options?: { immediate?: boolean }) => {
      const target = document.getElementById(sectionId);
      if (!target) return;

      const immediate = options?.immediate ?? false;

      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, {
          offset: 0,
          duration: immediate ? 0 : 1.15,
          immediate,
        });
        if (immediate) {
          ScrollTrigger.update();
        }
      } else {
        target.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
      }
    },
    []
  );

  const handleSelectCollection = useCallback(
    (group: CollectionGroup) => {
      setActiveCollection(group);
      trackCategoryView(group);
      handleNavigate('featured', { immediate: true });
    },
    [handleNavigate, trackCategoryView]
  );

  const handleOpenQuote = useCallback((product?: { id?: string; name?: string }) => {
    setQuoteModalState({
      open: true,
      productId: product?.id,
      productName: product?.name,
    });
  }, []);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F4EFE5] dark:bg-[#121110] text-[#1A1A1A] dark:text-[#F4EFE5] selection:bg-[#EA5B0C] selection:text-[#F4EFE5] transition-colors duration-300">
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <Loader onComplete={handleLoaderComplete} />
      <Header
        theme={theme}
        onToggleTheme={onToggleTheme}
        onNavigate={handleNavigate}
        onSelectCollection={handleSelectCollection}
      />

      <main>
        <Hero
          ready={loaderDone}
          onExplore={() => handleNavigate('categories')}
        />
        <Statement />
        <Categories onSelectCollection={handleSelectCollection} />
        <FeaturedProducts
          onInquire={() => handleNavigate('showroom')}
          onRequestQuote={handleOpenQuote}
          activeGroup={activeCollection}
          onGroupChange={(group) => {
            setActiveCollection(group);
            trackCategoryView(group);
          }}
        />
        <CraftSection />
        <CatalogueSection />
        <ShowroomSection theme={theme} />
      </main>

      <Footer
        onNavigate={handleNavigate}
        onSelectCollection={handleSelectCollection}
        onRequestQuote={() => handleOpenQuote()}
        onOpenAdmin={onOpenAdmin}
      />

      <QuoteModal
        open={quoteModalState.open}
        onClose={() => setQuoteModalState({ open: false })}
        initialProductId={quoteModalState.productId}
        initialProductName={quoteModalState.productName}
      />
    </div>
  );
}

export default function App() {
  const [routeIsAdmin, setRouteIsAdmin] = useState<boolean>(() => isAdminPath());
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' || saved === 'light' ? saved : 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    const onPopState = () => setRouteIsAdmin(isAdminPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const navigateTo = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRouteIsAdmin(path === '/admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <LanguageProvider>
      <SiteStoreProvider>
        {routeIsAdmin ? (
          <AdminDashboard
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onBackToSite={() => navigateTo('/')}
          />
        ) : (
          <PublicSite
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onOpenAdmin={() => navigateTo('/admin')}
          />
        )}
      </SiteStoreProvider>
    </LanguageProvider>
  );
}
