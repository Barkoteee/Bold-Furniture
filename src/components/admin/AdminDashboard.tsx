import { useState, type ComponentType } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  ExternalLink,
  FolderKanban,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  Moon,
  Package,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { BrandMark } from '../BrandMark';
import { useSiteStore } from '../../store/siteStore';
import { AdminLogin } from './AdminLogin';
import { ADMIN_TAB_LABELS, type AdminTab } from './types';
import { OverviewPanel } from './panels/OverviewPanel';
import { ProductsPanel } from './panels/ProductsPanel';
import { CategoriesPanel } from './panels/CategoriesPanel';
import { RoomsPanel } from './panels/RoomsPanel';
import { CataloguesPanel } from './panels/CataloguesPanel';
import { InquiriesPanel } from './panels/InquiriesPanel';
import { AnalyticsPanel } from './panels/AnalyticsPanel';
import { MediaPanel } from './panels/MediaPanel';
import { SettingsPanel } from './panels/SettingsPanel';
import { ActivityPanel } from './panels/ActivityPanel';

interface AdminDashboardProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onBackToSite: () => void;
}

interface NavItem {
  id: AdminTab;
  label: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  section: 'core' | 'sales' | 'system';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, section: 'core' },
  { id: 'products', label: 'Products', icon: Package, section: 'core' },
  { id: 'categories', label: 'Categories', icon: FolderKanban, section: 'core' },
  { id: 'rooms', label: 'Five Rooms', icon: LayoutGrid, section: 'core' },
  { id: 'catalogues', label: 'Catalogues', icon: BookOpen, section: 'core' },
  { id: 'inquiries', label: 'Quotes & Inbox', icon: Inbox, section: 'sales' },
  { id: 'analytics', label: 'Insights', icon: BarChart3, section: 'sales' },
  { id: 'media', label: 'Media Library', icon: ImageIcon, section: 'system' },
  { id: 'settings', label: 'Settings & Copy', icon: Settings, section: 'system' },
  { id: 'activity', label: 'Activity Log', icon: Activity, section: 'system' },
];

