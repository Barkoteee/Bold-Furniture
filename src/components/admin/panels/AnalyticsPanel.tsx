import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useSiteStore } from '../../../store/siteStore';

export function AnalyticsPanel() {
  const { data, sortedProducts, sortedCategories, isOwner, resetAnalytics } = useSiteStore();
  const [confirmReset, setConfirmReset] = useState(false);

  const productViewEntries = sortedProducts
    .map((p) => ({
      id: p.id,
      name: p.name,
      group: p.group,
      views: data.analytics.productViews[p.id] ?? 0,
    }))
    .sort((a, b) => b.views - a.views);

  const categoryEntries = sortedCategories
    .map((c) => ({
      id: c.id,
      label: c.label,
      views: data.analytics.categoryViews[c.id] ?? 0,
      downloads: data.analytics.catalogueDownloads[c.id] ?? 0,
    }))
    .sort((a, b) => b.views - a.views);

  const totalViews = productViewEntries.reduce((s, x) => s + x.views, 0);
  const totalDownloads = Object.values(data.analytics.catalogueDownloads).reduce(
    (s, x) => s + x,
    0
  );
  const totalPreviews = Object.values(data.analytics.cataloguePreviews).reduce(
    (s, x) => s + x,
    0
  );

  const maxProductView = Math.max(1, ...productViewEntries.map((p) => p.views));
  const maxCategoryView = Math.max(1, ...categoryEntries.map((c) => c.views));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-geo text-[10px] font-medium tracking-[0.26em] uppercase text-[#6B2208] dark:text-[#F2813C]">
            Real Visitor Tracking
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-normal">
            Performance Insights
          </h1>
          <p className="mt-1 font-geo text-xs text-[#544B43] dark:text-[#C5BAA8]">
            Counts reflect actual clicks recorded in this browser. Connect Supabase later for global multi-visitor analytics.
          </p>
        </div>

        {isOwner && (
          <div>
            {confirmReset ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-geo text-xs text-[#DC2626]">Reset all counts?</span>
                <button
                  type="button"
                  onClick={() => {
                    resetAnalytics();
                    setConfirmReset(false);
                  }}
                  className="min-h-[44px] sm:h-9 px-3.5 bg-[#DC2626] text-[#FFFFFF] font-geo text-[11px] uppercase cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[44px] sm:h-9 px-3.5 border border-[#1A1A1A]/20 dark:border-[#F4EFE5]/20 font-geo text-[11px] uppercase cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[44px] sm:h-10 w-full sm:w-auto items-center justify-center gap-2 border border-[#1A1A1A]/18 dark:border-[#F4EFE5]/18 bg-[#FFFFFF] dark:bg-[#181614] px-4 font-geo text-[11px] font-medium tracking-[0.16em] uppercase hover:border-[#DC2626] hover:text-[#DC2626] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Counts</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#1A1A1A]/10 dark:bg-[#F4EFE5]/10 border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12">
        <div className="bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-5 min-w-0">
          <p className="font-geo text-[10px] tracking-[0.18em] sm:tracking-[0.22em] uppercase text-[#544B43] dark:text-[#C5BAA8] leading-snug">
            Homepage Visits
          </p>
          <p className="mt-1.5 sm:mt-2 font-mono text-2xl sm:text-3xl tabular-nums">
            {data.analytics.pageVisits}
          </p>
        </div>
        <div className="bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-5 min-w-0">
          <p className="font-geo text-[10px] tracking-[0.18em] sm:tracking-[0.22em] uppercase text-[#544B43] dark:text-[#C5BAA8] leading-snug">
            Product Detail Views
          </p>
          <p className="mt-1.5 sm:mt-2 font-mono text-2xl sm:text-3xl tabular-nums">
            {totalViews}
          </p>
        </div>
        <div className="bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-5 min-w-0">
          <p className="font-geo text-[10px] tracking-[0.18em] sm:tracking-[0.22em] uppercase text-[#544B43] dark:text-[#C5BAA8] leading-snug">
            PDF Downloads
          </p>
          <p className="mt-1.5 sm:mt-2 font-mono text-2xl sm:text-3xl tabular-nums">
            {totalDownloads}
          </p>
        </div>
        <div className="bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-5 min-w-0">
          <p className="font-geo text-[10px] tracking-[0.18em] sm:tracking-[0.22em] uppercase text-[#544B43] dark:text-[#C5BAA8] leading-snug">
            PDF Previews
          </p>
          <p className="mt-1.5 sm:mt-2 font-mono text-2xl sm:text-3xl tabular-nums">
            {totalPreviews}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        {/* Category interest */}
        <div className="lg:col-span-5 border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-6 space-y-4">
          <h2 className="font-display text-lg font-normal pb-3 border-b border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10">
            Category Interest
          </h2>
          {categoryEntries.map((entry) => (
            <div key={entry.id} className="space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 font-geo text-sm">
                <span className="font-medium">{entry.label}</span>
                <span className="font-mono text-xs text-[#544B43] dark:text-[#C5BAA8] tabular-nums whitespace-nowrap">
                  {entry.views} views · {entry.downloads} PDFs
                </span>
              </div>
              <div className="h-2 bg-[#ECE5D8] dark:bg-[#26221F] overflow-hidden">
                <div
                  className="h-full bg-[#EA5B0C]"
                  style={{ width: `${Math.round((entry.views / maxCategoryView) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Product views */}
        <div className="lg:col-span-7 border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-6 space-y-4">
          <h2 className="font-display text-lg font-normal pb-3 border-b border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10">
            Most Viewed Products
          </h2>
          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {productViewEntries.slice(0, 12).map((item) => (
              <div key={item.id} className="space-y-1">
                <div className="flex items-center justify-between gap-4 font-geo text-sm">
                  <span className="truncate">
                    <span className="font-medium">{item.name}</span>{' '}
                    <span className="font-mono text-[10px] uppercase text-[#6B2208] dark:text-[#F2813C]">
                      {item.group}
                    </span>
                  </span>
                  <span className="font-mono text-xs tabular-nums shrink-0">{item.views}</span>
                </div>
                <div className="h-1.5 bg-[#ECE5D8] dark:bg-[#26221F] overflow-hidden">
                  <div
                    className="h-full bg-[#1A1A1A] dark:bg-[#EA5B0C]"
                    style={{ width: `${Math.round((item.views / maxProductView) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
