import { useMemo, useState, type FormEvent } from 'react';
import { Check, Copy, ExternalLink, FileText, Plus, Search, Trash2 } from 'lucide-react';
import { useSiteStore } from '../../../store/siteStore';

export function MediaPanel() {
  const { allMediaAssets, addCustomMedia, deleteCustomMedia } = useSiteStore();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'image' | 'pdf'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [type, setType] = useState<'image' | 'pdf'>('image');
  const [tag, setTag] = useState('Custom');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allMediaAssets.filter((asset) => {
      if (typeFilter !== 'all' && asset.type !== typeFilter) return false;
      if (!q) return true;
      return (
        asset.label.toLowerCase().includes(q) ||
        asset.url.toLowerCase().includes(q) ||
        asset.tag.toLowerCase().includes(q)
      );
    });
  }, [allMediaAssets, search, typeFilter]);

  const handleCopy = (id: string, assetUrl: string) => {
    navigator.clipboard?.writeText(assetUrl).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1400);
  };

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    addCustomMedia({ label, url, type, tag });
    setLabel('');
    setUrl('');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-geo text-[10px] font-medium tracking-[0.26em] uppercase text-[#6B2208] dark:text-[#F2813C]">
          Asset Browser
        </p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-normal">
          Media Library ({filtered.length})
        </h1>
        <p className="mt-1 font-geo text-xs text-[#544B43] dark:text-[#C5BAA8]">
          Register hosted image or PDF URLs here to reuse across products, Five Rooms, and catalogues.
        </p>
      </div>

      {/* Add asset URL form */}
      <form
        onSubmit={handleAdd}
        className="border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-3">
          <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
            Asset Label
          </label>
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Walnut Dining Table"
            className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
          />
        </div>
        <div className="md:col-span-4">
          <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
            URL / Path *
          </label>
          <input
            type="text"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="/assets/... or https://..."
            className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-mono text-base sm:text-xs focus:outline-none focus:border-[#EA5B0C]"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
            Type
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as 'image' | 'pdf')}
            className="w-full h-11 sm:h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
          >
            <option value="image">Image</option>
            <option value="pdf">PDF</option>
          </select>
        </div>
        <div className="md:col-span-1">
          <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
            Tag
          </label>
          <input
            type="text"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            className="w-full h-11 sm:h-10 px-3 sm:px-2.5 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-xs focus:outline-none focus:border-[#EA5B0C]"
          />
        </div>
        <div className="md:col-span-2">
          <button
            type="submit"
            className="w-full min-h-[44px] sm:h-10 inline-flex items-center justify-center gap-1.5 bg-[#EA5B0C] hover:bg-[#6B2208] text-[#FFFFFF] font-geo text-[11px] font-semibold tracking-[0.16em] uppercase cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Register</span>
          </button>
        </div>
      </form>

      {/* Search & filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#544B43] dark:text-[#C5BAA8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assets by label, URL, or tag..."
            className="w-full h-11 sm:h-10 pl-9 pr-3 bg-[#FFFFFF] dark:bg-[#181614] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
          />
        </div>
        <div className="grid grid-cols-3 sm:flex items-center gap-1.5">
          {(['all', 'image', 'pdf'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`min-h-[44px] sm:h-10 px-4 border font-geo text-[11px] font-medium uppercase tracking-[0.14em] cursor-pointer ${
                typeFilter === t
                  ? 'bg-[#EA5B0C] border-[#EA5B0C] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] dark:bg-[#181614] border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 hover:border-[#EA5B0C]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-4">
        {filtered.map((asset) => (
          <div
            key={asset.id}
            className="border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] flex flex-col"
          >
            <div className="aspect-[16/10] bg-[#ECE5D8] dark:bg-[#24201C] overflow-hidden flex items-center justify-center">
              {asset.type === 'image' ? (
                <img
                  src={asset.url}
                  alt={asset.label}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-[#6B2208] dark:text-[#F2813C]">
                  <FileText className="w-9 h-9" strokeWidth={1.5} />
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
                    PDF Document
                  </span>
                </div>
              )}
            </div>

            <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#EA5B0C]">
                  {asset.tag}
                </p>
                <p className="font-geo text-sm font-medium truncate mt-0.5">{asset.label}</p>
                <p className="font-mono text-[10px] text-[#544B43] dark:text-[#C5BAA8] truncate mt-0.5">
                  {asset.url}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#1A1A1A]/8 dark:border-[#F4EFE5]/8">
                <button
                  type="button"
                  onClick={() => handleCopy(asset.id, asset.url)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 pr-2 font-geo text-xs sm:text-[11px] hover:text-[#EA5B0C] cursor-pointer"
                >
                  {copiedId === asset.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#16A34A]" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy URL
                    </>
                  )}
                </button>
                <div className="flex items-center gap-1">
                  <a
                    href={asset.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 w-9 items-center justify-center text-[#544B43] dark:text-[#C5BAA8] hover:text-[#EA5B0C]"
                    title="Open asset"
                    aria-label={`Open ${asset.label}`}
                  >
                    <ExternalLink className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                  </a>
                  {asset.custom && (
                    <button
                      type="button"
                      onClick={() => deleteCustomMedia(asset.id)}
                      className="inline-flex h-9 w-9 items-center justify-center text-[#544B43] hover:text-[#DC2626] cursor-pointer"
                      title="Delete custom entry"
                      aria-label={`Delete ${asset.label}`}
                    >
                      <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
