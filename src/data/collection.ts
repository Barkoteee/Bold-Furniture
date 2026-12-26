export interface CategoryItem {
  id: string;
  index: string;
  title: string;
  note: string;
  image: string;
  imageAlt: string;
}

export interface ProductItem {
  id: string;
  series: string;
  name: string;
  category: string;
  summary: string;
  image: string;
  imageAlt: string;
  layoutSpan: string;
  aspectClass: string;
  offsetClass?: string;
}

export const BRAND_ASSETS = {
  secondaryLogo: '/assets/aistudio/Secondary_Logo_0d86087e.png',
  cataloguePdf: '/assets/aistudio/BOLD_Furniture_Catalogue_2027__1__9b17bdbd.pdf',
  catalogueCover: '/assets/catalogue/catalogue-cover.webp',
  heroSculpturalChair: '/src/assets/images/hero_showroom_piece_1798206550874.jpg',
} as const;

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'executive-desks',
    index: '01',
    title: 'Executive Desks',
    note: 'Commanding proportion for quiet, focused leadership.',
    image: '/assets/bella/exec_desk_main.webp',
    imageAlt: 'Matte black executive desk with a warm cognac leather high-back chair and architectural storage wall',
  },
  {
    id: 'workstations',
    index: '02',
    title: 'Workstations',
    note: 'Modular clarity shaped for modern teams.',
    image: '/assets/bella/workstation_black.webp',
    imageAlt: 'Black-framed collaborative workstation with integrated desktop organizers and matching credenza',
  },
  {
    id: 'meeting-tables',
    index: '03',
    title: 'Meeting Tables',
    note: 'Architectural surfaces built for collective thought.',
    image: '/assets/bella/meeting_table_black.webp',
    imageAlt: 'Black-framed conference table beneath triple ring pendant lights with matching wall storage',
  },
  {
    id: 'storage',
    index: '04',
    title: 'Storage',
    note: 'Calm horizontal lines that keep spaces composed.',
    image: '/assets/bella/storage_wall_cabinet.webp',
    imageAlt: 'Full-height textured ash and matte black wall cabinet with recessed open display niches',
  },
  {
    id: 'lounge',
    index: '05',
    title: 'Lounge',
    note: 'Sculpted comfort anchored in warm shadow.',
    image: '/assets/bella/lounge_sofa_cognac.webp',
    imageAlt: 'Warm cognac leather sofa and matching lounge armchair on sleek matte black frames',
  },
];

export const FEATURED_PRODUCTS: ProductItem[] = [
  {
    id: 'bella-executive-suite',
    series: 'Executive Suite',
    name: 'Signature Executive Desk Set',
    category: 'Executive Desks',
    summary: 'Architectural desk paired with warm leather executive seating, guest lounge armchairs, and a full wall cabinet against a soft-black backdrop.',
    image: '/assets/bella/exec_suite_warm.webp',
    imageAlt: 'Sunlit executive office suite with warm cognac leather seating against a dark architectural wall',
    layoutSpan: 'md:col-span-7',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'bella-minimal-desk',
    series: 'Executive Series',
    name: 'Linear Frame Executive Desk',
    category: 'Executive Desks',
    summary: 'Clean matte-black steel frame supporting a broad desktop above a mobile three-drawer pedestal and ribbed leather seating.',
    image: '/assets/bella/exec_desk_minimal.webp',
    imageAlt: 'Minimalist matte black framed executive desk with cantilevered cognac leather chair and drawer pedestal',
    layoutSpan: 'md:col-span-5',
    aspectClass: 'aspect-[4/3]',
    offsetClass: 'md:mt-16',
  },
  {
    id: 'bella-low-credenza',
    series: 'Storage Series',
    name: 'Two-Tone Architectural Credenza',
    category: 'Storage',
    summary: 'Low-profile cabinet doors flanking open central display shelves for serene, balanced room organization.',
    image: '/assets/bella/storage_credenza.webp',
    imageAlt: 'Low two-tone architectural credenza sideboard with open center shelving and a black floor lamp',
    layoutSpan: 'md:col-span-5',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'bella-boardroom-table',
    series: 'Boardroom Series',
    name: 'Halo Conference Table',
    category: 'Meeting Tables',
    summary: 'Generous meeting surface anchored by sleek perimeter legs, paired with tailored black ribbed conference chairs.',
    image: '/assets/bella/meeting_table_rings.webp',
    imageAlt: 'Modern conference table with black ribbed leather chairs under suspended ring pendant lighting',
    layoutSpan: 'md:col-span-7',
    aspectClass: 'aspect-[16/10]',
    offsetClass: 'md:mt-12',
  },
  {
    id: 'bella-team-workstation',
    series: 'Workspace System',
    name: 'Modular Black Workstation',
    category: 'Workstations',
    summary: 'Collaborative desk system framed in matte black with structured desktop storage modules and companion credenza.',
    image: '/assets/bella/workstation_black.webp',
    imageAlt: 'Black-framed collaborative workstation desk with integrated organizer boxes and storage cabinet',
    layoutSpan: 'md:col-span-7',
    aspectClass: 'aspect-[16/10]',
  },
  {
    id: 'bella-club-armchairs',
    series: 'Lounge Series',
    name: 'Cognac Club Armchair Pair',
    category: 'Lounge',
    summary: 'Tailored warm-toned leather club armchairs grounded on tapered matte-black legs for reception and executive lounges.',
    image: '/assets/bella/lounge_armchairs_cognac.webp',
    imageAlt: 'Pair of warm cognac leather club armchairs on matte black legs beside tall windows',
    layoutSpan: 'md:col-span-5',
    aspectClass: 'aspect-[4/3]',
    offsetClass: 'md:mt-14',
  },
];
