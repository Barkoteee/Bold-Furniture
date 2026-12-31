export type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'rooms'
  | 'catalogues'
  | 'inquiries'
  | 'analytics'
  | 'media'
  | 'settings'
  | 'activity';

export const ADMIN_TAB_LABELS: Record<AdminTab, string> = {
  overview: 'Overview',
  products: 'Products',
  categories: 'Categories',
  rooms: 'Five Rooms',
  catalogues: 'Catalogues',
  inquiries: 'Quotes & Inbox',
  analytics: 'Insights',
  media: 'Media Library',
  settings: 'Settings & Copy',
  activity: 'Activity Log',
};

export function formatDateTime(iso: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortDate(iso: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function downloadTextFile(content: string, fileName: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}
