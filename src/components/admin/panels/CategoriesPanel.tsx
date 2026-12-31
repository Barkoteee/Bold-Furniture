import { useState } from 'react';
import { ArrowDown, ArrowUp, Check, ExternalLink, Eye, EyeOff } from 'lucide-react';
import { useSiteStore, type ManagedCategory } from '../../../store/siteStore';

export function CategoriesPanel() {
  const { sortedCategories, sortedProducts, updateCategory, moveCategory } = useSiteStore();
  const [savedId, setSavedId] = useState<string | null>(null);

  const handleField = (cat: ManagedCategory, patch: Partial<ManagedCategory>) => {
    updateCategory(cat.id, patch);
    setSavedId(cat.id);
    window.setTimeout(() => {
      setSavedId((prev) => (prev === cat.id ? null : prev));
    }, 1400);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-geo text-[10px] font-medium tracking-[0.26em] uppercase text-[#6B2208] dark:text-[#F2813C]">
          Navigation & Structure
        </p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-normal">
          Collection Categories
        </h1>
        <p className="mt-1.5 font-geo text-sm text-[#544B43] dark:text-[#C5BAA8]">
          Changes to category order, labels, descriptions, and PDFs update the header dropdown, collection tabs, and footer links immediately.
        </p>
      </div>

      <div className="space-y-4">
        {sortedCategories.map((cat, idx) => {
          const productCount = sortedProducts.filter((p) => p.group === cat.id).length;
          return (
            <div
              key={cat.id}
              className={`border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-6 space-y-4 ${
                !cat.visible ? 'opacity-70' : ''
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-semibold text-[#EA5B0C] tabular-nums">
                    {cat.index}
                  </span>
                  <h2 className="font-display text-xl font-normal">{cat.label}</h2>
                  <span className="font-mono text-xs text-[#544B43] dark:text-[#C5BAA8] tabular-nums">
                    ({productCount} pieces)
                  </span>
                  {savedId === cat.id && (
                    <span className="inline-flex items-center gap-1 font-geo text-[11px] text-[#16A34A]">
                      <Check className="w-3.5 h-3.5" /> Saved
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveCategory(cat.id, 'up')}
                    title="Move up"
                    aria-label={`Move ${cat.label} up`}
                    className="inline-flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 disabled:opacity-35 hover:border-[#EA5B0C] hover:text-[#EA5B0C] cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4 sm:w-3.5 sm:h-3.5" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sortedCategories.length - 1}
                    onClick={() => moveCategory(cat.id, 'down')}
                    title="Move down"
                    aria-label={`Move ${cat.label} down`}
                    className="inline-flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 disabled:opacity-35 hover:border-[#EA5B0C] hover:text-[#EA5B0C] cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4 sm:w-3.5 sm:h-3.5" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleField(cat, { visible: !cat.visible })}
                    className="inline-flex h-10 sm:h-8 items-center gap-1.5 px-3 border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-[10px] uppercase tracking-[0.14em] hover:border-[#EA5B0C] hover:text-[#EA5B0C] cursor-pointer"
                  >
                    {cat.visible ? (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Visible
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> Hidden
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                    Label (EN)
                  </label>
                  <input
                    type="text"
                    value={cat.label}
                    onChange={(e) => handleField(cat, { label: e.target.value })}
                    className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                  />
                </div>
                <div>
                  <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                    Label (AM)
                  </label>
                  <input
                    type="text"
                    value={cat.labelAm ?? ''}
                    onChange={(e) => handleField(cat, { labelAm: e.target.value })}
                    className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                    Short Description
                  </label>
                  <input
                    type="text"
                    value={cat.note}
                    onChange={(e) => handleField(cat, { note: e.target.value })}
                    className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                <div className="md:col-span-4">
                  <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                    PDF Link Label
                  </label>
                  <input
                    type="text"
                    value={cat.catalogueLabel}
                    onChange={(e) => handleField(cat, { catalogueLabel: e.target.value })}
                    className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                  />
                </div>
                <div className="md:col-span-7">
                  <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                    PDF URL / File Path
                  </label>
                  <input
                    type="text"
                    value={cat.cataloguePdf}
                    onChange={(e) => handleField(cat, { cataloguePdf: e.target.value })}
                    className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-mono text-base sm:text-xs focus:outline-none focus:border-[#EA5B0C]"
                  />
                </div>
                <div className="md:col-span-1 flex md:justify-end">
                  <a
                    href={cat.cataloguePdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 sm:h-10 w-full md:w-10 items-center justify-center gap-2 border border-[#1A1A1A]/18 dark:border-[#F4EFE5]/18 hover:border-[#EA5B0C] hover:text-[#EA5B0C] transition-colors font-geo text-[11px] uppercase tracking-[0.14em]"
                    title="Open PDF"
                  >
                    <ExternalLink className="w-4 h-4" strokeWidth={1.75} />
                    <span className="md:hidden">Open PDF</span>
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