export function AdminDashboard({
  theme,
  onToggleTheme,
  onBackToSite,
}: AdminDashboardProps) {
  const { session, signOut, data, isOwner, authLoading } = useSiteStore();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  if (authLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#F4EFE5] dark:bg-[#0D0B0A] text-[#544B43] dark:text-[#C5BAA8] font-geo text-xs tracking-[0.22em] uppercase">
        Loading studio console...
      </div>
    );
  }

  if (!session) {
    return (
      <AdminLogin
        theme={theme}
        onToggleTheme={onToggleTheme}
        onBackToSite={onBackToSite}
      />
    );
  }

  const newInquiriesCount = data.inquiries.filter((q) => q.status === 'new').length;

  const handleSelectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setMobileNavOpen(false);
  };

  const renderSection = (section: NavItem['section'], heading: string) => (
    <div key={section} className="space-y-1">
      <p className="px-3 pt-4 pb-1.5 font-geo text-[10px] font-medium tracking-[0.22em] uppercase text-[#544B43]/75 dark:text-[#C5BAA8]/65">
        {heading}
      </p>
      {NAV_ITEMS.filter((item) => item.section === section).map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSelectTab(item.id)}
            className={`w-full flex items-center justify-between gap-2.5 px-3 min-h-[44px] py-2.5 text-left font-geo text-[13px] transition-colors cursor-pointer ${
              active
                ? 'bg-[#EA5B0C] text-[#FFFFFF] font-medium'
                : 'text-[#1A1A1A] dark:text-[#E8E2D7] hover:bg-[#ECE5D8] dark:hover:bg-[#23201D]'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span className="truncate">{item.label}</span>
            </span>
            {item.id === 'inquiries' && newInquiriesCount > 0 && (
              <span
                className={`font-mono text-[10px] tabular-nums px-1.5 py-0.5 shrink-0 ${
                  active
                    ? 'bg-[#FFFFFF]/20 text-[#FFFFFF]'
                    : 'bg-[#EA5B0C]/14 text-[#EA5B0C]'
                }`}
              >
                {newInquiriesCount}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <div className="overflow-y-auto px-3 pb-6">
        <div className="flex items-center justify-between gap-2 px-3 h-14 sm:h-16 border-b border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 -mx-3 mb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandMark className="w-7 h-7 shrink-0" tone="orange" />
            <div className="min-w-0">
              <p className="font-geo text-xs font-semibold tracking-[0.24em] truncate">
                BOLD
              </p>
              <p className="font-geo text-[10px] text-[#544B43] dark:text-[#C5BAA8] truncate">
                Admin Console
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation"
            className="lg:hidden inline-flex h-11 w-11 items-center justify-center text-[#1A1A1A] dark:text-[#F4EFE5] hover:text-[#EA5B0C] cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {renderSection('core', 'Catalog & Content')}
        {renderSection('sales', 'Sales & Reach')}
        {renderSection('system', 'Workspace')}
      </div>

      {/* Signed-in user footer */}
      <div className="border-t border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 p-4 space-y-3">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="font-geo text-xs font-medium truncate">{session.name}</p>
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#EA5B0C] shrink-0">
              {isOwner ? 'Owner' : 'Editor'}
            </span>
          </div>
          <p className="font-geo text-[11px] text-[#544B43] dark:text-[#C5BAA8] truncate mt-0.5">
            {session.email}
          </p>
        </div>

        <button
          type="button"
          onClick={signOut}
          className="w-full h-11 lg:h-9 inline-flex items-center justify-center gap-2 border border-[#1A1A1A]/18 dark:border-[#F4EFE5]/18 font-geo text-[11px] font-medium tracking-[0.16em] uppercase hover:border-[#DC2626] hover:text-[#DC2626] transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4EFE5] dark:bg-[#121110] text-[#1A1A1A] dark:text-[#F4EFE5] flex transition-colors duration-300">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#FFFFFF] dark:bg-[#161412] sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="absolute inset-0 bg-[#0A0908]/65 backdrop-blur-[2px] bold-overlay-in"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-[#FFFFFF] dark:bg-[#161412] border-r border-[#1A1A1A]/15 dark:border-[#F4EFE5]/15 bold-drawer-in-left">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: breadcrumbs left, at most 2 concise actions right */}
        <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)] border-b border-[#1A1A1A]/12 dark:border-[#F4EFE5]/12 bg-[#F4EFE5]/95 dark:bg-[#121110]/95 backdrop-blur-md">
          <div className="h-14 sm:h-16 px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open admin menu"
                className="relative lg:hidden inline-flex h-11 w-11 items-center justify-center border border-[#1A1A1A]/16 dark:border-[#F4EFE5]/16 bg-[#FFFFFF] dark:bg-[#1A1816] shrink-0 cursor-pointer"
              >
                <Menu className="w-5 h-5" strokeWidth={1.75} />
                {newInquiriesCount > 0 && (
                  <span
                    className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#EA5B0C]"
                    aria-hidden="true"
                  />
                )}
              </button>
              <div className="flex items-center gap-2 font-geo text-[13px] sm:text-sm min-w-0">
                <span className="text-[#544B43] dark:text-[#C5BAA8] hidden sm:inline whitespace-nowrap">
                  BOLD Admin
                </span>
                <span className="text-[#544B43]/50 dark:text-[#C5BAA8]/40 hidden sm:inline">
                  /
                </span>
                <span className="font-medium text-[#1A1A1A] dark:text-[#F4EFE5] truncate">
                  {ADMIN_TAB_LABELS[activeTab]}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                className="inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center border border-[#1A1A1A]/18 dark:border-[#F4EFE5]/18 hover:border-[#EA5B0C] hover:text-[#EA5B0C] transition-colors cursor-pointer shrink-0"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4" strokeWidth={1.75} />
                ) : (
                  <Moon className="w-4 h-4" strokeWidth={1.75} />
                )}
              </button>
              <button
                type="button"
                onClick={onBackToSite}
                aria-label="View public website"
                className="inline-flex h-11 sm:h-9 min-w-[44px] sm:min-w-0 items-center justify-center gap-2 px-3 sm:px-3.5 border border-[#1A1A1A]/18 dark:border-[#F4EFE5]/18 bg-[#FFFFFF] dark:bg-[#1A1816] font-geo text-[11px] font-medium tracking-[0.16em] uppercase hover:border-[#EA5B0C] hover:text-[#EA5B0C] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="hidden sm:inline">View Site</span>
                <ExternalLink className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-w-[1440px] w-full mx-auto">
          {activeTab === 'overview' && <OverviewPanel onNavigateTab={setActiveTab} />}
          {activeTab === 'products' && <ProductsPanel />}
          {activeTab === 'categories' && <CategoriesPanel />}
          {activeTab === 'rooms' && <RoomsPanel />}
          {activeTab === 'catalogues' && <CataloguesPanel />}
          {activeTab === 'inquiries' && <InquiriesPanel />}
          {activeTab === 'analytics' && <AnalyticsPanel />}
          {activeTab === 'media' && <MediaPanel />}
          {activeTab === 'settings' && <SettingsPanel />}
          {activeTab === 'activity' && <ActivityPanel />}
        </main>
      </div>
    </div>
  );
}
