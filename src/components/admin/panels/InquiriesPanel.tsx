import { useMemo, useState } from 'react';
import { ArrowLeft, Download, Mail, Phone, Search, Trash2 } from 'lucide-react';
import { useSiteStore, type InquiryStatus } from '../../../store/siteStore';
import { downloadTextFile, formatDateTime } from '../types';

const STATUS_OPTIONS: Array<{ value: 'all' | InquiryStatus; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'quoted', label: 'Quoted' },
  { value: 'closed', label: 'Closed' },
];

export function InquiriesPanel() {
  const { data, updateInquiryStatus, updateInquiryNote, deleteInquiry } = useSiteStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [selectedId, setSelectedId] = useState<string | null>(data.inquiries[0]?.id ?? null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.inquiries.filter((inq) => {
      if (statusFilter !== 'all' && inq.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inq.name.toLowerCase().includes(q) ||
        inq.phone.toLowerCase().includes(q) ||
        inq.email.toLowerCase().includes(q) ||
        inq.productName.toLowerCase().includes(q)
      );
    });
  }, [data.inquiries, search, statusFilter]);

  const selected = filtered.find((q) => q.id === selectedId) ?? filtered[0] ?? null;

  const handleExportCsv = () => {
    const headers = ['Date', 'Name', 'Phone', 'Email', 'Product', 'Qty', 'Status', 'Message', 'Internal Note'];
    const escapeCsv = (val: string | number) => `"${String(val).replaceAll('"', '""')}"`;
    const rows = data.inquiries.map((q) =>
      [
        q.createdAt,
        q.name,
        q.phone,
        q.email,
        q.productName,
        q.quantity,
        q.status,
        q.message,
        q.internalNote,
      ]
        .map(escapeCsv)
        .join(',')
    );
    downloadTextFile([headers.join(','), ...rows].join('\n'), 'bold-furniture-inquiries.csv', 'text/csv');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-geo text-[10px] font-medium tracking-[0.26em] uppercase text-[#6B2208] dark:text-[#F2813C]">
            Sales Inbox
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-normal">
            Quotes & Inquiries ({data.inquiries.length})
          </h1>
          <p className="mt-1 font-geo text-xs text-[#544B43] dark:text-[#C5BAA8]">
            Automated email alerts will activate once connected to a backend mailer or Supabase Edge Function.
          </p>
        </div>

        <button
          type="button"
          disabled={data.inquiries.length === 0}
          onClick={handleExportCsv}
          className="inline-flex min-h-[44px] sm:h-10 w-full sm:w-auto items-center justify-center gap-2 border border-[#1A1A1A]/18 dark:border-[#F4EFE5]/18 bg-[#FFFFFF] dark:bg-[#181614] px-4 font-geo text-[11px] font-medium tracking-[0.16em] uppercase disabled:opacity-40 hover:border-[#EA5B0C] hover:text-[#EA5B0C] cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Filters */}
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
            placeholder="Search client, phone, email, or product..."
            className="w-full h-11 sm:h-10 pl-9 pr-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar tabs-scroll-fade -mx-1 px-1 pb-0.5 lg:mx-0 lg:px-0 lg:pb-0">
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                setStatusFilter(opt.value);
                setMobileDetailOpen(false);
              }}
              className={`min-h-[44px] sm:h-9 px-3.5 font-geo text-[11px] font-medium uppercase tracking-[0.14em] border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                statusFilter === opt.value
                  ? 'bg-[#EA5B0C] border-[#EA5B0C] text-[#FFFFFF]'
                  : 'border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 hover:border-[#EA5B0C]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] py-16 px-6 text-center space-y-2">
          <p className="font-display text-xl font-normal">Inbox is clear</p>
          <p className="font-geo text-sm text-[#544B43] dark:text-[#C5BAA8] max-w-md mx-auto">
            Customer requests sent via the &ldquo;Request a Quote&rdquo; form on any product drawer or the website footer will appear here for follow-up.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
          {/* Left list (hidden on mobile when viewing detail) */}
          <div
            className={`${
              mobileDetailOpen ? 'hidden lg:block' : 'block'
            } lg:col-span-5 border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] divide-y divide-[#1A1A1A]/10 dark:divide-[#F4EFE5]/10`}
          >
            {filtered.map((inq) => {
              const active = selected?.id === inq.id;
              return (
                <button
                  key={inq.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(inq.id);
                    setMobileDetailOpen(true);
                  }}
                  className={`w-full p-4 min-h-[72px] text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#ECE5D8] dark:bg-[#24201C]'
                      : 'hover:bg-[#F4EFE5]/60 dark:hover:bg-[#1E1B18]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-geo text-sm font-medium truncate">{inq.name}</p>
                    <span
                      className={`font-mono text-[10px] uppercase tracking-[0.12em] shrink-0 ${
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
                  </div>
                  <p className="mt-1 font-geo text-xs text-[#544B43] dark:text-[#C5BAA8] truncate">
                    {inq.productName} · Qty <span className="tabular-nums">{inq.quantity}</span>
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-[#544B43]/75 dark:text-[#C5BAA8]/65 tabular-nums">
                    {formatDateTime(inq.createdAt)}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Detail panel (master/detail toggle on <lg) */}
          {selected && (
            <div
              className={`${
                mobileDetailOpen ? 'block' : 'hidden lg:block'
              } lg:col-span-7 border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] p-4 sm:p-6 space-y-5`}
            >
              <button
                type="button"
                onClick={() => setMobileDetailOpen(false)}
                className="lg:hidden inline-flex min-h-[44px] items-center gap-2 -mt-1 pr-3 font-geo text-[11px] font-medium uppercase tracking-[0.16em] text-[#6B2208] dark:text-[#F2813C] hover:text-[#EA5B0C] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
                <span>Back to Inbox</span>
              </button>

              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#544B43] dark:text-[#C5BAA8] tabular-nums">
                    Ref #{selected.id.slice(-6).toUpperCase()} · {formatDateTime(selected.createdAt)}
                  </p>
                  <h2 className="mt-1 font-display text-xl sm:text-2xl font-normal break-words">
                    {selected.name}
                  </h2>
                </div>

                {confirmDeleteId === selected.id ? (
                  <div className="flex items-center gap-2">
                    <span className="font-geo text-xs text-[#DC2626]">Delete?</span>
                    <button
                      type="button"
                      onClick={() => {
                        deleteInquiry(selected.id);
                        setConfirmDeleteId(null);
                        setMobileDetailOpen(false);
                      }}
                      className="min-h-[40px] sm:min-h-0 px-3.5 py-1 bg-[#DC2626] text-[#FFFFFF] font-geo text-[11px] sm:text-[10px] uppercase tracking-[0.14em] cursor-pointer"
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="min-h-[40px] sm:min-h-0 px-3.5 py-1 border border-[#1A1A1A]/20 dark:border-[#F4EFE5]/20 font-geo text-[11px] sm:text-[10px] uppercase cursor-pointer"
                    >
                      No
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(selected.id)}
                    className="inline-flex min-h-[44px] sm:h-9 items-center gap-1.5 px-3.5 border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-[11px] hover:border-[#DC2626] hover:text-[#DC2626] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm font-geo">
                <div className="flex items-center gap-2.5 min-h-[40px]">
                  <Phone className="w-4 h-4 text-[#EA5B0C] shrink-0" />
                  {selected.phone ? (
                    <a
                      href={`tel:${selected.phone}`}
                      className="tabular-nums hover:text-[#EA5B0C] py-1"
                    >
                      {selected.phone}
                    </a>
                  ) : (
                    <span className="text-[#544B43]">No phone provided</span>
                  )}
                </div>
                <div className="flex items-center gap-2.5 min-h-[40px] min-w-0">
                  <Mail className="w-4 h-4 text-[#EA5B0C] shrink-0" />
                  {selected.email ? (
                    <a
                      href={`mailto:${selected.email}`}
                      className="hover:text-[#EA5B0C] truncate py-1"
                    >
                      {selected.email}
                    </a>
                  ) : (
                    <span className="text-[#544B43]">No email provided</span>
                  )}
                </div>
              </div>

              <div className="border-t border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 pt-4 space-y-2">
                <p className="font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C]">
                  Requested Item
                </p>
                <p className="font-geo text-sm font-medium">
                  {selected.productName} — Quantity{' '}
                  <span className="font-mono tabular-nums">{selected.quantity}</span>
                </p>
                <p className="font-geo text-sm leading-relaxed text-[#544B43] dark:text-[#C5BAA8]">
                  {selected.message || 'No additional notes submitted.'}
                </p>
              </div>

              <div className="border-t border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 pt-4 space-y-3">
                <p className="font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C]">
                  Follow-Up Status
                </p>
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                  {(['new', 'contacted', 'quoted', 'closed'] as InquiryStatus[]).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => updateInquiryStatus(selected.id, status)}
                      className={`min-h-[44px] sm:h-9 px-4 font-geo text-[11px] font-medium uppercase tracking-[0.14em] border transition-colors cursor-pointer ${
                        selected.status === status
                          ? 'bg-[#EA5B0C] border-[#EA5B0C] text-[#FFFFFF]'
                          : 'border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 hover:border-[#EA5B0C]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-geo text-[10px] uppercase tracking-[0.2em] text-[#6B2208] dark:text-[#F2813C]">
                  Internal Team Notes
                </label>
                <textarea
                  rows={3}
                  value={selected.internalNote}
                  onChange={(e) => updateInquiryNote(selected.id, e.target.value)}
                  placeholder="Record price quotes sent, fabric choices, or delivery schedule..."
                  className="w-full p-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-base sm:text-sm focus:outline-none focus:border-[#EA5B0C]"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
