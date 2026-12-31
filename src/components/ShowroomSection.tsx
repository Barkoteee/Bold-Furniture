import { type FormEvent, useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Search,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useLanguage } from '../i18n/LanguageContext';
import { useSiteStore } from '../store/siteStore';

interface ShowroomSectionProps {
  theme: 'light' | 'dark';
}

interface LocatedPlace {
  lat: number;
  lng: number;
  label: string;
  address: string;
}

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';

function isQuotaError(err: unknown): boolean {
  const msg = String((err as { message?: string; status?: string; code?: number })?.message || err);
  const status = String((err as { status?: string })?.status || '');
  const code = Number((err as { code?: number })?.code || 0);
  return (
    code === 429 ||
    status === 'RESOURCE_EXHAUSTED' ||
    status === 'OVER_QUERY_LIMIT' ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('QuotaExceededError') ||
    msg.includes('429')
  );
}

interface MapCanvasProps {
  theme: 'light' | 'dark';
  searchQuery: string;
  onPlaceFound: (place: LocatedPlace | null) => void;
  onSearchStatus: (status: string | null) => void;
}

function ShowroomMapCanvas({
  theme,
  searchQuery,
  onPlaceFound,
  onSearchStatus,
}: MapCanvasProps) {
  const { t } = useLanguage();
  const map = useMap();
  const placesLib = useMapsLibrary('places');

  const tRef = useRef(t);
  tRef.current = t;

  const [markerPlace, setMarkerPlace] = useState<LocatedPlace | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);

  // Guard against StrictMode remounts and repeated identical requests
  const inFlightRef = useRef<{ key: string; promise: Promise<void> } | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const onPlaceFoundRef = useRef(onPlaceFound);
  const onSearchStatusRef = useRef(onSearchStatus);
  onPlaceFoundRef.current = onPlaceFound;
  onSearchStatusRef.current = onSearchStatus;

  useEffect(() => {
    if (!placesLib || !map) return;

    const queryKey = searchQuery.trim();
    if (!queryKey || lastFetchedKeyRef.current === queryKey) return;
    if (inFlightRef.current && inFlightRef.current.key === queryKey) return;

    let cancelled = false;

    const runLookup = async () => {
      onSearchStatusRef.current(null);
      try {
        // Places API (New): Place.searchByText (zero legacy PlacesService)
        const { places } = await placesLib.Place.searchByText({
          textQuery: queryKey,
          fields: ['displayName', 'formattedAddress', 'location'],
          maxResultCount: 1,
        });

        if (cancelled) return;
        lastFetchedKeyRef.current = queryKey;

        const match = places?.[0];
        const loc = match?.location;
        if (!match || !loc) {
          onSearchStatusRef.current(tRef.current.showroom.notFoundStatus);
          return;
        }

        const lat = typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat);
        const lng = typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng);
        const located: LocatedPlace = {
          lat,
          lng,
          label: match.displayName || 'BOLD Furniture Showroom',
          address: match.formattedAddress || queryKey,
        };

        setMarkerPlace(located);
        onPlaceFoundRef.current(located);
        map.panTo({ lat, lng });
        map.setZoom(queryKey.toLowerCase() === 'addis ababa, ethiopia' ? 12 : 15);
      } catch (err) {
        if (cancelled) return;
        lastFetchedKeyRef.current = queryKey;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          onSearchStatusRef.current(tRef.current.showroom.quotaStatus);
        } else {
          onSearchStatusRef.current(tRef.current.showroom.errorStatus);
        }
      } finally {
        if (inFlightRef.current?.key === queryKey) {
          inFlightRef.current = null;
        }
      }
    };

    const promise = runLookup();
    inFlightRef.current = { key: queryKey, promise };

    return () => {
      cancelled = true;
    };
  }, [placesLib, map, searchQuery]);

  return (
    <GoogleMap
      mapId="DEMO_MAP_ID"
      defaultCenter={{ lat: 0, lng: 0 }}
      defaultZoom={2}
      colorScheme={theme === 'dark' ? 'DARK' : 'LIGHT'}
      gestureHandling="cooperative"
      disableDefaultUI={false}
      zoomControl={true}
      streetViewControl={false}
      mapTypeControl={false}
      fullscreenControl={true}
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      className="h-full w-full"
    >
      {markerPlace && (
        <AdvancedMarker
          position={{ lat: markerPlace.lat, lng: markerPlace.lng }}
          title={markerPlace.label}
          onClick={() => setInfoOpen((prev) => !prev)}
        >
          <div className="flex h-11 w-11 items-center justify-center bg-[#1A1A1A] border-2 border-[#EA5B0C] shadow-lg cursor-pointer transition-transform duration-200 hover:scale-105">
            <BrandMark className="w-6 h-6" tone="orange" />
          </div>
        </AdvancedMarker>
      )}

      {markerPlace && infoOpen && (
        <InfoWindow
          position={{ lat: markerPlace.lat, lng: markerPlace.lng }}
          onCloseClick={() => setInfoOpen(false)}
          headerDisabled
        >
          <div className="max-w-[230px] p-1 text-[#1A1A1A]">
            <p className="font-display text-base font-normal text-[#1A1A1A]">
              BOLD Furniture
            </p>
            <p className="mt-1 font-geo text-xs leading-snug text-[#544B43]">
              {markerPlace.address}
            </p>
            <p className="mt-1.5 font-geo text-[11px] font-medium tracking-[0.12em] uppercase text-[#EA5B0C]">
              {t.showroom.mapHoursPrefix} {t.showroom.hoursValue}
            </p>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}

export function ShowroomSection({ theme }: ShowroomSectionProps) {
  const { lang, t } = useLanguage();
  const { data } = useSiteStore();
  const s = data.settings;
  const showroomTitle =
    lang === 'am' ? s.bilingual.amShowroomTitle?.trim() || t.showroom.title : t.showroom.title;
  const hoursValue =
    lang === 'am' ? s.bilingual.amHoursValue?.trim() || t.showroom.hoursValue : s.hoursValue;
  const hqLabel = lang === 'am' ? t.showroom.hqLabel : s.hqLabel;
  const hqAddress = lang === 'am' ? t.showroom.hqAddress : s.hqAddress;
  const workshopLabel = lang === 'am' ? t.showroom.workshopLabel : s.workshopLabel;
  const workshopAddress = lang === 'am' ? t.showroom.workshopAddress : s.workshopAddress;
  const hoursLabel = lang === 'am' ? t.showroom.hoursLabel : s.hoursLabel;
  const [searchInput, setSearchInput] = useState('');
  const [selectedSite, setSelectedSite] = useState<'hq' | 'workshop'>('hq');
  const [activeQuery, setActiveQuery] = useState(s.hqMapQuery);
  const [locatedPlace, setLocatedPlace] = useState<LocatedPlace | null>(null);
  const [searchStatus, setSearchStatus] = useState<string | null>(null);

  useEffect(() => {
    setActiveQuery(selectedSite === 'hq' ? s.hqMapQuery : s.workshopMapQuery);
  }, [selectedSite, s.hqMapQuery, s.workshopMapQuery]);

  const handleSelectSite = (site: 'hq' | 'workshop') => {
    setSelectedSite(site);
    setActiveQuery(site === 'hq' ? s.hqMapQuery : s.workshopMapQuery);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (!trimmed) return;
    setActiveQuery(trimmed);
  };

  const directionsQuery = encodeURIComponent(
    locatedPlace ? `${locatedPlace.lat},${locatedPlace.lng}` : activeQuery
  );
  const mapsExternalUrl = `https://www.google.com/maps/search/?api=1&query=${directionsQuery}`;
  const embedMapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(activeQuery)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  return (
    <section
      id="showroom"
      className="relative scroll-mt-14 bg-[#F4EFE5] dark:bg-[#121110] text-[#1A1A1A] dark:text-[#F4EFE5] py-16 sm:py-32 lg:py-40 transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-14 lg:gap-16 items-stretch">
          {/* Left: Showroom details & direct contact channels */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8 lg:gap-12">
            <div>
              <p className="font-geo text-[11px] font-medium tracking-[0.28em] sm:tracking-[0.32em] uppercase text-[#6B2208] dark:text-[#F2813C] mb-3 sm:mb-4">
                {t.showroom.eyebrow}
              </p>
              <h2 className="font-display text-[clamp(1.85rem,4.4vw,3.6rem)] font-normal leading-[1.08] sm:leading-[1.06] text-[#1A1A1A] dark:text-[#F4EFE5]">
                {showroomTitle}
              </h2>
              <p className="mt-4 sm:mt-5 font-geo text-[15px] sm:text-base leading-relaxed text-[#544B43] dark:text-[#C5BAA8] max-w-md">
                {t.showroom.body}
              </p>

              {/* Hairline-separated details */}
              <dl className="mt-7 sm:mt-10 divide-y divide-[#1A1A1A]/14 dark:divide-[#F4EFE5]/14 border-y border-[#1A1A1A]/14 dark:border-[#F4EFE5]/14">
                <div className="py-5 flex items-start gap-4">
                  <MapPin
                    className="w-4 h-4 mt-1 text-[#EA5B0C] shrink-0"
                    strokeWidth={1.75}
                  />
                  <div>
                    <dt className="font-geo text-[11px] tracking-[0.24em] uppercase text-[#6B2208] dark:text-[#F2813C]">
                      {t.showroom.locationLabel}
                    </dt>
                    <dd className="mt-2 flex flex-col gap-3 font-geo text-sm sm:text-base text-[#1A1A1A] dark:text-[#F4EFE5]">
                      <div>
                        <span className="font-semibold text-[#6B2208] dark:text-[#F2813C] mr-2">
                          {hqLabel}:
                        </span>
                        <span>{hqAddress}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-[#6B2208] dark:text-[#F2813C] mr-2">
                          {workshopLabel}:
                        </span>
                        <span>{workshopAddress}</span>
                      </div>
                    </dd>
                  </div>
                </div>

                <div className="py-5 flex items-start gap-4">
                  <Clock
                    className="w-4 h-4 mt-1 text-[#EA5B0C] shrink-0"
                    strokeWidth={1.75}
                  />
                  <div>
                    <dt className="font-geo text-[11px] tracking-[0.24em] uppercase text-[#6B2208] dark:text-[#F2813C]">
                      {hoursLabel}
                    </dt>
                    <dd className="mt-1.5 font-geo text-sm sm:text-base text-[#1A1A1A] dark:text-[#F4EFE5]">
                      {hoursValue}
                    </dd>
                  </div>
                </div>

                <div className="py-5 flex items-start gap-4">
                  <Phone
                    className="w-4 h-4 mt-1 text-[#EA5B0C] shrink-0"
                    strokeWidth={1.75}
                  />
                  <div>
                    <dt className="font-geo text-[11px] tracking-[0.24em] uppercase text-[#6B2208] dark:text-[#F2813C]">
                      {t.showroom.phoneLabel}
                    </dt>
                    <dd className="mt-1.5 flex flex-col gap-0.5">
                      {s.phoneLines.map((phone) => (
                        <a
                          key={phone.id}
                          href={phone.href}
                          className="inline-flex min-h-[38px] sm:min-h-0 items-center font-geo text-sm sm:text-base text-[#1A1A1A] dark:text-[#F4EFE5] tabular-nums hover:text-[#EA5B0C] transition-colors w-fit"
                        >
                          {phone.display}
                        </a>
                      ))}
                    </dd>
                  </div>
                </div>

                <div className="py-5 flex items-start gap-4">
                  <Mail
                    className="w-4 h-4 mt-1 text-[#EA5B0C] shrink-0"
                    strokeWidth={1.75}
                  />
                  <div>
                    <dt className="font-geo text-[11px] tracking-[0.24em] uppercase text-[#6B2208] dark:text-[#F2813C]">
                      {t.showroom.emailLabel}
                    </dt>
                    <dd className="mt-1.5">
                      <a
                        href={`mailto:${s.email}`}
                        className="inline-flex min-h-[38px] sm:min-h-0 items-center font-geo text-sm sm:text-base text-[#1A1A1A] dark:text-[#F4EFE5] hover:text-[#EA5B0C] transition-colors w-fit break-all"
                      >
                        {s.email}
                      </a>
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </div>

          {/* Right: Live interactive Google Maps showroom view */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            {/* Quick HQ / Workshop switcher */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleSelectSite('hq')}
                aria-pressed={selectedSite === 'hq'}
                className={`min-h-[44px] sm:min-h-0 sm:h-9 px-3 sm:px-4 font-geo text-[11px] font-medium tracking-[0.16em] sm:tracking-[0.18em] uppercase border transition-colors cursor-pointer whitespace-nowrap truncate ${
                  selectedSite === 'hq'
                    ? 'bg-[#EA5B0C] border-[#EA5B0C] text-[#FFFFFF]'
                    : 'border-[#1A1A1A]/20 dark:border-[#F4EFE5]/22 text-[#1A1A1A] dark:text-[#F4EFE5] hover:border-[#EA5B0C] hover:text-[#EA5B0C]'
                }`}
              >
                {t.showroom.hqLabel}
              </button>
              <button
                type="button"
                onClick={() => handleSelectSite('workshop')}
                aria-pressed={selectedSite === 'workshop'}
                className={`min-h-[44px] sm:min-h-0 sm:h-9 px-3 sm:px-4 font-geo text-[11px] font-medium tracking-[0.16em] sm:tracking-[0.18em] uppercase border transition-colors cursor-pointer whitespace-nowrap truncate ${
                  selectedSite === 'workshop'
                    ? 'bg-[#EA5B0C] border-[#EA5B0C] text-[#FFFFFF]'
                    : 'border-[#1A1A1A]/20 dark:border-[#F4EFE5]/22 text-[#1A1A1A] dark:text-[#F4EFE5] hover:border-[#EA5B0C] hover:text-[#EA5B0C]'
                }`}
              >
                {t.showroom.workshopLabel}
              </button>
            </div>

            {/* Clean search bar backed by Places API (New) */}
            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-col sm:flex-row items-stretch gap-2.5"
            >
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[#544B43] dark:text-[#C5BAA8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.75}
                />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={t.showroom.searchPlaceholder}
                  aria-label={t.showroom.searchAria}
                  className="w-full h-11 pl-10 pr-4 bg-[#ECE5D8] dark:bg-[#1B1816] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-geo text-base sm:text-sm text-[#1A1A1A] dark:text-[#F4EFE5] placeholder:text-[#544B43]/75 dark:placeholder:text-[#C5BAA8]/70 focus:outline-none focus:border-[#EA5B0C] transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 sm:contents gap-2.5">
                <button
                  type="submit"
                  className="h-11 px-4 sm:px-5 bg-[#1A1A1A] dark:bg-[#EA5B0C] text-[#F4EFE5] font-geo text-xs font-medium tracking-[0.18em] sm:tracking-[0.2em] uppercase hover:bg-[#6B2208] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.showroom.locateBtn}
                </button>

                <a
                  href={mapsExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 px-4 border border-[#1A1A1A]/20 dark:border-[#F4EFE5]/22 font-geo text-[11px] font-medium tracking-[0.16em] sm:tracking-[0.18em] uppercase text-[#1A1A1A] dark:text-[#F4EFE5] hover:border-[#EA5B0C] hover:text-[#EA5B0C] transition-colors whitespace-nowrap"
                >
                  <span>{t.showroom.openMapBtn}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                </a>
              </div>
            </form>

            {searchStatus && (
              <p role="status" className="font-geo text-xs text-[#6B2208] dark:text-[#F2813C]">
                {searchStatus}
              </p>
            )}

            <div className="relative w-full h-[320px] sm:h-[420px] lg:h-[520px] overflow-hidden border border-[#1A1A1A]/14 dark:border-[#F4EFE5]/14 bg-[#ECE5D8] dark:bg-[#1B1816]">
              {MAPS_API_KEY ? (
                <APIProvider
                  apiKey={MAPS_API_KEY}
                  libraries={['places', 'marker']}
                  language="en"
                  region="ET"
                >
                  <ShowroomMapCanvas
                    theme={theme}
                    searchQuery={activeQuery}
                    onPlaceFound={setLocatedPlace}
                    onSearchStatus={setSearchStatus}
                  />
                </APIProvider>
              ) : (
                <iframe
                  key={embedMapUrl}
                  title={`${t.showroom.title} — ${activeQuery}`}
                  src={embedMapUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
