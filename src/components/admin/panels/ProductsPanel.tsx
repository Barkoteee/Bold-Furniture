import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { type CollectionGroup } from '../../../data/collection';
import { useSiteStore, type ManagedProduct } from '../../../store/siteStore';

type ProductDraft = {
  id?: string;
  group: CollectionGroup;
  series: string;
  modelCode: string;
  name: string;
  category: string;
  summary: string;
  specs: string;
  image: string;
  imageAlt: string;
  imageFit: 'cover' | 'contain';
  visible: boolean;
  featured: boolean;
  nameAm: string;
  seriesAm: string;
  categoryAm: string;
  summaryAm: string;
};

const EMPTY_DRAFT: ProductDraft = {
  group: 'office',
  series: '',
  modelCode: '',
  name: '',
  category: '',
  summary: '',
  specs: '',
  image: '/assets/bella/exec_desk_main.webp',
  imageAlt: '',
  imageFit: 'cover',
  visible: true,
  featured: false,
  nameAm: '',
  seriesAm: '',
  categoryAm: '',
  summaryAm: '',
};

export function ProductsPanel() {
  const {
    sortedProducts,
    sortedCategories,
    allMediaAssets,
    data,
    saveProduct,
    deleteProduct,
    toggleProductVisibility,
    toggleProductFeatured,
    moveProduct,
    duplicateProduct,
  } = useSiteStore();

  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<'all' | CollectionGroup>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'visible' | 'hidden'>('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draft, setDraft] = useState<ProductDraft>(EMPTY_DRAFT);
  const [showPicker, setShowPicker] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  const imageAssets = useMemo(
    () => allMediaAssets.filter((a) => a.type === 'image'),
    [allMediaAssets]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sortedProducts.filter((p) => {
      if (groupFilter !== 'all' && p.group !== groupFilter) return false;
      if (statusFilter === 'visible' && !p.visible) return false;
      if (statusFilter === 'hidden' && p.visible) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.series.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.modelCode ?? '').toLowerCase().includes(q)
      );
    });
  }, [sortedProducts, search, groupFilter, statusFilter]);

  const openCreate = () => {
    setDraft({
      ...EMPTY_DRAFT,
      group: groupFilter === 'all' ? 'office' : groupFilter,
    });
    setFormError('');
    setShowPicker(false);
    setDrawerOpen(true);
  };

  const openEdit = (product: ManagedProduct) => {
    setDraft({
      id: product.id,
      group: product.group,
      series: product.series,
      modelCode: product.modelCode ?? '',
      name: product.name,
      category: product.category,
      summary: product.summary,
      specs: product.specs ?? '',
      image: product.image,
      imageAlt: product.imageAlt,
      imageFit: product.imageFit ?? 'cover',
      visible: product.visible,
      featured: product.featured,
      nameAm: product.nameAm ?? '',
      seriesAm: product.seriesAm ?? '',
      categoryAm: product.categoryAm ?? '',
      summaryAm: product.summaryAm ?? '',
    });
    setFormError('');
    setShowPicker(false);
    setDrawerOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      setFormError('Product name is required.');
      return;
    }
    if (!draft.image.trim()) {
      setFormError('Please provide an image URL or pick one from the library.');
      return;
    }

    saveProduct({
      id: draft.id,
      group: draft.group,
      series: draft.series.trim() || 'Signature Series',
      modelCode: draft.modelCode.trim() || undefined,
      name: draft.name.trim(),
      category: draft.category.trim() || draft.group,
      summary: draft.summary.trim(),
      specs: draft.specs.trim() || undefined,
      image: draft.image.trim(),
      imageAlt: draft.imageAlt.trim() || draft.name.trim(),
      imageFit: draft.imageFit,
      visible: draft.visible,
      featured: draft.featured,
      layoutSpan: 'md:col-span-6',
      aspectClass: 'aspect-[4/3]',
      nameAm: draft.nameAm.trim(),
      seriesAm: draft.seriesAm.trim(),
      categoryAm: draft.categoryAm.trim(),
      summaryAm: draft.summaryAm.trim(),
    });
    setDrawerOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-geo text-[10px] font-medium tracking-[0.26em] uppercase text-[#6B2208] dark:text-[#F2813C]">
            Catalog Management
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-normal">
            Products ({filteredProducts.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[44px] sm:h-10 items-center justify-center gap-2 bg-[#EA5B0C] hover:bg-[#6B2208] px-4 font-geo text-[11px] font-semibold tracking-[0.16em] uppercase text-[#FFFFFF] transition-colors cursor-pointer whitespace-nowrap w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" strokeWidth={2} />
          <span>Add Product</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <Search
            className="w-4 h-4 text-[#544B43] dark:text-[#C5BAA8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, series, model code..."
            className="w-full h-11 sm:h-10 pl-9 pr-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
          />
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <select
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value as 'all' | CollectionGroup)}
            aria-label="Filter by category"
            className="h-11 sm:h-10 w-full sm:w-auto px-2.5 sm:px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-xs sm:uppercase sm:tracking-[0.12em] focus:outline-none focus:border-[#EA5B0C] min-w-0"
          >
            <option value="all">All Categories</option>
            {sortedCategories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'visible' | 'hidden')}
            aria-label="Filter by visibility"
            className="h-11 sm:h-10 w-full sm:w-auto px-2.5 sm:px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-xs sm:uppercase sm:tracking-[0.12em] focus:outline-none focus:border-[#EA5B0C] min-w-0"
          >
            <option value="all">All Status</option>
            <option value="visible">Visible</option>
            <option value="hidden">Hidden</option>
          </select>
        </div>
      </div>

      {/* Product Data Table (md+) & Compact Cards (mobile) */}
      <div className="border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614]">
        {filteredProducts.length === 0 ? (
          <div className="py-14 px-4 text-center space-y-3">
            <p className="font-geo text-sm font-medium">No matching products found</p>
            <p className="font-geo text-xs text-[#544B43] dark:text-[#C5BAA8]">
              Adjust your filters or add a new furniture piece to the catalog.
            </p>
            <button
              type="button"
              onClick={openCreate}
              className="mt-2 inline-flex min-h-[44px] sm:h-9 items-center gap-2 bg-[#EA5B0C] px-4 font-geo text-[11px] font-semibold tracking-[0.16em] uppercase text-[#FFFFFF] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add First Product</span>
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Product Cards */}
            <div className="md:hidden divide-y divide-[#1A1A1A]/10 dark:divide-[#F4EFE5]/10">
              {filteredProducts.map((product) => {
                const views = data.analytics.productViews[product.id] ?? 0;
                const isConfirming = confirmDeleteId === product.id;
                return (
                  <div
                    key={product.id}
                    className={`p-3.5 space-y-3 ${!product.visible ? 'opacity-70' : ''}`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-16 aspect-[4/3] shrink-0 overflow-hidden border border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 ${
                          product.imageFit === 'contain'
                            ? 'bg-[#FFFFFF]'
                            : 'bg-[#ECE5D8] dark:bg-[#26221F]'
                        }`}
                      >
                        <img
                          src={product.image}
                          alt=""
                          loading="lazy"
                          className={`w-full h-full ${
                            product.imageFit === 'contain'
                              ? 'object-contain p-0.5'
                              : 'object-cover'
                          }`}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-geo text-sm font-medium leading-snug line-clamp-2">
                            {product.name}
                          </p>
                          <span
                            className={`font-mono text-[10px] uppercase tracking-[0.1em] shrink-0 pt-0.5 ${
                              product.visible ? 'text-[#16A34A]' : 'text-[#D97706]'
                            }`}
                          >
                            {product.visible ? 'Visible' : 'Hidden'}
                          </span>
                        </div>
                        <p className="mt-0.5 font-geo text-xs text-[#544B43] dark:text-[#C5BAA8] truncate">
                          {product.series} · {product.category}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#544B43] dark:text-[#C5BAA8] tabular-nums">
                          <span className="text-[#6B2208] dark:text-[#F2813C]">
                            {product.group}
                          </span>
                          <span>· {product.modelCode ?? 'No code'}</span>
                          <span>· {views} views</span>
                        </div>
                      </div>
                    </div>

                    {isConfirming ? (
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#1A1A1A]/8 dark:border-[#F4EFE5]/8">
                        <span className="font-geo text-xs font-medium text-[#DC2626]">
                          Delete this product?
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[40px] px-3.5 border border-[#1A1A1A]/20 dark:border-[#F4EFE5]/20 font-geo text-[11px] uppercase tracking-[0.12em] cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              deleteProduct(product.id);
                              setConfirmDeleteId(null);
                            }}
                            className="min-h-[40px] px-3.5 bg-[#DC2626] text-[#FFFFFF] font-geo text-[11px] font-semibold uppercase tracking-[0.12em] cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-7 gap-1 pt-2 border-t border-[#1A1A1A]/8 dark:border-[#F4EFE5]/8">
                        <button
                          type="button"
                          aria-label="Move up in category"
                          onClick={() => moveProduct(product.id, 'up')}
                          className="inline-flex h-10 items-center justify-center border border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 text-[#544B43] dark:text-[#C5BAA8] active:border-[#EA5B0C] active:text-[#EA5B0C] cursor-pointer"
                        >
                          <ArrowUp className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          aria-label="Move down in category"
                          onClick={() => moveProduct(product.id, 'down')}
                          className="inline-flex h-10 items-center justify-center border border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 text-[#544B43] dark:text-[#C5BAA8] active:border-[#EA5B0C] active:text-[#EA5B0C] cursor-pointer"
                        >
                          <ArrowDown className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          aria-label={product.featured ? 'Remove featured' : 'Mark featured'}
                          onClick={() => toggleProductFeatured(product.id)}
                          className={`inline-flex h-10 items-center justify-center border border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 cursor-pointer ${
                            product.featured
                              ? 'text-[#EA5B0C] border-[#EA5B0C]/40'
                              : 'text-[#544B43]/60 dark:text-[#C5BAA8]/50'
                          }`}
                        >
                          <Star
                            className="w-4 h-4"
                            strokeWidth={1.75}
                            fill={product.featured ? 'currentColor' : 'none'}
                          />
                        </button>
                        <button
                          type="button"
                          aria-label={product.visible ? 'Hide from website' : 'Show on website'}
                          onClick={() => toggleProductVisibility(product.id)}
                          className="inline-flex h-10 items-center justify-center border border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 text-[#544B43] dark:text-[#C5BAA8] active:border-[#EA5B0C] active:text-[#EA5B0C] cursor-pointer"
                        >
                          {product.visible ? (
                            <Eye className="w-4 h-4" strokeWidth={1.75} />
                          ) : (
                            <EyeOff className="w-4 h-4" strokeWidth={1.75} />
                          )}
                        </button>
                        <button
                          type="button"
                          aria-label="Duplicate as hidden draft"
                          onClick={() => duplicateProduct(product.id)}
                          className="inline-flex h-10 items-center justify-center border border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 text-[#544B43] dark:text-[#C5BAA8] active:border-[#EA5B0C] active:text-[#EA5B0C] cursor-pointer"
                        >
                          <Copy className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          aria-label="Edit product"
                          onClick={() => openEdit(product)}
                          className="inline-flex h-10 items-center justify-center border border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 text-[#1A1A1A] dark:text-[#F4EFE5] active:border-[#EA5B0C] active:text-[#EA5B0C] cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          aria-label="Delete product"
                          onClick={() => setConfirmDeleteId(product.id)}
                          className="inline-flex h-10 items-center justify-center border border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 text-[#544B43] dark:text-[#C5BAA8] active:border-[#DC2626] active:text-[#DC2626] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop Data Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left font-geo text-sm min-w-[760px]">
            <thead className="border-b border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#F4EFE5]/70 dark:bg-[#1D1A17] text-[10px] uppercase tracking-[0.18em] text-[#544B43] dark:text-[#C5BAA8]">
              <tr>
                <th className="py-3 pl-4 pr-3 font-medium">Product</th>
                <th className="py-3 px-3 font-medium">Category</th>
                <th className="py-3 px-3 font-medium">Model</th>
                <th className="py-3 px-3 font-medium text-right">Views</th>
                <th className="py-3 px-3 font-medium">Status</th>
                <th className="py-3 pl-3 pr-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1A1A]/8 dark:divide-[#F4EFE5]/8">
              {filteredProducts.map((product) => {
                const views = data.analytics.productViews[product.id] ?? 0;
                const isConfirming = confirmDeleteId === product.id;
                return (
                  <tr
                    key={product.id}
                    className={`hover:bg-[#F4EFE5]/50 dark:hover:bg-[#221F1C] transition-colors ${
                      !product.visible ? 'opacity-65' : ''
                    }`}
                  >
                    <td className="py-2.5 pl-4 pr-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-12 h-9 shrink-0 overflow-hidden border border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 ${
                            product.imageFit === 'contain' ? 'bg-[#FFFFFF]' : 'bg-[#ECE5D8] dark:bg-[#26221F]'
                          }`}
                        >
                          <img
                            src={product.image}
                            alt=""
                            loading="lazy"
                            className={`w-full h-full ${
                              product.imageFit === 'contain' ? 'object-contain p-0.5' : 'object-cover'
                            }`}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium truncate max-w-[260px]">
                            {product.name}
                          </p>
                          <p className="text-[11px] text-[#544B43] dark:text-[#C5BAA8] truncate">
                            {product.series} · {product.category}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-2.5 px-3 font-mono text-[11px] uppercase tracking-[0.1em] text-[#6B2208] dark:text-[#F2813C]">
                      {product.group}
                    </td>

                    <td className="py-2.5 px-3 font-mono text-xs text-[#544B43] dark:text-[#C5BAA8] tabular-nums">
                      {product.modelCode ?? '—'}
                    </td>

                    <td className="py-2.5 px-3 text-right font-mono text-xs tabular-nums">
                      {views}
                    </td>

                    <td className="py-2.5 px-3 font-mono text-[10px] uppercase tracking-[0.12em]">
                      <span className={product.visible ? 'text-[#16A34A]' : 'text-[#D97706]'}>
                        {product.visible ? 'Visible' : 'Hidden'}
                      </span>
                    </td>

                    <td className="py-2.5 pl-3 pr-4">
                      {isConfirming ? (
                        <div className="flex items-center justify-end gap-2">
                          <span className="font-geo text-[11px] text-[#DC2626]">Delete?</span>
                          <button
                            type="button"
                            onClick={() => {
                              deleteProduct(product.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2.5 py-1 bg-[#DC2626] text-[#FFFFFF] font-geo text-[10px] font-semibold uppercase tracking-[0.12em] cursor-pointer"
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1 border border-[#1A1A1A]/20 dark:border-[#F4EFE5]/20 font-geo text-[10px] uppercase tracking-[0.12em] cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            title="Move up in category"
                            onClick={() => moveProduct(product.id, 'up')}
                            className="inline-flex h-8 w-8 items-center justify-center text-[#544B43] dark:text-[#C5BAA8] hover:text-[#EA5B0C] cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            title="Move down in category"
                            onClick={() => moveProduct(product.id, 'down')}
                            className="inline-flex h-8 w-8 items-center justify-center text-[#544B43] dark:text-[#C5BAA8] hover:text-[#EA5B0C] cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            title={product.featured ? 'Remove featured' : 'Mark featured'}
                            onClick={() => toggleProductFeatured(product.id)}
                            className={`inline-flex h-8 w-8 items-center justify-center cursor-pointer ${
                              product.featured
                                ? 'text-[#EA5B0C]'
                                : 'text-[#544B43]/50 dark:text-[#C5BAA8]/40 hover:text-[#EA5B0C]'
                            }`}
                          >
                            <Star
                              className="w-3.5 h-3.5"
                              strokeWidth={1.75}
                              fill={product.featured ? 'currentColor' : 'none'}
                            />
                          </button>
                          <button
                            type="button"
                            title={product.visible ? 'Hide from website' : 'Show on website'}
                            onClick={() => toggleProductVisibility(product.id)}
                            className="inline-flex h-8 w-8 items-center justify-center text-[#544B43] dark:text-[#C5BAA8] hover:text-[#EA5B0C] cursor-pointer"
                          >
                            {product.visible ? (
                              <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5" strokeWidth={1.75} />
                            )}
                          </button>
                          <button
                            type="button"
                            title="Duplicate as hidden draft"
                            onClick={() => duplicateProduct(product.id)}
                            className="inline-flex h-8 w-8 items-center justify-center text-[#544B43] dark:text-[#C5BAA8] hover:text-[#EA5B0C] cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            title="Edit product"
                            onClick={() => openEdit(product)}
                            className="inline-flex h-8 w-8 items-center justify-center text-[#544B43] dark:text-[#C5BAA8] hover:text-[#EA5B0C] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            title="Delete product"
                            onClick={() => setConfirmDeleteId(product.id)}
                            className="inline-flex h-8 w-8 items-center justify-center text-[#544B43] dark:text-[#C5BAA8] hover:text-[#DC2626] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[70] flex justify-end" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-[#0A0908]/60 backdrop-blur-[2px] bold-overlay-in"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />

          <form
            onSubmit={handleSubmit}
            className="relative z-10 flex h-full w-full max-w-xl flex-col bg-[#F4EFE5] dark:bg-[#171513] border-l border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 shadow-2xl bold-drawer-in"
          >
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 pt-[max(0.875rem,env(safe-area-inset-top))] pb-3.5 sm:py-4 border-b border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 shrink-0">
              <div className="min-w-0">
                <p className="font-geo text-[10px] uppercase tracking-[0.22em] text-[#6B2208] dark:text-[#F2813C]">
                  {draft.id ? 'Edit Product' : 'New Product'}
                </p>
                <h2 className="font-display text-lg sm:text-xl font-normal truncate">
                  {draft.id ? draft.name || 'Product Details' : 'Add to Catalog'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close drawer"
                className="inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center hover:text-[#EA5B0C] cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
              {/* Preview */}
              <div className="flex items-center gap-4 border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#1E1B18] p-3">
                <div
                  className={`w-28 aspect-[4/3] shrink-0 overflow-hidden ${
                    draft.imageFit === 'contain' ? 'bg-[#FFFFFF]' : 'bg-[#ECE5D8] dark:bg-[#26221F]'
                  }`}
                >
                  {draft.image && (
                    <img
                      src={draft.image}
                      alt=""
                      className={`w-full h-full ${
                        draft.imageFit === 'contain' ? 'object-contain p-1.5' : 'object-cover'
                      }`}
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  <p className="font-geo text-xs font-medium truncate">
                    {draft.name || 'Product Preview'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowPicker((prev) => !prev)}
                    className="font-geo text-[11px] font-medium tracking-[0.14em] uppercase text-[#EA5B0C] hover:underline cursor-pointer"
                  >
                    {showPicker ? 'Hide Media Library' : 'Pick from Media Library'}
                  </button>
                </div>
              </div>

              {showPicker && (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-52 overflow-y-auto border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#121110] p-2">
                  {imageAssets.map((asset) => (
                    <button
                      key={asset.id}
                      type="button"
                      title={asset.label}
                      onClick={() => {
                        setDraft((prev) => ({
                          ...prev,
                          image: asset.url,
                          imageAlt: prev.imageAlt || asset.label,
                        }));
                        setShowPicker(false);
                      }}
                      className={`aspect-[4/3] overflow-hidden border-2 cursor-pointer ${
                        draft.image === asset.url
                          ? 'border-[#EA5B0C]'
                          : 'border-transparent hover:border-[#EA5B0C]/60'
                      }`}
                    >
                      <img src={asset.url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    className="w-full h-11 sm:h-10 px-3 bg-[#FFFFFF] dark:bg-[#121110] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                  />
                </div>
                <div>
                  <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                    Category Group
                  </label>
                  <select
                    value={draft.group}
                    onChange={(e) =>
                      setDraft({ ...draft, group: e.target.value as CollectionGroup })
                    }
                    className="w-full h-11 sm:h-10 px-3 bg-[#FFFFFF] dark:bg-[#121110] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                  >
                    {sortedCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                    Series
                  </label>
                  <input
                    type="text"
                    value={draft.series}
                    onChange={(e) => setDraft({ ...draft, series: e.target.value })}
                    placeholder="Sylva Series"
                    className="w-full h-11 sm:h-10 px-3 bg-[#FFFFFF] dark:bg-[#121110] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                  />
                </div>
                <div>
                  <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                    Model Code
                  </label>
                  <input
                    type="text"
                    value={draft.modelCode}
                    onChange={(e) => setDraft({ ...draft, modelCode: e.target.value })}
                    placeholder="MG-MS-008"
                    className="w-full h-11 sm:h-10 px-3 bg-[#FFFFFF] dark:bg-[#121110] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-mono text-base sm:text-xs focus:outline-none focus:border-[#EA5B0C]"
                  />
                </div>
                <div>
                  <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                    Sub-Category
                  </label>
                  <input
                    type="text"
                    value={draft.category}
                    onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                    placeholder="Executive Desks"
                    className="w-full h-11 sm:h-10 px-3 bg-[#FFFFFF] dark:bg-[#121110] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                  Summary Description
                </label>
                <textarea
                  rows={3}
                  value={draft.summary}
                  onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                  className="w-full p-3 bg-[#FFFFFF] dark:bg-[#121110] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                />
              </div>

              <div>
                <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                  Specifications (Dimensions, Materials, Options)
                </label>
                <input
                  type="text"
                  value={draft.specs}
                  onChange={(e) => setDraft({ ...draft, specs: e.target.value })}
                  placeholder="e.g. 1600×800×H750 mm · Matte black steel"
                  className="w-full h-11 sm:h-10 px-3 bg-[#FFFFFF] dark:bg-[#121110] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                    Image URL / Asset Path *
                  </label>
                  <input
                    type="text"
                    required
                    value={draft.image}
                    onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                    className="w-full h-11 sm:h-10 px-3 bg-[#FFFFFF] dark:bg-[#121110] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-mono text-base sm:text-xs focus:outline-none focus:border-[#EA5B0C]"
                  />
                </div>
                <div>
                  <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                    Image Fit
                  </label>
                  <select
                    value={draft.imageFit}
                    onChange={(e) =>
                      setDraft({ ...draft, imageFit: e.target.value as 'cover' | 'contain' })
                    }
                    className="w-full h-11 sm:h-10 px-3 bg-[#FFFFFF] dark:bg-[#121110] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                  >
                    <option value="cover">Cover (Full Bleed)</option>
                    <option value="contain">Contain (Cutout)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C] mb-1">
                  Image Alt Text
                </label>
                <input
                  type="text"
                  value={draft.imageAlt}
                  onChange={(e) => setDraft({ ...draft, imageAlt: e.target.value })}
                  className="w-full h-11 sm:h-10 px-3 bg-[#FFFFFF] dark:bg-[#121110] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 font-geo text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.visible}
                    onChange={(e) => setDraft({ ...draft, visible: e.target.checked })}
                    className="accent-[#EA5B0C] w-4 h-4"
                  />
                  <span>Visible on website</span>
                </label>
                <label className="inline-flex items-center gap-2 font-geo text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.featured}
                    onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
                    className="accent-[#EA5B0C] w-4 h-4"
                  />
                  <span>Featured piece</span>
                </label>
              </div>

              {/* Optional Amharic translations */}
              <div className="pt-4 border-t border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 space-y-3">
                <p className="font-geo text-[10px] uppercase tracking-[0.22em] text-[#544B43] dark:text-[#C5BAA8]">
                  Optional Amharic Translation (አማርኛ)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={draft.nameAm}
                    onChange={(e) => setDraft({ ...draft, nameAm: e.target.value })}
                    placeholder="የዕቃው ስም (Amharic name)"
                    className="w-full h-11 sm:h-10 px-3 bg-[#FFFFFF] dark:bg-[#121110] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                  />
                  <input
                    type="text"
                    value={draft.categoryAm}
                    onChange={(e) => setDraft({ ...draft, categoryAm: e.target.value })}
                    placeholder="ምድብ (Amharic category)"
                    className="w-full h-11 sm:h-10 px-3 bg-[#FFFFFF] dark:bg-[#121110] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                  />
                </div>
                <textarea
                  rows={2}
                  value={draft.summaryAm}
                  onChange={(e) => setDraft({ ...draft, summaryAm: e.target.value })}
                  placeholder="መግለጫ (Amharic summary)"
                  className="w-full p-3 bg-[#FFFFFF] dark:bg-[#121110] border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                />
              </div>

              {formError && (
                <p role="alert" className="font-geo text-xs text-[#DC2626]">
                  {formError}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2.5 sm:gap-3 px-4 sm:px-6 pt-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:py-4 border-t border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 shrink-0">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="min-h-[44px] sm:h-10 px-4 sm:px-5 border border-[#1A1A1A]/20 dark:border-[#F4EFE5]/20 font-geo text-xs font-medium tracking-[0.16em] uppercase hover:border-[#EA5B0C] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[44px] sm:h-10 px-4 sm:px-6 bg-[#EA5B0C] hover:bg-[#6B2208] text-[#FFFFFF] font-geo text-xs font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer"
              >
                {draft.id ? 'Save Changes' : 'Add Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
