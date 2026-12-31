import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useSiteStore, type ActivityLogRecord } from '../../../store/siteStore';
import { formatDateTime } from '../types';

const ACTION_FILTERS: Array<'all' | ActivityLogRecord['action']> = [
  'all',
  'create',
  'update',
  'delete',
  'reorder',
  'status',
  'settings',
  'backup',
  'auth',
];

export function ActivityPanel() {
  const { data } = useSiteStore();
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState<'all' | ActivityLogRecord['action']>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.activityLogs.filter((log) => {
      if (actionFilter !== 'all' && log.action !== actionFilter) return false;
      if (!q) return true;
      return (
        log.target.toLowerCase().includes(q) ||
        log.detail.toLowerCase().includes(q) ||
        log.actorEmail.toLowerCase().includes(q) ||
        log.actorName.toLowerCase().includes(q)
      );
    });
  }, [data.activityLogs, search, actionFilter]);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-geo text-[10px] font-medium tracking-[0.26em] uppercase text-[#6B2208] dark:text-[#F2813C]">
          Audit Trail
        </p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-normal">
          Activity Log ({filtered.length})
        </h1>
      </div>

      <div className="border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#544B43] dark:text-[#C5BAA8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by actor, item, or detail..."
            className="w-full h-10 pl-9 pr-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-sm focus:outline-none focus:border-[#EA5B0C]"
          />
        </div>

        <select
          value={actionFilter}
          onChange={(e) =>
            setActionFilter(e.target.value as 'all' | ActivityLogRecord['action'])
          }
          className="h-10 px-3 bg-[#F4EFE5] dark:bg-[#121110] border border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 font-geo text-xs uppercase tracking-[0.12em] focus:outline-none focus:border-[#EA5B0C]"
        >
          {ACTION_FILTERS.map((action) => (
            <option key={action} value={action}>
              {action === 'all' ? 'All Actions' : action}
            </option>
          ))}
        </select>
      </div>

      <div className="border border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#181614] overflow-x-auto">
        <table className="w-full text-left font-geo text-sm min-w-[700px]">
          <thead className="border-b border-[#1A1A1A]/10 dark:border-[#F4EFE5]/10 bg-[#F4EFE5]/70 dark:bg-[#1D1A17] text-[10px] uppercase tracking-[0.18em] text-[#544B43] dark:text-[#C5BAA8]">
            <tr>
              <th className="py-2.5 pl-5 pr-3 font-medium">Timestamp</th>
              <th className="py-2.5 px-3 font-medium">Actor</th>
              <th className="py-2.5 px-3 font-medium">Action</th>
              <th className="py-2.5 px-3 font-medium">Target</th>
              <th className="py-2.5 pl-3 pr-5 font-medium">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1A1A1A]/8 dark:divide-[#F4EFE5]/8">
            {filtered.map((log) => (
              <tr key={log.id} className="hover:bg-[#F4EFE5]/50 dark:hover:bg-[#221F1C]">
                <td className="py-2.5 pl-5 pr-3 font-mono text-xs text-[#544B43] dark:text-[#C5BAA8] tabular-nums whitespace-nowrap">
                  {formatDateTime(log.timestamp)}
                </td>
                <td className="py-2.5 px-3 text-xs whitespace-nowrap">
                  <span className="font-medium">{log.actorName}</span>
                </td>
                <td className="py-2.5 px-3 font-mono text-[10px] uppercase tracking-[0.12em]">
                  <span
                    className={
                      log.action === 'delete'
                        ? 'text-[#DC2626]'
                        : log.action === 'create'
                        ? 'text-[#16A34A]'
                        : 'text-[#EA5B0C]'
                    }
                  >
                    {log.action}
                  </span>
                </td>
                <td className="py-2.5 px-3 font-medium">{log.target}</td>
                <td className="py-2.5 pl-3 pr-5 text-xs text-[#544B43] dark:text-[#C5BAA8]">
                  {log.detail}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
