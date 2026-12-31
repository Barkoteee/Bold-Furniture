import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  BRAND_ASSETS,
  CATEGORIES,
  COLLECTION_GROUPS,
  FEATURED_PRODUCTS,
  type CategoryItem,
  type CollectionGroup,
  type CollectionGroupMeta,
  type ProductItem,
} from '../data/collection';
import { PHONE_LINES, TRANSLATIONS } from '../i18n/LanguageContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export type AdminRole = 'owner' | 'editor';
export type InquiryStatus = 'new' | 'contacted' | 'quoted' | 'closed';

export interface ManagedProduct extends ProductItem {
  visible: boolean;
  featured: boolean;
  order: number;
  nameAm?: string;
  seriesAm?: string;
  categoryAm?: string;
  summaryAm?: string;
}

export interface ManagedCategory extends CollectionGroupMeta {
  visible: boolean;
  order: number;
  labelAm?: string;
  noteAm?: string;
}

export interface ManagedRoom extends CategoryItem {
  order: number;
  titleAm?: string;
  noteAm?: string;
}

export interface MainCatalogueConfig {
  eyebrow: string;
  title: string;
  body: string;
  pdfUrl: string;
  downloadFileName: string;
  coverImage: string;
  downloadLabel: string;
  previewLabel: string;
  active: boolean;
}

export interface PhoneLineConfig {
  id: string;
  label: string;
  display: string;
  href: string;
}

export interface HeroCopyConfig {
  verticalTagline: string;
  beat1Eyebrow: string;
  beat1Line1: string;
  beat1Line2: string;
  beat1Desc: string;
  exploreBtn: string;
  catalogueBtn: string;
  beat2Eyebrow: string;
  beat2Title: string;
  beat2Desc: string;
  beat3Eyebrow: string;
  beat3Title: string;
  beat3Desc: string;
}

export interface BilingualSnippetConfig {
  amHeroEyebrow: string;
  amHeroLine1: string;
  amHeroLine2: string;
  amHeroDesc: string;
  amRoomsTitle: string;
  amShowroomTitle: string;
  amHqAddress: string;
  amWorkshopAddress: string;
  amHoursValue: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  email: string;
  phoneLines: PhoneLineConfig[];
  hoursLabel: string;
  hoursValue: string;
  footerHoursValue: string;
  hqLabel: string;
  hqAddress: string;
  hqMapQuery: string;
  workshopLabel: string;
  workshopAddress: string;
  workshopMapQuery: string;
  directionsUrl: string;
  roomsEyebrow: string;
  roomsTitle: string;
  featuredEyebrow: string;
  featuredTitle: string;
  featuredSubtitle: string;
  showroomEyebrow: string;
  showroomTitle: string;
  showroomBody: string;
  footerCtaTitle: string;
  footerCtaSubtitle: string;
  privacyBody: string;
  termsBody: string;
  hero: HeroCopyConfig;
  bilingual: BilingualSnippetConfig;
}

export interface InquiryRecord {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  email: string;
  productId?: string;
  productName: string;
  quantity: number;
  message: string;
  status: InquiryStatus;
  internalNote: string;
}

export interface MediaAssetRecord {
  id: string;
  label: string;
  url: string;
  type: 'image' | 'pdf';
  tag: string;
  createdAt: string;
  custom?: boolean;
}

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  passcode: string;
}

export interface ActivityLogRecord {
  id: string;
  timestamp: string;
  actorName: string;
  actorEmail: string;
  actorRole: AdminRole;
  action: 'create' | 'update' | 'delete' | 'reorder' | 'status' | 'settings' | 'backup' | 'auth';
  target: string;
  detail: string;
}

export interface AnalyticsState {
  productViews: Record<string, number>;
  categoryViews: Record<string, number>;
  catalogueDownloads: Record<string, number>;
  cataloguePreviews: Record<string, number>;
  pageVisits: number;
}

export interface PersistedSiteData {
  version: number;
  updatedAt: string;
  products: ManagedProduct[];
  categories: ManagedCategory[];
  rooms: ManagedRoom[];
  mainCatalogue: MainCatalogueConfig;
  settings: SiteSettings;
  inquiries: InquiryRecord[];
  customMedia: MediaAssetRecord[];
  users: AdminUserRecord[];
  activityLogs: ActivityLogRecord[];
  analytics: AnalyticsState;
}

const DATA_STORAGE_KEY = 'bold_furniture_site_data_v1';
const SESSION_STORAGE_KEY = 'bold_furniture_admin_session_v1';
const DATA_VERSION = 1;

function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function buildDefaultProducts(): ManagedProduct[] {
  const amItems = TRANSLATIONS.am.featured.items as Record<
    string,
    { series: string; name: string; category: string; summary: string }
  >;
  return FEATURED_PRODUCTS.map((product, index) => ({
    ...product,
    visible: true,
    featured: index < 10,
    order: index,
    nameAm: amItems[product.id]?.name ?? '',
    seriesAm: amItems[product.id]?.series ?? '',
    categoryAm: amItems[product.id]?.category ?? '',
    summaryAm: amItems[product.id]?.summary ?? '',
  }));
}

function buildDefaultCategories(): ManagedCategory[] {
  const amLabels: Record<CollectionGroup, string> = {
    office: 'ቢሮ',
    public: 'ሕዝባዊ',
    home: 'መኖሪያ',
    school: 'ትምህርት ቤት',
    lab: 'ላቦራቶሪ',
  };
  return COLLECTION_GROUPS.map((group, index) => ({
    ...group,
    visible: true,
    order: index,
    labelAm: amLabels[group.id] ?? '',
    noteAm: '',
  }));
}

function buildDefaultRooms(): ManagedRoom[] {
  const amRooms = TRANSLATIONS.am.categoriesSection.items as Record<
    string,
    { title: string; note: string }
  >;
  return CATEGORIES.map((room, index) => ({
    ...room,
    order: index,
    titleAm: amRooms[room.id]?.title ?? '',
    noteAm: amRooms[room.id]?.note ?? '',
  }));
}

