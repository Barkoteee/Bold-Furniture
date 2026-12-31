import { ArrowUpRight, BookOpen, Inbox, LayoutGrid, Package, Plus } from 'lucide-react';
import { useSiteStore } from '../../../store/siteStore';
import { formatDateTime, type AdminTab } from '../types';

interface OverviewPanelProps {
  onNavigateTab: (tab: AdminTab) => void;
}

export function OverviewPanel({ onNavigateTab }: OverviewPanelProps) {
  const { data, sortedCategories, sortedProducts } = useSiteStore();

  const totalProducts = sortedProducts.length;
  const visibleProductsCount = sortedProducts.filter((p) => p.visible).length;
  const hiddenProductsCount = totalProducts - visibleProductsCount;
  const activeCatalogues =
    (data.mainCatalogue.active ? 1 : 0) +
    sortedCategories.filter((c) => Boolean(c.cataloguePdf.trim())).length;

  const newInquiries = data.inquiries.filter((q) => q.status === 'new').length;
  const totalProductViews = Object.values(data.analytics.productViews).reduce(
    (sum, v) => sum + v,
    0
  );
  const totalDownloads = Object.values(data.analytics.catalogueDownloads).reduce(
    (sum, v) => sum + v,
    0
  );

  const categoryBreakdown = sortedCategories.map((cat) => {
    const count = sortedProducts.filter((p) => p.group === cat.id).length;
    const pct = totalProducts > 0 ? Math.round((count / totalProducts) * 100) : 0;
    return { cat, count, pct };
  });

  const maxCategoryCount = Math.max(1, ...categoryBreakdown.map((c) => c.count));
  const recentInquiries = data.inquiries.slice(0, 5);
  const recentActivity = data.activityLogs.slice(0, 5);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-geo text-[10px] font-medium tracking-[0.26em] uppercase text-[#6B2208] dark:text-[#F2813C]">
            Dashboard
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-normal">
            Showroom Overview
          </h1>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigateTab('products')}
            className="inline-flex min-h-[44px] sm:h-10 items-center justify-center gap-2 bg-[#EA5B0C] hover:bg-[#6B2208] px-3 sm:px-4 font-geo text-[11px] font-semibold tracking-[0.14em] uppercase text-[#FFFFFF] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
            <span>Add Product</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('rooms')}
            className="inline-flex min-h-[44px] sm:h-10 items-center justify-center gap-2 border border-[#1A1A1A]/18 dark:border-[#F4EFE5]/18 bg-[#FFFFFF] dark:bg-[#1A1816] hover:border-[#EA5B0C] hover:text-[#EA5B0C] px-3 sm:px-4 font-geo text-[11px] font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap"
          >
            <LayoutGrid className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
            <span className="truncate">Five Rooms</span>
          </button>
        </div>
      </div>

      {/* KPI Strip — flat hairline borders, tabular numerals */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#1A1A1A]/10 dark:bg-[#F4EFE5]/10 border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12">
        <div className="bg-[#FFFFFF] dark:bg-[#181614] p-3.5 sm:p-6 min-w-0">
          <p className="font-geo text-[10px] tracking-[0.18em] sm:tracking-[0.22em] uppercase text-[#544B43] dark:text-[#C5BAA8] leading-snug">
            Total Products
          </p>
          <p className="mt-1.5 sm:mt-2 font-mono text-2xl sm:text-3xl font-medium tabular-nums">
            {totalProducts}
          </p>
          <p className="mt-1 sm:mt-1.5 font-geo text-[11px] sm:text-xs text-[#544B43] dark:text-[#C5BAA8] tabular-nums">
            {visibleProductsCount} visible · {hiddenProductsCount} hidden
          </p>
        </div>

        <div className="bg-[#FFFFFF] dark:bg-[#181614] p-3.5 sm:p-6 min-w-0">
          <p className="font-geo text-[10px] tracking-[0.18em] sm:tracking-[0.22em] uppercase text-[#544B43] dark:text-[#C5BAA8] leading-snug">
            Active Catalogues
          </p>
          <p className="mt-1.5 sm:mt-2 font-mono text-2xl sm:text-3xl font-medium tabular-nums">
            {activeCatalogues}
          </p>
          <p className="mt-1 sm:mt-1.5 font-geo text-[11px] sm:text-xs text-[#544B43] dark:text-[#C5BAA8] tabular-nums">
            Main + {sortedCategories.length} PDFs
          </p>
        </div>

        <div className="bg-[#FFFFFF] dark:bg-[#181614] p-3.5 sm:p-6 min-w-0">
          <p className="font-geo text-[10px] tracking-[0.18em] sm:tracking-[0.22em] uppercase text-[#544B43] dark:text-[#C5BAA8] leading-snug">
            Quote Requests
          </p>
          <p className="mt-1.5 sm:mt-2 font-mono text-2xl sm:text-3xl font-medium tabular-nums">
            {data.inquiries.length}
          </p>
          <p
            className={`mt-1 sm:mt-1.5 font-geo text-[11px] sm:text-xs tabular-nums ${
              newInquiries > 0
                ? 'text-[#EA5B0C] font-medium'
                : 'text-[#544B43] dark:text-[#C5BAA8]'
            }`}
          >
            {newInquiries} awaiting reply
          </p>
        </div>

        <div className="bg-[#FFFFFF] dark:bg-[#181614] p-3.5 sm:p-6 min-w-0">
          <p className="font-geo text-[10px] tracking-[0.18em] sm:tracking-[0.22em] uppercase text-[#544B43] dark:text-[#C5BAA8] leading-snug">
            Tracked Activity
          </p>
          <p className="mt-1.5 sm:mt-2 font-mono text-2xl sm:text-3xl font-medium tabular-nums">
            {totalProductViews + totalDownloads}
          </p>
          <p className="mt-1 sm:mt-1.5 font-geo text-[11px] sm:text-xs text-[#544B43] dark:text-[#C5BAA8] tabular-nums">
            {totalProductViews} views · {totalDownloads} PDFs
          </p>
        </div>
      </div>

      {/* Category Distribution + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        <div className="lg:col-span-7 border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10">
            <h2 className="font-display text-lg font-normal">Products by Category</h2>
            <button
              type="button"
              onClick={() => onNavigateTab('categories')}
              className="inline-flex items-center gap-1 font-geo text-[11px] font-medium tracking-[0.16em] uppercase text-[#6B2208] dark:text-[#F2813C] hover:text-[#EA5B0C] cursor-pointer"
            >
              <span>Manage</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {categoryBreakdown.map(({ cat, count, pct }) => (
              <div key={cat.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-4 font-geo text-sm">
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-xs text-[#EA5B0C] tabular-nums">
                      {cat.index}
                    </span>
                    <span className="font-medium truncate">{cat.label}</span>
                    {!cat.visible && (
                      <span className="font-mono text-[10px] uppercase text-[#D97706]">
                        Hidden
                      </span>
                    )}
                  </span>
                  <span className="font-mono text-xs text-[#544B43] dark:text-[#C5BAA8] tabular-nums shrink-0">
                    {count} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full bg-[#ECE5D8] dark:bg-[#26221F] overflow-hidden">
                  <div
                    className="h-full bg-[#EA5B0C] transition-all duration-300"
                    style={{ width: `${Math.round((count / maxCategoryCount) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-6">
          <div className="pb-4 border-b border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10">
            <h2 className="font-display text-lg font-normal">Quick Actions</h2>
          </div>

          <div className="mt-4 divide-y divide-[#1A1A1A]/10 dark:divide-[#F4EFE5]/10">
            {[
              {
                tab: 'products' as AdminTab,
                icon: Package,
                title: 'Manage Product Catalog',
                desc: 'Add new pieces, update specs, reorder or hide items.',
              },
              {
                tab: 'catalogues' as AdminTab,
                icon: BookOpen,
                title: 'Update Catalogue 2027',
                desc: 'Edit main lookbook cover, copy, and category PDF links.',
              },
              {
                tab: 'inquiries' as AdminTab,
                icon: Inbox,
                title: 'Open Quotes & Inquiries',
                desc: 'Review customer requests and update follow-up status.',
              },
              {
                tab: 'rooms' as AdminTab,
                icon: LayoutGrid,
                title: 'Edit Five Rooms of Form',
                desc: 'Swap homepage showcase photography, titles, and notes.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => onNavigateTab(item.tab)}
                  className="w-full py-3.5 flex items-start justify-between gap-4 text-left group cursor-pointer"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <Icon
                      className="w-4 h-4 mt-0.5 text-[#EA5B0C] shrink-0"
                      strokeWidth={1.75}
                    />
                    <div className="min-w-0">
                      <p className="font-geo text-sm font-medium group-hover:text-[#EA5B0C] transition-colors">
                        {item.title}
                      </p>
                      <p className="font-geo text-xs text-[#544B43] dark:text-[#C5BAA8] mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 mt-0.5 text-[#544B43]/60 group-hover:text-[#EA5B0C] shrink-0"
                    strokeWidth={1.6}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Inquiries & Activity Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        <div className="lg:col-span-7 border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10">
            <h2 className="font-display text-lg font-normal">Recent Quote Requests</h2>
            <button
              type="button"
              onClick={() => onNavigateTab('inquiries')}
              className="inline-flex items-center gap-1 font-geo text-[11px] font-medium tracking-[0.16em] uppercase text-[#6B2208] dark:text-[#F2813C] hover:text-[#EA5B0C] cursor-pointer"
            >
              <span>View Inbox</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>

          {recentInquiries.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <p className="font-geo text-sm font-medium">No quote requests yet</p>
              <p className="font-geo text-xs text-[#544B43] dark:text-[#C5BAA8] max-w-sm mx-auto">
                Submissions from the public &ldquo;Request a Quote&rdquo; form on product pages and the footer will appear here automatically.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile stacked cards */}
              <div className="sm:hidden divide-y divide-[#1A1A1A]/8 dark:divide-[#F4EFE5]/8">
                {recentInquiries.map((inq) => (
                  <button
                    key={inq.id}
                    type="button"
                    onClick={() => onNavigateTab('inquiries')}
                    className="w-full py-3 text-left flex items-start justify-between gap-3 active:bg-[#F4EFE5]/60 dark:active:bg-[#221F1C] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="font-geo text-sm font-medium truncate">{inq.name}</p>
                      <p className="font-geo text-xs text-[#544B43] dark:text-[#C5BAA8] truncate mt-0.5">
                        {inq.productName} · Qty {inq.quantity}
                      </p>
                    </div>
                    <span
                      className={`font-mono text-[10px] uppercase tracking-[0.12em] shrink-0 pt-0.5 ${
                        inq.status === 'new'
                          ? 'text-[#EA5B0C]'
                          : inq.status === 'quoted'
                          ? 'text-[#16A34A]'
                          : inq.status === 'contacted'
                          ? 'text-[#D97706]'
                          : 'text-[#544B43] dark:text-[#C5BAA8]'
                      }`}
                    >
                      {inq.status}
                    </span>
                  </button>
                ))}
              </div>

              {/* Tablet / Desktop table */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-left font-geo text-sm">
                  <thead className="border-b border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 text-[10px] uppercase tracking-[0.18em] text-[#544B43] dark:text-[#C5BAA8]">
                    <tr>
                      <th className="py-2.5 pr-4 font-medium">Client</th>
                      <th className="py-2.5 pr-4 font-medium">Product</th>
                      <th className="py-2.5 pr-4 font-medium text-right">Qty</th>
                      <th className="py-2.5 font-medium text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1A1A1A]/8 dark:divide-[#F4EFE5]/8">
                    {recentInquiries.map((inq) => (
                      <tr key={inq.id} className="hover:bg-[#F4EFE5]/60 dark:hover:bg-[#221F1C]">
                        <td className="py-2.5 pr-4 font-medium whitespace-nowrap">{inq.name}</td>
                        <td className="py-2.5 pr-4 text-[#544B43] dark:text-[#C5BAA8] max-w-[200px] truncate">
                          {inq.productName}
                        </td>
                        <td className="py-2.5 pr-4 text-right font-mono text-xs tabular-nums">
                          {inq.quantity}
                        </td>
                        <td className="py-2.5 text-right font-mono text-[10px] uppercase tracking-[0.12em]">
                          <span
                            className={
                              inq.status === 'new'
                                ? 'text-[#EA5B0C]'
                                : inq.status === 'quoted'
                                ? 'text-[#16A34A]'
                                : inq.status === 'contacted'
                                ? 'text-[#D97706]'
                                : 'text-[#544B43] dark:text-[#C5BAA8]'
                            }
                          >
                            {inq.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        <div className="lg:col-span-5 border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10">
            <h2 className="font-display text-lg font-normal">Recent Activity</h2>
            <button
              type="button"
              onClick={() => onNavigateTab('activity')}
              className="inline-flex items-center gap-1 font-geo text-[11px] font-medium tracking-[0.16em] uppercase text-[#6B2208] dark:text-[#F2813C] hover:text-[#EA5B0C] cursor-pointer"
            >
              <span>Full Log</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>

          <div className="divide-y divide-[#1A1A1A]/8 dark:divide-[#F4EFE5]/8">
            {recentActivity.map((log) => (
              <div key={log.id} className="py-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-geo text-xs font-medium truncate">{log.target}</p>
                  <p className="font-geo text-[11px] text-[#544B43] dark:text-[#C5BAA8] line-clamp-1 mt-0.5">
                    {log.detail}
                  </p>
                </div>
                <span className="font-mono text-[10px] text-[#544B43]/80 dark:text-[#C5BAA8]/70 tabular-nums whitespace-nowrap shrink-0">
                  {formatDateTime(log.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
