import { useState } from 'react';
import { Check, ExternalLink, FileText } from 'lucide-react';
import { useSiteStore } from '../../../store/siteStore';

export function CataloguesPanel() {
  const { data, sortedCategories, updateMainCatalogue, updateCategory } = useSiteStore();
  const [savedBanner, setSavedBanner] = useState(false);

  const main = data.mainCatalogue;
  const flashSaved = () => {
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 1400);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-geo text-[10px] font-medium tracking-[0.26em] uppercase text-[#6B2208] dark:text-[#F2813C]">
            PDF Editions
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-normal">
            Catalogue Manager
          </h1>
        </div>
        {savedBanner && (
          <span className="inline-flex items-center gap-1.5 font-geo text-xs text-[#16A34A]">
            <Check className="w-4 h-4" /> Changes saved live
          </span>
        )}
      </div>

      {/* Main Catalogue 2027 */}
      <div className="border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-normal">Featured Lookbook Edition</h2>
            <p className="font-geo text-xs text-[#544B43] dark:text-[#C5BAA8] mt-0.5 tabular-nums">
              Downloads tracked: {data.analytics.catalogueDownloads['main'] ?? 0} · Previews:{' '}
              {data.analytics.cataloguePreviews['main'] ?? 0}
            </p>
          </div>
          <a
            href={main.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] sm:h-9 w-full sm:w-auto items-center justify-center gap-2 border border-[#1A1A1A]/18 dark:border-[#F4EFE5]/18 px-3.5 font-geo text-[11px] font-medium tracking-[0.14em] uppercase hover:border-[#EA5B0C] hover:text-[#EA5B0C]"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Preview PDF</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          <div className="lg:col-span-3">
            <div className="max-w-[180px] mx-auto lg:max-w-none aspect-[3/4] overflow-hidden border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#6B2208]">
              <img
                src={main.coverImage}
                alt="Catalogue cover"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-9 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                  Eyebrow Label
                </label>
                <input
                  type="text"
                  value={main.eyebrow}
                  onChange={(e) => {
                    updateMainCatalogue({ eyebrow: e.target.value });
                    flashSaved();
                  }}
                  className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                />
              </div>
              <div>
                <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                  Edition Title
                </label>
                <input
                  type="text"
                  value={main.title}
                  onChange={(e) => {
                    updateMainCatalogue({ title: e.target.value });
                    flashSaved();
                  }}
                  className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                />
              </div>
            </div>

            <div>
              <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={main.body}
                onChange={(e) => {
                  updateMainCatalogue({ body: e.target.value });
                  flashSaved();
                }}
                className="w-full p-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                  PDF File Path / URL
                </label>
                <input
                  type="text"
                  value={main.pdfUrl}
                  onChange={(e) => {
                    updateMainCatalogue({ pdfUrl: e.target.value });
                    flashSaved();
                  }}
                  className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-mono text-base sm:text-xs focus:outline-none focus:border-[#EA5B0C]"
                />
              </div>
              <div>
                <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                  Cover Image Path / URL
                </label>
                <input
                  type="text"
                  value={main.coverImage}
                  onChange={(e) => {
                    updateMainCatalogue({ coverImage: e.target.value });
                    flashSaved();
                  }}
                  className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-mono text-base sm:text-xs focus:outline-none focus:border-[#EA5B0C]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                  Download Filename
                </label>
                <input
                  type="text"
                  value={main.downloadFileName}
                  onChange={(e) => {
                    updateMainCatalogue({ downloadFileName: e.target.value });
                    flashSaved();
                  }}
                  className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-mono text-base sm:text-xs focus:outline-none focus:border-[#EA5B0C]"
                />
              </div>
              <div>
                <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                  Download Button Text
                </label>
                <input
                  type="text"
                  value={main.downloadLabel}
                  onChange={(e) => {
                    updateMainCatalogue({ downloadLabel: e.target.value });
                    flashSaved();
                  }}
                  className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                />
              </div>
              <div>
                <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                  Preview Button Text
                </label>
                <input
                  type="text"
                  value={main.previewLabel}
                  onChange={(e) => {
                    updateMainCatalogue({ previewLabel: e.target.value });
                    flashSaved();
                  }}
                  className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Source PDFs */}
      <div className="border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614]">
        <div className="px-4 sm:px-6 py-4 border-b border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10">
          <h2 className="font-display text-lg font-normal">Per-Category PDF Links</h2>
        </div>

        {/* Mobile stacked cards */}
        <div className="md:hidden divide-y divide-[#1A1A1A]/10 dark:divide-[#F4EFE5]/10">
          {sortedCategories.map((cat) => (
            <div key={cat.id} className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-geo text-sm font-medium min-w-0 truncate">
                  <span className="font-mono text-xs text-[#EA5B0C] mr-2 tabular-nums">
                    {cat.index}
                  </span>
                  {cat.label}
                </p>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#544B43] dark:text-[#C5BAA8] tabular-nums shrink-0">
                  {data.analytics.catalogueDownloads[cat.id] ?? 0} clicks
                </span>
              </div>

              <div>
                <label className="block font-geo text-[10px] uppercase tracking-[0.18em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                  Link Label
                </label>
                <input
                  type="text"
                  value={cat.catalogueLabel}
                  onChange={(e) => {
                    updateCategory(cat.id, { catalogueLabel: e.target.value });
                    flashSaved();
                  }}
                  className="w-full h-11 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 font-geo text-base focus:outline-none focus:border-[#EA5B0C]"
                />
              </div>

              <div>
                <label className="block font-geo text-[10px] uppercase tracking-[0.18em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                  PDF Path / URL
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={cat.cataloguePdf}
                    onChange={(e) => {
                      updateCategory(cat.id, { cataloguePdf: e.target.value });
                      flashSaved();
                    }}
                    className="flex-1 min-w-0 h-11 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 font-mono text-base focus:outline-none focus:border-[#EA5B0C]"
                  />
                  <a
                    href={cat.cataloguePdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${cat.label} PDF`}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 hover:border-[#EA5B0C] hover:text-[#EA5B0C]"
                  >
                    <ExternalLink className="w-4 h-4" strokeWidth={1.75} />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left font-geo text-sm min-w-[680px]">
            <thead className="border-b border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 bg-[#F4EFE5]/70 dark:bg-[#1D1A17] text-[10px] uppercase tracking-[0.18em] text-[#544B43] dark:text-[#C5BAA8]">
              <tr>
                <th className="py-2.5 pl-6 pr-3 font-medium">Category</th>
                <th className="py-2.5 px-3 font-medium">Link Label</th>
                <th className="py-2.5 px-3 font-medium">PDF Path / URL</th>
                <th className="py-2.5 px-3 font-medium text-right">Clicks</th>
                <th className="py-2.5 pl-3 pr-6 font-medium text-right">Open</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1A1A]/8 dark:divide-[#F4EFE5]/8">
              {sortedCategories.map((cat) => (
                <tr key={cat.id}>
                  <td className="py-3 pl-6 pr-3 font-medium whitespace-nowrap">
                    <span className="font-mono text-xs text-[#EA5B0C] mr-2 tabular-nums">
                      {cat.index}
                    </span>
                    {cat.label}
                  </td>
                  <td className="py-2 px-3">
                    <input
                      type="text"
                      value={cat.catalogueLabel}
                      onChange={(e) => {
                        updateCategory(cat.id, { catalogueLabel: e.target.value });
                        flashSaved();
                      }}
                      className="w-full h-9 px-2.5 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 font-geo text-xs focus:outline-none focus:border-[#EA5B0C]"
                    />
                  </td>
                  <td className="py-2 px-3">
                    <input
                      type="text"
                      value={cat.cataloguePdf}
                      onChange={(e) => {
                        updateCategory(cat.id, { cataloguePdf: e.target.value });
                        flashSaved();
                      }}
                      className="w-full h-9 px-2.5 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 font-mono text-[11px] focus:outline-none focus:border-[#EA5B0C]"
                    />
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-xs tabular-nums">
                    {data.analytics.catalogueDownloads[cat.id] ?? 0}
                  </td>
                  <td className="py-3 pl-3 pr-6 text-right">
                    <a
                      href={cat.cataloguePdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 w-8 items-center justify-center border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 hover:border-[#EA5B0C] hover:text-[#EA5B0C]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