function buildDefaultData(): PersistedSiteData {
  const en = TRANSLATIONS.en;
  const am = TRANSLATIONS.am;

  return {
    version: DATA_VERSION,
    updatedAt: new Date().toISOString(),
    products: buildDefaultProducts(),
    categories: buildDefaultCategories(),
    rooms: buildDefaultRooms(),
    mainCatalogue: {
      eyebrow: en.catalogue.eyebrow,
      title: en.catalogue.title,
      body: en.catalogue.body,
      pdfUrl: BRAND_ASSETS.cataloguePdf,
      downloadFileName: 'BOLD-Furniture-Catalogue-2027.pdf',
      coverImage: BRAND_ASSETS.catalogueCover,
      downloadLabel: en.catalogue.downloadBtn,
      previewLabel: en.catalogue.previewBtn,
      active: true,
    },
    settings: {
      brandName: 'BOLD Furniture',
      tagline: en.footer.tagline,
      email: 'Info@boldfurniture.et',
      phoneLines: PHONE_LINES.map((line, i) => ({
        id: line.id,
        label: i === 0 ? 'Line 1' : 'Line 2',
        display: line.display,
        href: line.href,
      })),
      hoursLabel: en.showroom.hoursLabel,
      hoursValue: en.showroom.hoursValue,
      footerHoursValue: en.footer.hoursValue,
      hqLabel: en.showroom.hqLabel,
      hqAddress: en.showroom.hqAddress,
      hqMapQuery: 'German Square, St. Gebriel Church, Addis Ababa, Ethiopia',
      workshopLabel: en.showroom.workshopLabel,
      workshopAddress: en.showroom.workshopAddress,
      workshopMapQuery: 'Akaki Kality, Wereda 02, Aba Samuel, Addis Ababa, Ethiopia',
      directionsUrl:
        'https://www.google.com/maps/search/?api=1&query=German+Square+St.+Gebriel+Church+Addis+Ababa+Ethiopia',
      roomsEyebrow: en.categoriesSection.eyebrow,
      roomsTitle: en.categoriesSection.title,
      featuredEyebrow: en.featured.eyebrow,
      featuredTitle: en.featured.title,
      featuredSubtitle: en.featured.subtitle,
      showroomEyebrow: en.showroom.eyebrow,
      showroomTitle: en.showroom.title,
      showroomBody: en.showroom.body,
      footerCtaTitle: en.footer.ctaTitle,
      footerCtaSubtitle: en.footer.ctaSubtitle,
      privacyBody: en.footer.privacyBody,
      termsBody: en.footer.termsBody,
      hero: {
        verticalTagline: en.hero.verticalTagline,
        beat1Eyebrow: en.hero.beat1Eyebrow,
        beat1Line1: en.hero.beat1Line1,
        beat1Line2: en.hero.beat1Line2,
        beat1Desc: en.hero.beat1Desc,
        exploreBtn: en.hero.exploreBtn,
        catalogueBtn: en.hero.catalogueBtn,
        beat2Eyebrow: en.hero.beat2Eyebrow,
        beat2Title: en.hero.beat2Title,
        beat2Desc: en.hero.beat2Desc,
        beat3Eyebrow: en.hero.beat3Eyebrow,
        beat3Title: en.hero.beat3Title,
        beat3Desc: en.hero.beat3Desc,
      },
      bilingual: {
        amHeroEyebrow: am.hero.beat1Eyebrow,
        amHeroLine1: am.hero.beat1Line1,
        amHeroLine2: am.hero.beat1Line2,
        amHeroDesc: am.hero.beat1Desc,
        amRoomsTitle: am.categoriesSection.title,
        amShowroomTitle: am.showroom.title,
        amHqAddress: am.showroom.hqAddress,
        amWorkshopAddress: am.showroom.workshopAddress,
        amHoursValue: am.showroom.hoursValue,
      },
    },
    inquiries: [],
    customMedia: [],
    users: [
      {
        id: 'user-owner',
        name: 'Managing Director',
        email: 'managing.dir@boldfurniture.et',
        role: 'owner',
        passcode: 'bold2027',
      },
      {
        id: 'user-editor',
        name: 'Barkot (Editor)',
        email: 'barkotteketel943@gmail.com',
        role: 'editor',
        passcode: 'editor2027',
      },
    ],
    activityLogs: [
      {
        id: 'log-init',
        timestamp: new Date().toISOString(),
        actorName: 'System',
        actorEmail: 'local@boldfurniture.et',
        actorRole: 'owner',
        action: 'settings',
        target: 'Catalog Seed',
        detail: 'Initialized 26 products, 5 categories, 5 rooms, and Catalogue 2027.',
      },
    ],
    analytics: {
      productViews: {},
      categoryViews: {},
      catalogueDownloads: {},
      cataloguePreviews: {},
      pageVisits: 0,
    },
  };
}

function loadInitialData(): PersistedSiteData {
  if (typeof window === 'undefined') return buildDefaultData();
  try {
    const raw = window.localStorage.getItem(DATA_STORAGE_KEY);
    if (!raw) return buildDefaultData();
    const parsed = JSON.parse(raw) as Partial<PersistedSiteData>;
    const fallback = buildDefaultData();
    return {
      ...fallback,
      ...parsed,
      products: Array.isArray(parsed.products) && parsed.products.length > 0
        ? parsed.products
        : fallback.products,
      categories: Array.isArray(parsed.categories) && parsed.categories.length > 0
        ? parsed.categories
        : fallback.categories,
      rooms: Array.isArray(parsed.rooms) && parsed.rooms.length > 0
        ? parsed.rooms
        : fallback.rooms,
      mainCatalogue: {
        ...fallback.mainCatalogue,
        ...(parsed.mainCatalogue ?? {}),
      },
      settings: {
        ...fallback.settings,
        ...(parsed.settings ?? {}),
        hero: {
          ...fallback.settings.hero,
          ...(parsed.settings?.hero ?? {}),
        },
        bilingual: {
          ...fallback.settings.bilingual,
          ...(parsed.settings?.bilingual ?? {}),
        },
        phoneLines:
          Array.isArray(parsed.settings?.phoneLines) && parsed.settings.phoneLines.length > 0
            ? parsed.settings.phoneLines
            : fallback.settings.phoneLines,
      },
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      customMedia: Array.isArray(parsed.customMedia) ? parsed.customMedia : [],
      users:
        Array.isArray(parsed.users) && parsed.users.length > 0
          ? parsed.users.map((u) => {
              if (
                u.id === 'user-owner' &&
                u.email.toLowerCase() === 'barkotteketel943@gmail.com'
              ) {
                return {
                  ...u,
                  name: 'Managing Director',
                  email: 'managing.dir@boldfurniture.et',
                };
              }
              if (
                u.id === 'user-editor' &&
                u.email.toLowerCase() === 'editor@boldfurniture.et'
              ) {
                return {
                  ...u,
                  name: 'Barkot (Editor)',
                  email: 'barkotteketel943@gmail.com',
                };
              }
              return u;
            })
          : fallback.users,
      activityLogs: Array.isArray(parsed.activityLogs) ? parsed.activityLogs : fallback.activityLogs,
      analytics: {
        ...fallback.analytics,
        ...(parsed.analytics ?? {}),
        productViews: parsed.analytics?.productViews ?? {},
        categoryViews: parsed.analytics?.categoryViews ?? {},
        catalogueDownloads: parsed.analytics?.catalogueDownloads ?? {},
        cataloguePreviews: parsed.analytics?.cataloguePreviews ?? {},
      },
    };
  } catch {
    return buildDefaultData();
  }
}

export interface AdminSession {
  userId: string;
  name: string;
  email: string;
  role: AdminRole;
  signedInAt: string;
}

function loadInitialSession(): AdminSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AdminSession;
  } catch {
    return null;
  }
}

function sanitizeAssetUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

interface DbCategoryRow {
  id: string;
  sort_order: number;
  label: string;
  label_am: string | null;
  note: string;
  note_am: string | null;
  catalogue_pdf: string;
  catalogue_label: string;
  visible: boolean;
}

interface DbProductRow {
  id: string;
  group_id: string;
  series: string;
  series_am: string | null;
  model_code: string | null;
  name: string;
  name_am: string | null;
  category: string;
  category_am: string | null;
  summary: string;
  summary_am: string | null;
  specs: string | null;
  image: string;
  image_alt: string;
  image_fit: 'cover' | 'contain';
  layout_span: string;
  aspect_class: string;
  offset_class: string | null;
  visible: boolean;
  featured: boolean;
  sort_order: number;
}

interface DbRoomRow {
  id: string;
  group_id: string;
  sort_order: number;
  title: string;
  title_am: string | null;
  note: string;
  note_am: string | null;
  image: string;
  image_alt: string;
  image_fit: 'cover' | 'contain' | null;
}

interface DbSiteSettingsRow {
  id: string;
  main_catalogue: Partial<MainCatalogueConfig> | null;
  settings: Partial<SiteSettings> | null;
  updated_at?: string;
}

interface DbInquiryRow {
  id: string;
  created_at: string;
  name: string;
  phone: string;
  email: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  message: string;
  status: InquiryStatus;
  internal_note: string;
}

interface DbMediaRow {
  id: string;
  label: string;
  url: string;
  type: 'image' | 'pdf';
  tag: string;
  created_at: string;
}

interface DbAdminUserRow {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
}

interface DbActivityLogRow {
  id: string;
  timestamp: string;
  actor_name: string;
  actor_email: string;
  actor_role: AdminRole;
  action: ActivityLogRecord['action'];
  target: string;
  detail: string;
}

interface DbAnalyticsRow {
  metric: 'page_visits' | 'product_view' | 'category_view' | 'catalogue_download' | 'catalogue_preview';
  item_key: string;
  count: number;
}

function mapCategoryRow(row: DbCategoryRow): ManagedCategory {
  return {
    id: row.id as CollectionGroup,
    index: String(row.sort_order + 1).padStart(2, '0'),
    label: row.label,
    labelAm: row.label_am ?? '',
    note: row.note,
    noteAm: row.note_am ?? '',
    cataloguePdf: row.catalogue_pdf,
    catalogueLabel: row.catalogue_label,
    visible: row.visible,
    order: row.sort_order,
  };
}

function toCategoryRow(cat: ManagedCategory): DbCategoryRow {
  return {
    id: cat.id,
    sort_order: cat.order,
    label: cat.label,
    label_am: cat.labelAm ?? '',
    note: cat.note,
    note_am: cat.noteAm ?? '',
    catalogue_pdf: cat.cataloguePdf,
    catalogue_label: cat.catalogueLabel,
    visible: cat.visible,
  };
}

function mapProductRow(row: DbProductRow): ManagedProduct {
  return {
    id: row.id,
    group: row.group_id as CollectionGroup,
    series: row.series,
    seriesAm: row.series_am ?? '',
    modelCode: row.model_code ?? undefined,
    name: row.name,
    nameAm: row.name_am ?? '',
    category: row.category,
    categoryAm: row.category_am ?? '',
    summary: row.summary,
    summaryAm: row.summary_am ?? '',
    specs: row.specs ?? undefined,
    image: row.image,
    imageAlt: row.image_alt,
    imageFit: row.image_fit ?? 'cover',
    layoutSpan: row.layout_span,
    aspectClass: row.aspect_class,
    offsetClass: row.offset_class ?? undefined,
    visible: row.visible,
    featured: row.featured,
    order: row.sort_order,
  };
}

function toProductRow(product: ManagedProduct): DbProductRow {
  return {
    id: product.id,
    group_id: product.group,
    series: product.series,
    series_am: product.seriesAm ?? '',
    model_code: product.modelCode ?? null,
    name: product.name,
    name_am: product.nameAm ?? '',
    category: product.category,
    category_am: product.categoryAm ?? '',
    summary: product.summary,
    summary_am: product.summaryAm ?? '',
    specs: product.specs ?? null,
    image: product.image,
    image_alt: product.imageAlt,
    image_fit: product.imageFit ?? 'cover',
    layout_span: product.layoutSpan,
    aspect_class: product.aspectClass,
    offset_class: product.offsetClass ?? null,
    visible: product.visible,
    featured: product.featured,
    sort_order: product.order,
  };
}

function mapRoomRow(row: DbRoomRow): ManagedRoom {
  return {
    id: row.id,
    index: String(row.sort_order + 1).padStart(2, '0'),
    group: row.group_id as CollectionGroup,
    order: row.sort_order,
    title: row.title,
    titleAm: row.title_am ?? '',
    note: row.note,
    noteAm: row.note_am ?? '',
    image: row.image,
    imageAlt: row.image_alt,
    imageFit: row.image_fit ?? undefined,
  };
}

function toRoomRow(room: ManagedRoom): DbRoomRow {
  return {
    id: room.id,
    group_id: room.group,
    sort_order: room.order,
    title: room.title,
    title_am: room.titleAm ?? '',
    note: room.note,
    note_am: room.noteAm ?? '',
    image: room.image,
    image_alt: room.imageAlt,
    image_fit: room.imageFit ?? null,
  };
}

function mapInquiryRow(row: DbInquiryRow): InquiryRecord {
  return {
    id: row.id,
    createdAt: row.created_at,
    name: row.name,
    phone: row.phone,
    email: row.email,
    productId: row.product_id ?? undefined,
    productName: row.product_name,
    quantity: row.quantity,
    message: row.message,
    status: row.status,
    internalNote: row.internal_note,
  };
}

function toInquiryRow(inq: InquiryRecord): DbInquiryRow {
  return {
    id: inq.id,
    created_at: inq.createdAt,
    name: inq.name,
    phone: inq.phone,
    email: inq.email,
    product_id: inq.productId ?? null,
    product_name: inq.productName,
    quantity: inq.quantity,
    message: inq.message,
    status: inq.status,
    internal_note: inq.internalNote,
  };
}

function mapMediaRow(row: DbMediaRow): MediaAssetRecord {
  return {
    id: row.id,
    label: row.label,
    url: row.url,
    type: row.type,
    tag: row.tag,
    createdAt: row.created_at,
    custom: true,
  };
}

function mapLogRow(row: DbActivityLogRow): ActivityLogRecord {
  return {
    id: row.id,
    timestamp: row.timestamp,
    actorName: row.actor_name,
    actorEmail: row.actor_email,
    actorRole: row.actor_role,
    action: row.action,
    target: row.target,
    detail: row.detail,
  };
}

function mapAdminUserRow(row: DbAdminUserRow): AdminUserRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    passcode: '',
  };
}

function buildAnalyticsFromRows(rows: DbAnalyticsRow[]): AnalyticsState {
  const next: AnalyticsState = {
    productViews: {},
    categoryViews: {},
    catalogueDownloads: {},
    cataloguePreviews: {},
    pageVisits: 0,
  };
  for (const row of rows) {
    const count = Number(row.count) || 0;
    if (row.metric === 'page_visits') {
      next.pageVisits += count;
    } else if (row.metric === 'product_view') {
      next.productViews[row.item_key] = count;
    } else if (row.metric === 'category_view') {
      next.categoryViews[row.item_key] = count;
    } else if (row.metric === 'catalogue_download') {
      next.catalogueDownloads[row.item_key] = count;
    } else if (row.metric === 'catalogue_preview') {
      next.cataloguePreviews[row.item_key] = count;
    }
  }
  return next;
}

function logDbError(action: string, error: unknown) {
  console.error(`[BOLD Supabase] ${action}:`, error);
}

interface SiteStoreContextValue {
  data: PersistedSiteData;
  session: AdminSession | null;
  isOwner: boolean;
  backendMode: 'supabase' | 'local';
  authLoading: boolean;
  // Derived ordered public lists
  sortedCategories: ManagedCategory[];
  visibleCategories: ManagedCategory[];
  sortedProducts: ManagedProduct[];
  visibleProducts: ManagedProduct[];
  sortedRooms: ManagedRoom[];
  allMediaAssets: MediaAssetRecord[];
  // Auth
  signIn: (email: string, passcode: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => void;
  // Products
  saveProduct: (product: Omit<ManagedProduct, 'id' | 'order'> & { id?: string; order?: number }) => void;
  deleteProduct: (id: string) => void;
  toggleProductVisibility: (id: string) => void;
  toggleProductFeatured: (id: string) => void;
  moveProduct: (id: string, direction: 'up' | 'down') => void;
  duplicateProduct: (id: string) => void;
  // Categories
  updateCategory: (id: CollectionGroup, patch: Partial<ManagedCategory>) => void;
  moveCategory: (id: CollectionGroup, direction: 'up' | 'down') => void;
  // Rooms (Five Rooms of Form)
  updateRoom: (id: string, patch: Partial<ManagedRoom>) => void;
  moveRoom: (id: string, direction: 'up' | 'down') => void;
  // Catalogue
  updateMainCatalogue: (patch: Partial<MainCatalogueConfig>) => void;
  // Settings
  updateSettings: (patch: Partial<SiteSettings>) => void;
  // Inquiries
  submitInquiry: (input: {
    name: string;
    phone: string;
    email: string;
    productId?: string;
    productName: string;
    quantity: number;
    message: string;
  }) => InquiryRecord;
  updateInquiryStatus: (id: string, status: InquiryStatus) => void;
  updateInquiryNote: (id: string, internalNote: string) => void;
  deleteInquiry: (id: string) => void;
  // Media
  addCustomMedia: (asset: { label: string; url: string; type: 'image' | 'pdf'; tag: string }) => void;
  deleteCustomMedia: (id: string) => void;
  // Users / Team (owner)
  addUser: (user: Omit<AdminUserRecord, 'id'>) => { ok: boolean; error?: string };
  updateUser: (id: string, patch: Partial<AdminUserRecord>) => void;
  deleteUser: (id: string) => void;
  // Analytics (real tracking)
  trackPageVisit: () => void;
  trackProductView: (productId: string) => void;
  trackCategoryView: (groupId: string) => void;
  trackCatalogueDownload: (key: string) => void;
  trackCataloguePreview: (key: string) => void;
  resetAnalytics: () => void;
  // Backup & Restore
  exportBackupJson: () => string;
  importBackupJson: (jsonText: string) => { ok: boolean; error?: string };
  resetToDefaults: () => void;
}

const SiteStoreContext = createContext<SiteStoreContextValue | null>(null);

function appendLog(
  logs: ActivityLogRecord[],
  session: AdminSession | null,
  action: ActivityLogRecord['action'],
  target: string,
  detail: string
): ActivityLogRecord[] {
  const entry: ActivityLogRecord = {
    id: createId('log'),
    timestamp: new Date().toISOString(),
    actorName: session?.name ?? 'Visitor',
    actorEmail: session?.email ?? 'public@boldfurniture.et',
    actorRole: session?.role ?? 'editor',
    action,
    target,
    detail,
  };
  return [entry, ...logs].slice(0, 200);
}

export function SiteStoreProvider({ children }: { children: ReactNode }) {
  const backendMode: 'supabase' | 'local' = isSupabaseConfigured ? 'supabase' : 'local';
  const [data, setData] = useState<PersistedSiteData>(() =>
    isSupabaseConfigured ? buildDefaultData() : loadInitialData()
  );
  const [session, setSession] = useState<AdminSession | null>(() =>
    isSupabaseConfigured ? null : loadInitialSession()
  );
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const dataRef = useRef<PersistedSiteData>(data);
  const sessionRef = useRef<AdminSession | null>(session);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  const recordLog = useCallback(
    (
      actor: AdminSession | null,
      action: ActivityLogRecord['action'],
      target: string,
      detail: string
    ) => {
      const entry: ActivityLogRecord = {
        id: createId('log'),
        timestamp: new Date().toISOString(),
        actorName: actor?.name ?? 'Visitor',
        actorEmail: actor?.email ?? 'public@boldfurniture.et',
        actorRole: actor?.role ?? 'editor',
        action,
        target,
        detail,
      };
      setData((prev) => ({
        ...prev,
        activityLogs: [entry, ...prev.activityLogs].slice(0, 200),
      }));
      if (supabase && actor) {
        void supabase
          .from('activity_logs')
          .insert({
            id: entry.id,
            timestamp: entry.timestamp,
            actor_name: entry.actorName,
            actor_email: entry.actorEmail,
            actor_role: entry.actorRole,
            action: entry.action,
            target: entry.target,
            detail: entry.detail,
          })
          .then(({ error }) => {
            if (error) logDbError('insert activity_log', error);
          });
      }
    },
    []
  );

  const loadProtectedSupabaseData = useCallback(async () => {
    if (!supabase) return;
    const [inqRes, logsRes, usersRes, analyticsRes] = await Promise.all([
      supabase.from('inquiries').select('*').order('created_at', { ascending: false }),
      supabase.from('activity_logs').select('*').order('timestamp', { ascending: false }).limit(200),
      supabase.from('admin_users').select('id, name, email, role').order('created_at', { ascending: true }),
      supabase.from('analytics_counters').select('metric, item_key, count'),
    ]);

    setData((prev) => ({
      ...prev,
      inquiries: !inqRes.error && inqRes.data
        ? (inqRes.data as DbInquiryRow[]).map(mapInquiryRow)
        : prev.inquiries,
      activityLogs: !logsRes.error && logsRes.data
        ? (logsRes.data as DbActivityLogRow[]).map(mapLogRow)
        : prev.activityLogs,
      users: !usersRes.error && usersRes.data && usersRes.data.length > 0
        ? (usersRes.data as DbAdminUserRow[]).map(mapAdminUserRow)
        : prev.users,
      analytics: !analyticsRes.error && analyticsRes.data
        ? buildAnalyticsFromRows(analyticsRes.data as DbAnalyticsRow[])
        : prev.analytics,
    }));
  }, []);

  const loadPublicSupabaseData = useCallback(async () => {
    if (!supabase) return;
    const [catRes, prodRes, roomRes, settingsRes, mediaRes] = await Promise.all([
      supabase.from('categories').select('*').order('sort_order', { ascending: true }),
      supabase.from('products').select('*').order('sort_order', { ascending: true }),
      supabase.from('rooms').select('*').order('sort_order', { ascending: true }),
      supabase.from('site_settings').select('*').eq('id', 'main').maybeSingle(),
      supabase.from('media_assets').select('*').order('created_at', { ascending: false }),
    ]);

    if (catRes.error) logDbError('load categories', catRes.error);
    if (prodRes.error) logDbError('load products', prodRes.error);
    if (roomRes.error) logDbError('load rooms', roomRes.error);
    if (settingsRes.error) logDbError('load site_settings', settingsRes.error);
    if (mediaRes.error) logDbError('load media_assets', mediaRes.error);

    setData((prev) => {
      const settingsRow = settingsRes.data as DbSiteSettingsRow | null;
      const nextSettings = settingsRow?.settings
        ? {
            ...prev.settings,
            ...settingsRow.settings,
            hero: {
              ...prev.settings.hero,
              ...(settingsRow.settings.hero ?? {}),
            },
            bilingual: {
              ...prev.settings.bilingual,
              ...(settingsRow.settings.bilingual ?? {}),
            },
            phoneLines:
              Array.isArray(settingsRow.settings.phoneLines) &&
              settingsRow.settings.phoneLines.length > 0
                ? settingsRow.settings.phoneLines
                : prev.settings.phoneLines,
          }
        : prev.settings;

      return {
        ...prev,
        updatedAt: settingsRow?.updated_at ?? prev.updatedAt,
        categories:
          !catRes.error && catRes.data && catRes.data.length > 0
            ? (catRes.data as DbCategoryRow[]).map(mapCategoryRow)
            : prev.categories,
        products:
          !prodRes.error && prodRes.data && prodRes.data.length > 0
            ? (prodRes.data as DbProductRow[]).map(mapProductRow)
            : prev.products,
        rooms:
          !roomRes.error && roomRes.data && roomRes.data.length > 0
            ? (roomRes.data as DbRoomRow[]).map(mapRoomRow)
            : prev.rooms,
        mainCatalogue: settingsRow?.main_catalogue
          ? { ...prev.mainCatalogue, ...settingsRow.main_catalogue }
          : prev.mainCatalogue,
        settings: nextSettings,
        customMedia:
          !mediaRes.error && mediaRes.data
            ? (mediaRes.data as DbMediaRow[]).map(mapMediaRow)
            : prev.customMedia,
      };
    });
  }, []);

  const syncAdminSession = useCallback(
    async (authEmail: string | undefined, authUserId: string | undefined): Promise<AdminSession | null> => {
      if (!supabase || !authEmail) {
        setSession(null);
        return null;
      }
      const { data: adminRow, error } = await supabase
        .from('admin_users')
        .select('id, name, email, role')
        .ilike('email', authEmail.trim())
        .maybeSingle();

      if (error || !adminRow) {
        await supabase.auth.signOut();
        setSession(null);
        return null;
      }

      const typed = adminRow as DbAdminUserRow;
      if (authUserId) {
        void supabase
          .from('admin_users')
          .update({ auth_user_id: authUserId })
          .eq('id', typed.id)
          .is('auth_user_id', null);
      }

      const nextSession: AdminSession = {
        userId: typed.id,
        name: typed.name,
        email: typed.email,
        role: typed.role,
        signedInAt: new Date().toISOString(),
      };
      setSession(nextSession);
      await Promise.all([loadPublicSupabaseData(), loadProtectedSupabaseData()]);
      return nextSession;
    },
    [loadProtectedSupabaseData, loadPublicSupabaseData]
  );

  // Supabase bootstrap & auth subscription
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;
    void loadPublicSupabaseData();

    supabase.auth
      .getSession()
      .then(async ({ data: sessionData }) => {
        if (!mounted) return;
        const user = sessionData.session?.user;
        if (user?.email) {
          await syncAdminSession(user.email, user.id);
        }
      })
      .finally(() => {
        if (mounted) setAuthLoading(false);
      });

    const { data: authSub } = supabase.auth.onAuthStateChange((event, nextAuth) => {
      if (!mounted) return;
      if (event === 'SIGNED_OUT' || !nextAuth?.user?.email) {
        setSession(null);
        return;
      }
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        void syncAdminSession(nextAuth.user.email, nextAuth.user.id);
      }
    });

    return () => {
      mounted = false;
      authSub.subscription.unsubscribe();
    };
  }, [loadPublicSupabaseData, syncAdminSession]);

  // Persist data to localStorage only in local fallback mode
  useEffect(() => {
    if (isSupabaseConfigured) return;
    try {
      window.localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [data]);

  // Persist session to localStorage only in local fallback mode
  useEffect(() => {
    if (isSupabaseConfigured) return;
    try {
      if (session) {
        window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      } else {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [session]);

  // Sync changes across open browser tabs in local mode
  useEffect(() => {
    if (isSupabaseConfigured) return;
    const onStorage = (e: StorageEvent) => {
      if (e.key === DATA_STORAGE_KEY && e.newValue) {
        try {
          setData(loadInitialData());
        } catch {
          // Ignore invalid updates
        }
      }
      if (e.key === SESSION_STORAGE_KEY) {
        setSession(loadInitialSession());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const isOwner = session?.role === 'owner';

  const sortedCategories = useMemo(
    () =>
      [...data.categories]
        .sort((a, b) => a.order - b.order)
        .map((cat, idx) => ({ ...cat, index: String(idx + 1).padStart(2, '0') })),
    [data.categories]
  );

  const visibleCategories = useMemo(
    () =>
      sortedCategories
        .filter((cat) => cat.visible)
        .map((cat, idx) => ({ ...cat, index: String(idx + 1).padStart(2, '0') })),
    [sortedCategories]
  );

  const sortedProducts = useMemo(
    () => [...data.products].sort((a, b) => a.order - b.order),
    [data.products]
  );

  const visibleProducts = useMemo(
    () => sortedProducts.filter((product) => product.visible),
    [sortedProducts]
  );

  const sortedRooms = useMemo(
    () =>
      [...data.rooms]
        .sort((a, b) => a.order - b.order)
        .map((room, idx) => ({ ...room, index: String(idx + 1).padStart(2, '0') })),
    [data.rooms]
  );

  const allMediaAssets = useMemo<MediaAssetRecord[]>(() => {
    const seen = new Set<string>();
    const assets: MediaAssetRecord[] = [];
    const push = (asset: MediaAssetRecord) => {
      if (!asset.url || seen.has(asset.url)) return;
      seen.add(asset.url);
      assets.push(asset);
    };

    data.customMedia.forEach(push);

    push({
      id: 'brand-logo',
      label: 'BOLD Secondary Logo',
      url: BRAND_ASSETS.secondaryLogo,
      type: 'image',
      tag: 'Brand',
      createdAt: '',
    });
    push({
      id: 'cat-cover',
      label: 'Catalogue 2027 Cover',
      url: data.mainCatalogue.coverImage,
      type: 'image',
      tag: 'Catalogue',
      createdAt: '',
    });
    push({
      id: 'cat-main-pdf',
      label: data.mainCatalogue.title,
      url: data.mainCatalogue.pdfUrl,
      type: 'pdf',
      tag: 'Catalogue',
      createdAt: '',
    });

    data.categories.forEach((cat) => {
      push({
        id: `cat-pdf-${cat.id}`,
        label: cat.catalogueLabel,
        url: cat.cataloguePdf,
        type: 'pdf',
        tag: cat.label,
        createdAt: '',
      });
    });

    data.rooms.forEach((room) => {
      push({
        id: `room-img-${room.id}`,
        label: room.title,
        url: room.image,
        type: 'image',
        tag: `Room · ${room.group}`,
        createdAt: '',
      });
    });

    data.products.forEach((product) => {
      push({
        id: `prod-img-${product.id}`,
        label: product.name,
        url: product.image,
        type: 'image',
        tag: product.group,
        createdAt: '',
      });
    });

    return assets;
  }, [data.customMedia, data.mainCatalogue, data.categories, data.rooms, data.products]);

  const signIn = useCallback(
    async (email: string, passcode: string): Promise<{ ok: boolean; error?: string }> => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || !passcode) {
        return { ok: false, error: 'Please enter both your email and passcode.' };
      }

      if (supabase) {
        const { data: authData, error } = await supabase.auth.signInWithPassword({
          email: normalized,
          password: passcode,
        });
        if (error || !authData.user?.email) {
          return {
            ok: false,
            error: error?.message || 'Email or passcode does not match any workspace account.',
          };
        }
        const resolved = await syncAdminSession(authData.user.email, authData.user.id);
        if (!resolved) {
          return {
            ok: false,
            error: 'This account is not listed in the admin team roles.',
          };
        }
        recordLog(resolved, 'auth', 'Workspace', `Signed in as ${resolved.role.toUpperCase()}.`);
        return { ok: true };
      }

      const matched = data.users.find(
        (u) => u.email.toLowerCase() === normalized && u.passcode === passcode
      );
      if (!matched) {
        return { ok: false, error: 'Email or passcode does not match any workspace account.' };
      }
      const nextSession: AdminSession = {
        userId: matched.id,
        name: matched.name,
        email: matched.email,
        role: matched.role,
        signedInAt: new Date().toISOString(),
      };
      setSession(nextSession);
      setData((prev) => ({
        ...prev,
        activityLogs: appendLog(
          prev.activityLogs,
          nextSession,
          'auth',
          'Workspace',
          `Signed in as ${matched.role.toUpperCase()}.`
        ),
      }));
      return { ok: true };
    },
    [data.users, recordLog, syncAdminSession]
  );

  const signOut = useCallback(() => {
    const active = sessionRef.current;
    if (active) {
      recordLog(active, 'auth', 'Workspace', 'Signed out.');
    }
    setSession(null);
    if (supabase) {
      void supabase.auth.signOut().then(({ error }) => {
        if (error) logDbError('signOut', error);
      });
    }
  }, [recordLog]);

  const saveProduct = useCallback(
    (input: Omit<ManagedProduct, 'id' | 'order'> & { id?: string; order?: number }) => {
      const current = dataRef.current;
      const isEdit = Boolean(input.id && current.products.some((p) => p.id === input.id));
      const existing = isEdit ? current.products.find((p) => p.id === input.id) : undefined;
      const nextOrder =
        input.order ??
        existing?.order ??
        current.products.reduce((max, p) => Math.max(max, p.order), -1) + 1;
      const savedRecord: ManagedProduct = {
        ...existing,
        ...input,
        id: existing?.id ?? (input.id?.trim() || createId('prod')),
        order: nextOrder,
      };

      setData((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        products: isEdit
          ? prev.products.map((p) => (p.id === savedRecord.id ? savedRecord : p))
          : [...prev.products, savedRecord],
      }));

      if (supabase) {
        void supabase
          .from('products')
          .upsert({ ...toProductRow(savedRecord), updated_at: new Date().toISOString() })
          .then(({ error }) => {
            if (error) logDbError('saveProduct', error);
          });
      }

      recordLog(
        sessionRef.current,
        isEdit ? 'update' : 'create',
        savedRecord.name,
        isEdit
          ? `Updated product in ${savedRecord.group.toUpperCase()}.`
          : `Added product to ${savedRecord.group.toUpperCase()}.`
      );
    },
    [recordLog]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      const target = dataRef.current.products.find((p) => p.id === id);
      if (!target) return;
      setData((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        products: prev.products.filter((p) => p.id !== id),
      }));
      if (supabase) {
        void supabase
          .from('products')
          .delete()
          .eq('id', id)
          .then(({ error }) => {
            if (error) logDbError('deleteProduct', error);
          });
      }
      recordLog(
        sessionRef.current,
        'delete',
        target.name,
        `Removed product from ${target.group.toUpperCase()}.`
      );
    },
    [recordLog]
  );

  const toggleProductVisibility = useCallback(
    (id: string) => {
      const target = dataRef.current.products.find((p) => p.id === id);
      if (!target) return;
      const nextVisible = !target.visible;
      setData((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        products: prev.products.map((p) =>
          p.id === id ? { ...p, visible: nextVisible } : p
        ),
      }));
      if (supabase) {
        void supabase
          .from('products')
          .update({ visible: nextVisible, updated_at: new Date().toISOString() })
          .eq('id', id)
          .then(({ error }) => {
            if (error) logDbError('toggleProductVisibility', error);
          });
      }
      recordLog(
        sessionRef.current,
        'status',
        target.name,
        nextVisible ? 'Set visible on website.' : 'Hidden from website.'
      );
    },
    [recordLog]
  );

  const toggleProductFeatured = useCallback(
    (id: string) => {
      const target = dataRef.current.products.find((p) => p.id === id);
      if (!target) return;
      const nextFeatured = !target.featured;
      setData((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        products: prev.products.map((p) =>
          p.id === id ? { ...p, featured: nextFeatured } : p
        ),
      }));
      if (supabase) {
        void supabase
          .from('products')
          .update({ featured: nextFeatured, updated_at: new Date().toISOString() })
          .eq('id', id)
          .then(({ error }) => {
            if (error) logDbError('toggleProductFeatured', error);
          });
      }
      recordLog(
        sessionRef.current,
        'status',
        target.name,
        nextFeatured ? 'Marked as featured.' : 'Unmarked as featured.'
      );
    },
    [recordLog]
  );

  const moveProduct = useCallback(
    (id: string, direction: 'up' | 'down') => {
      const ordered = [...dataRef.current.products].sort((a, b) => a.order - b.order);
      const target = ordered.find((p) => p.id === id);
      if (!target) return;
      const sameGroup = ordered.filter((p) => p.group === target.group);
      const idxInGroup = sameGroup.findIndex((p) => p.id === id);
      const swapIdx = direction === 'up' ? idxInGroup - 1 : idxInGroup + 1;
      if (swapIdx < 0 || swapIdx >= sameGroup.length) return;

      const other = sameGroup[swapIdx];
      setData((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        products: prev.products.map((p) => {
          if (p.id === target.id) return { ...p, order: other.order };
          if (p.id === other.id) return { ...p, order: target.order };
          return p;
        }),
      }));

      if (supabase) {
        const now = new Date().toISOString();
        void Promise.all([
          supabase.from('products').update({ sort_order: other.order, updated_at: now }).eq('id', target.id),
          supabase.from('products').update({ sort_order: target.order, updated_at: now }).eq('id', other.id),
        ]).then((results) => {
          results.forEach((r) => {
            if (r.error) logDbError('moveProduct', r.error);
          });
        });
      }

      recordLog(
        sessionRef.current,
        'reorder',
        target.name,
        `Moved ${direction} inside ${target.group.toUpperCase()}.`
      );
    },
    [recordLog]
  );

  const duplicateProduct = useCallback(
    (id: string) => {
      const current = dataRef.current;
      const target = current.products.find((p) => p.id === id);
      if (!target) return;
      const maxOrder = current.products.reduce((max, p) => Math.max(max, p.order), -1);
      const copy: ManagedProduct = {
        ...target,
        id: createId('prod'),
        name: `${target.name} (Copy)`,
        visible: false,
        order: maxOrder + 1,
      };
      setData((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        products: [...prev.products, copy],
      }));
      if (supabase) {
        void supabase
          .from('products')
          .insert({ ...toProductRow(copy), updated_at: new Date().toISOString() })
          .then(({ error }) => {
            if (error) logDbError('duplicateProduct', error);
          });
      }
      recordLog(
        sessionRef.current,
        'create',
        copy.name,
        `Duplicated from ${target.name} (hidden draft).`
      );
    },
    [recordLog]
  );

  const updateCategory = useCallback(
    (id: CollectionGroup, patch: Partial<ManagedCategory>) => {
      const target = dataRef.current.categories.find((c) => c.id === id);
      if (!target) return;
      const nextCat: ManagedCategory = { ...target, ...patch };
      setData((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        categories: prev.categories.map((c) => (c.id === id ? nextCat : c)),
      }));
      if (supabase) {
        void supabase
          .from('categories')
          .upsert({ ...toCategoryRow(nextCat), updated_at: new Date().toISOString() })
          .then(({ error }) => {
            if (error) logDbError('updateCategory', error);
          });
      }
      recordLog(
        sessionRef.current,
        'update',
        `Category: ${nextCat.label}`,
        'Updated category details or linked PDF.'
      );
    },
    [recordLog]
  );

  const moveCategory = useCallback(
    (id: CollectionGroup, direction: 'up' | 'down') => {
      const ordered = [...dataRef.current.categories].sort((a, b) => a.order - b.order);
      const idx = ordered.findIndex((c) => c.id === id);
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (idx < 0 || swapIdx < 0 || swapIdx >= ordered.length) return;
      const reordered = [...ordered];
      const [moved] = reordered.splice(idx, 1);
      reordered.splice(swapIdx, 0, moved);
      const nextCategories = reordered.map((c, i) => ({
        ...c,
        order: i,
        index: String(i + 1).padStart(2, '0'),
      }));
      setData((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        categories: nextCategories,
      }));
      if (supabase) {
        const now = new Date().toISOString();
        void supabase
          .from('categories')
          .upsert(nextCategories.map((c) => ({ ...toCategoryRow(c), updated_at: now })))
          .then(({ error }) => {
            if (error) logDbError('moveCategory', error);
          });
      }
      recordLog(
        sessionRef.current,
        'reorder',
        `Category: ${moved.label}`,
        `Moved to position ${swapIdx + 1}.`
      );
    },
    [recordLog]
  );

  const updateRoom = useCallback(
    (id: string, patch: Partial<ManagedRoom>) => {
      const target = dataRef.current.rooms.find((r) => r.id === id);
      if (!target) return;
      const nextRoom: ManagedRoom = { ...target, ...patch };
      setData((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        rooms: prev.rooms.map((r) => (r.id === id ? nextRoom : r)),
      }));
      if (supabase) {
        void supabase
          .from('rooms')
          .upsert({ ...toRoomRow(nextRoom), updated_at: new Date().toISOString() })
          .then(({ error }) => {
            if (error) logDbError('updateRoom', error);
          });
      }
      recordLog(
        sessionRef.current,
        'update',
        `Room: ${nextRoom.title}`,
        'Updated Five Rooms of Form slot.'
      );
    },
    [recordLog]
  );

  const moveRoom = useCallback(
    (id: string, direction: 'up' | 'down') => {
      const ordered = [...dataRef.current.rooms].sort((a, b) => a.order - b.order);
      const idx = ordered.findIndex((r) => r.id === id);
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (idx < 0 || swapIdx < 0 || swapIdx >= ordered.length) return;
      const reordered = [...ordered];
      const [moved] = reordered.splice(idx, 1);
      reordered.splice(swapIdx, 0, moved);
      const nextRooms = reordered.map((r, i) => ({
        ...r,
        order: i,
        index: String(i + 1).padStart(2, '0'),
      }));
      setData((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        rooms: nextRooms,
      }));
      if (supabase) {
        const now = new Date().toISOString();
        void supabase
          .from('rooms')
          .upsert(nextRooms.map((r) => ({ ...toRoomRow(r), updated_at: now })))
          .then(({ error }) => {
            if (error) logDbError('moveRoom', error);
          });
      }
      recordLog(
        sessionRef.current,
        'reorder',
        `Room: ${moved.title}`,
        `Moved to room slot ${swapIdx + 1}.`
      );
    },
    [recordLog]
  );

  const persistSiteSettings = useCallback((nextCatalogue: MainCatalogueConfig, nextSettings: SiteSettings) => {
    if (!supabase) return;
    void supabase
      .from('site_settings')
      .upsert({
        id: 'main',
        main_catalogue: nextCatalogue,
        settings: nextSettings,
        updated_at: new Date().toISOString(),
      })
      .then(({ error }) => {
        if (error) logDbError('persistSiteSettings', error);
      });
  }, []);

  const updateMainCatalogue = useCallback(
    (patch: Partial<MainCatalogueConfig>) => {
      const current = dataRef.current;
      const nextCatalogue: MainCatalogueConfig = {
        ...current.mainCatalogue,
        ...patch,
      };
      setData((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        mainCatalogue: nextCatalogue,
      }));
      persistSiteSettings(nextCatalogue, current.settings);
      recordLog(
        sessionRef.current,
        'update',
        'Main Catalogue',
        'Updated primary Catalogue PDF settings.'
      );
    },
    [persistSiteSettings, recordLog]
  );

  const updateSettings = useCallback(
    (patch: Partial<SiteSettings>) => {
      const current = dataRef.current;
      const nextSettings: SiteSettings = {
        ...current.settings,
        ...patch,
        hero: patch.hero ? { ...current.settings.hero, ...patch.hero } : current.settings.hero,
        bilingual: patch.bilingual
          ? { ...current.settings.bilingual, ...patch.bilingual }
          : current.settings.bilingual,
      };
      setData((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        settings: nextSettings,
      }));
      persistSiteSettings(current.mainCatalogue, nextSettings);
      recordLog(
        sessionRef.current,
        'settings',
        'Site Settings',
        'Saved website configuration changes.'
      );
    },
    [persistSiteSettings, recordLog]
  );

  const submitInquiry = useCallback(
    (input: {
      name: string;
      phone: string;
      email: string;
      productId?: string;
      productName: string;
      quantity: number;
      message: string;
    }) => {
      const record: InquiryRecord = {
        id: createId('inq'),
        createdAt: new Date().toISOString(),
        name: input.name.trim(),
        phone: input.phone.trim(),
        email: input.email.trim(),
        productId: input.productId,
        productName: input.productName.trim() || 'General Showroom Inquiry',
        quantity: Math.max(1, Math.min(9999, Number(input.quantity) || 1)),
        message: input.message.trim(),
        status: 'new',
        internalNote: '',
      };
      setData((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        inquiries: [record, ...prev.inquiries],
        activityLogs: !supabase
          ? appendLog(
              prev.activityLogs,
              null,
              'create',
              `Quote: ${record.name}`,
              `Submitted inquiry for ${record.productName} (Qty ${record.quantity}).`
            )
          : prev.activityLogs,
      }));
      if (supabase) {
        void supabase
          .from('inquiries')
          .insert(toInquiryRow(record))
          .then(({ error }) => {
            if (error) logDbError('submitInquiry', error);
          });
      }
      return record;
    },
    []
  );

  const updateInquiryStatus = useCallback(
    (id: string, status: InquiryStatus) => {
      const target = dataRef.current.inquiries.find((q) => q.id === id);
      if (!target) return;
      setData((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        inquiries: prev.inquiries.map((q) => (q.id === id ? { ...q, status } : q)),
      }));
      if (supabase) {
        void supabase
          .from('inquiries')
          .update({ status })
          .eq('id', id)
          .then(({ error }) => {
            if (error) logDbError('updateInquiryStatus', error);
          });
      }
      recordLog(
        sessionRef.current,
        'status',
        `Inquiry: ${target.name}`,
        `Changed status to ${status.toUpperCase()}.`
      );
    },
    [recordLog]
  );

  const updateInquiryNote = useCallback((id: string, internalNote: string) => {
    setData((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      inquiries: prev.inquiries.map((q) =>
        q.id === id ? { ...q, internalNote } : q
      ),
    }));
    if (supabase) {
      void supabase
        .from('inquiries')
        .update({ internal_note: internalNote })
        .eq('id', id)
        .then(({ error }) => {
          if (error) logDbError('updateInquiryNote', error);
        });
    }
  }, []);

  const deleteInquiry = useCallback(
    (id: string) => {
      const target = dataRef.current.inquiries.find((q) => q.id === id);
      if (!target) return;
      setData((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        inquiries: prev.inquiries.filter((q) => q.id !== id),
      }));
      if (supabase) {
        void supabase
          .from('inquiries')
          .delete()
          .eq('id', id)
          .then(({ error }) => {
            if (error) logDbError('deleteInquiry', error);
          });
      }
      recordLog(
        sessionRef.current,
        'delete',
        `Inquiry: ${target.name}`,
        'Deleted inquiry record.'
      );
    },
    [recordLog]
  );

  const addCustomMedia = useCallback(
    (asset: { label: string; url: string; type: 'image' | 'pdf'; tag: string }) => {
      const safeUrl = sanitizeAssetUrl(asset.url);
      if (!safeUrl) return;
      const record: MediaAssetRecord = {
        id: createId('media'),
        label: asset.label.trim() || 'Untitled Asset',
        url: safeUrl,
        type: asset.type,
        tag: asset.tag.trim() || 'Custom',
        createdAt: new Date().toISOString(),
        custom: true,
      };
      setData((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        customMedia: [record, ...prev.customMedia],
      }));
      if (supabase) {
        void supabase
          .from('media_assets')
          .insert({
            id: record.id,
            label: record.label,
            url: record.url,
            type: record.type,
            tag: record.tag,
            created_at: record.createdAt,
          })
          .then(({ error }) => {
            if (error) logDbError('addCustomMedia', error);
          });
      }
      recordLog(
        sessionRef.current,
        'create',
        `Media: ${record.label}`,
        `Added ${record.type.toUpperCase()} asset reference.`
      );
    },
    [recordLog]
  );

  const deleteCustomMedia = useCallback(
    (id: string) => {
      const target = dataRef.current.customMedia.find((m) => m.id === id);
      if (!target) return;
      setData((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        customMedia: prev.customMedia.filter((m) => m.id !== id),
      }));
      if (supabase) {
        void supabase
          .from('media_assets')
          .delete()
          .eq('id', id)
          .then(({ error }) => {
            if (error) logDbError('deleteCustomMedia', error);
          });
      }
      recordLog(
        sessionRef.current,
        'delete',
        `Media: ${target.label}`,
        'Removed custom media entry.'
      );
    },
    [recordLog]
  );

  const addUser = useCallback(
    (user: Omit<AdminUserRecord, 'id'>) => {
      const email = user.email.trim().toLowerCase();
      if (!email) {
        return { ok: false, error: 'Email is required.' };
      }
      if (!isSupabaseConfigured && !user.passcode.trim()) {
        return { ok: false, error: 'Email and passcode are required.' };
      }
      if (dataRef.current.users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const next: AdminUserRecord = {
        ...user,
        id: createId('user'),
        email,
        name: user.name.trim() || email.split('@')[0],
        passcode: isSupabaseConfigured ? '' : user.passcode,
      };
      setData((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        users: [...prev.users, next],
      }));
      if (supabase) {
        void supabase
          .from('admin_users')
          .insert({
            id: next.id,
            name: next.name,
            email: next.email,
            role: next.role,
          })
          .then(({ error }) => {
            if (error) logDbError('addUser', error);
          });
      }
      recordLog(
        sessionRef.current,
        'create',
        `User: ${next.email}`,
        `Added ${next.role.toUpperCase()} workspace account.`
      );
      return { ok: true };
    },
    [recordLog]
  );

  const updateUser = useCallback(
    (id: string, patch: Partial<AdminUserRecord>) => {
      setData((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        users: prev.users.map((u) => (u.id === id ? { ...u, ...patch } : u)),
      }));
      if (supabase) {
        const dbPatch: Partial<Pick<DbAdminUserRow, 'name' | 'email' | 'role'>> = {};
        if (patch.name !== undefined) dbPatch.name = patch.name;
        if (patch.email !== undefined) dbPatch.email = patch.email.trim().toLowerCase();
        if (patch.role !== undefined) dbPatch.role = patch.role;
        if (Object.keys(dbPatch).length > 0) {
          void supabase
            .from('admin_users')
            .update(dbPatch)
            .eq('id', id)
            .then(({ error }) => {
              if (error) logDbError('updateUser', error);
            });
        }
      }
      recordLog(
        sessionRef.current,
        'update',
        'User Account',
        isSupabaseConfigured ? 'Updated account role or profile.' : 'Updated account role or passcode.'
      );
    },
    [recordLog]
  );

  const deleteUser = useCallback(
    (id: string) => {
      const target = dataRef.current.users.find((u) => u.id === id);
      if (!target) return;
      setData((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        users: prev.users.filter((u) => u.id !== id),
      }));
      if (supabase) {
        void supabase
          .from('admin_users')
          .delete()
          .eq('id', id)
          .then(({ error }) => {
            if (error) logDbError('deleteUser', error);
          });
      }
      recordLog(
        sessionRef.current,
        'delete',
        `User: ${target.email}`,
        'Removed workspace account.'
      );
    },
    [recordLog]
  );

  const trackMetric = useCallback(
    (
      metric: DbAnalyticsRow['metric'],
      key: string
    ) => {
      if (supabase) {
        void supabase.rpc('increment_analytics', { p_metric: metric, p_key: key }).then(({ error }) => {
          if (error) logDbError(`increment_analytics ${metric}`, error);
        });
      }
    },
    []
  );

  const trackPageVisit = useCallback(() => {
    setData((prev) => ({
      ...prev,
      analytics: {
        ...prev.analytics,
        pageVisits: prev.analytics.pageVisits + 1,
      },
    }));
    trackMetric('page_visits', 'home');
  }, [trackMetric]);

  const trackProductView = useCallback(
    (productId: string) => {
      setData((prev) => ({
        ...prev,
        analytics: {
          ...prev.analytics,
          productViews: {
            ...prev.analytics.productViews,
            [productId]: (prev.analytics.productViews[productId] ?? 0) + 1,
          },
        },
      }));
      trackMetric('product_view', productId);
    },
    [trackMetric]
  );

  const trackCategoryView = useCallback(
    (groupId: string) => {
      setData((prev) => ({
        ...prev,
        analytics: {
          ...prev.analytics,
          categoryViews: {
            ...prev.analytics.categoryViews,
            [groupId]: (prev.analytics.categoryViews[groupId] ?? 0) + 1,
          },
        },
      }));
      trackMetric('category_view', groupId);
    },
    [trackMetric]
  );

  const trackCatalogueDownload = useCallback(
    (key: string) => {
      setData((prev) => ({
        ...prev,
        analytics: {
          ...prev.analytics,
          catalogueDownloads: {
            ...prev.analytics.catalogueDownloads,
            [key]: (prev.analytics.catalogueDownloads[key] ?? 0) + 1,
          },
        },
      }));
      trackMetric('catalogue_download', key);
    },
    [trackMetric]
  );

  const trackCataloguePreview = useCallback(
    (key: string) => {
      setData((prev) => ({
        ...prev,
        analytics: {
          ...prev.analytics,
          cataloguePreviews: {
            ...prev.analytics.cataloguePreviews,
            [key]: (prev.analytics.cataloguePreviews[key] ?? 0) + 1,
          },
        },
      }));
      trackMetric('catalogue_preview', key);
    },
    [trackMetric]
  );

  const resetAnalytics = useCallback(() => {
    setData((prev) => ({
      ...prev,
      analytics: {
        productViews: {},
        categoryViews: {},
        catalogueDownloads: {},
        cataloguePreviews: {},
        pageVisits: 0,
      },
    }));
    if (supabase) {
      void supabase
        .from('analytics_counters')
        .delete()
        .neq('metric', '')
        .then(({ error }) => {
          if (error) logDbError('resetAnalytics', error);
        });
    }
    recordLog(
      sessionRef.current,
      'delete',
      'Analytics',
      'Cleared tracked view and download counters.'
    );
  }, [recordLog]);

  const exportBackupJson = useCallback(() => {
    const snapshot = dataRef.current;
    recordLog(sessionRef.current, 'backup', 'Export JSON', 'Downloaded full workspace backup.');
    return JSON.stringify(snapshot, null, 2);
  }, [recordLog]);

  const syncFullDatasetToSupabase = useCallback(async (nextData: PersistedSiteData) => {
    if (!supabase) return;
    const now = new Date().toISOString();
    await supabase.from('categories').upsert(nextData.categories.map((c) => ({ ...toCategoryRow(c), updated_at: now })));
    await supabase.from('products').upsert(nextData.products.map((p) => ({ ...toProductRow(p), updated_at: now })));
    await supabase.from('rooms').upsert(nextData.rooms.map((r) => ({ ...toRoomRow(r), updated_at: now })));
    await supabase.from('site_settings').upsert({
      id: 'main',
      main_catalogue: nextData.mainCatalogue,
      settings: nextData.settings,
      updated_at: now,
    });
  }, []);

  const importBackupJson = useCallback(
    (jsonText: string) => {
      try {
        const parsed = JSON.parse(jsonText) as Partial<PersistedSiteData>;
        if (!parsed || !Array.isArray(parsed.products) || !Array.isArray(parsed.categories)) {
          return { ok: false, error: 'Invalid backup file structure.' };
        }
        const fallback = buildDefaultData();
        const nextData: PersistedSiteData = {
          ...fallback,
          ...parsed,
          updatedAt: new Date().toISOString(),
          users: isSupabaseConfigured ? dataRef.current.users : parsed.users ?? fallback.users,
        };
        setData(nextData);
        if (supabase) {
          void syncFullDatasetToSupabase(nextData).catch((err) => logDbError('importBackupJson', err));
        }
        recordLog(
          sessionRef.current,
          'backup',
          'Import JSON',
          `Restored backup (${parsed.products.length} products, ${parsed.categories.length} categories).`
        );
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not parse JSON backup file.' };
      }
    },
    [recordLog, syncFullDatasetToSupabase]
  );

  const resetToDefaults = useCallback(() => {
    const fresh = buildDefaultData();
    if (isSupabaseConfigured) {
      fresh.users = dataRef.current.users;
    }
    setData(fresh);
    if (supabase) {
      void syncFullDatasetToSupabase(fresh).catch((err) => logDbError('resetToDefaults', err));
    }
    recordLog(
      sessionRef.current,
      'backup',
      'Reset Defaults',
      'Restored original bundled products, categories, rooms, and settings.'
    );
  }, [recordLog, syncFullDatasetToSupabase]);

  const value = useMemo<SiteStoreContextValue>(
    () => ({
      data,
      session,
      isOwner,
      backendMode,
      authLoading,
      sortedCategories,
      visibleCategories,
      sortedProducts,
      visibleProducts,
      sortedRooms,
      allMediaAssets,
      signIn,
      signOut,
      saveProduct,
      deleteProduct,
      toggleProductVisibility,
      toggleProductFeatured,
      moveProduct,
      duplicateProduct,
      updateCategory,
      moveCategory,
      updateRoom,
      moveRoom,
      updateMainCatalogue,
      updateSettings,
      submitInquiry,
      updateInquiryStatus,
      updateInquiryNote,
      deleteInquiry,
      addCustomMedia,
      deleteCustomMedia,
      addUser,
      updateUser,
      deleteUser,
      trackPageVisit,
      trackProductView,
      trackCategoryView,
      trackCatalogueDownload,
      trackCataloguePreview,
      resetAnalytics,
      exportBackupJson,
      importBackupJson,
      resetToDefaults,
    }),
    [
      data,
      session,
      isOwner,
      backendMode,
      authLoading,
      sortedCategories,
      visibleCategories,
      sortedProducts,
      visibleProducts,
      sortedRooms,
      allMediaAssets,
      signIn,
      signOut,
      saveProduct,
      deleteProduct,
      toggleProductVisibility,
      toggleProductFeatured,
      moveProduct,
      duplicateProduct,
      updateCategory,
      moveCategory,
      updateRoom,
      moveRoom,
      updateMainCatalogue,
      updateSettings,
      submitInquiry,
      updateInquiryStatus,
      updateInquiryNote,
      deleteInquiry,
      addCustomMedia,
      deleteCustomMedia,
      addUser,
      updateUser,
      deleteUser,
      trackPageVisit,
      trackProductView,
      trackCategoryView,
      trackCatalogueDownload,
      trackCataloguePreview,
      resetAnalytics,
      exportBackupJson,
      importBackupJson,
      resetToDefaults,
    ]
  );

  return <SiteStoreContext.Provider value={value}>{children}</SiteStoreContext.Provider>;
}

export function useSiteStore() {
  const ctx = useContext(SiteStoreContext);
  if (!ctx) {
    throw new Error('useSiteStore must be used within SiteStoreProvider');
  }
  return ctx;
}
