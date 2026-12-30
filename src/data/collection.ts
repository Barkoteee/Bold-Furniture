export type CollectionGroup = 'office' | 'public' | 'school' | 'lab';

export interface CollectionGroupMeta {
  id: CollectionGroup;
  index: string;
  label: string;
  note: string;
  cataloguePdf: string;
  catalogueLabel: string;
}

export interface CategoryItem {
  id: string;
  group: CollectionGroup;
  index: string;
  title: string;
  note: string;
  image: string;
  imageAlt: string;
  imageFit?: 'cover' | 'contain';
}

export interface ProductItem {
  id: string;
  group: CollectionGroup;
  series: string;
  modelCode?: string;
  name: string;
  category: string;
  summary: string;
  specs?: string;
  image: string;
  imageAlt: string;
  imageFit?: 'cover' | 'contain';
  layoutSpan: string;
  aspectClass: string;
  offsetClass?: string;
}

export const BRAND_ASSETS = {
  secondaryLogo: '/assets/aistudio/Secondary_Logo_0d86087e.png',
  cataloguePdf: '/assets/catalogue/BOLD-Furniture-Catalogue-2027.pdf',
  catalogueCover: '/assets/catalogue/catalogue-cover.webp',
  heroSculpturalChair: '/src/assets/images/hero_showroom_piece_1798206550874.jpg',
} as const;

export const COLLECTION_GROUPS: CollectionGroupMeta[] = [
  {
    id: 'office',
    index: '01',
    label: 'Office',
    note: 'Executive desks, workstations, meeting tables & storage',
    cataloguePdf: '/assets/catalogue/BOLD-Furniture-Catalogue-2027.pdf',
    catalogueLabel: 'Office Catalogue 2027 PDF',
  },
  {
    id: 'public',
    index: '02',
    label: 'Public',
    note: 'Reception sofas, privacy booths & modular seating',
    cataloguePdf: '/assets/aistudio/SOFA_SERIES_9e38db5c.pdf',
    catalogueLabel: 'Sofa Series PDF',
  },
  {
    id: 'school',
    index: '03',
    label: 'School',
    note: 'Student desks, lecture rows & folding seminar tables',
    cataloguePdf: '/assets/aistudio/1.2._Student_Desk___Chair__MIGE__659a2ee1.pdf',
    catalogueLabel: 'School Furniture PDF',
  },
  {
    id: 'lab',
    index: '04',
    label: 'Lab',
    note: 'Modular lab benches, fume hoods & biosafety cabinets',
    cataloguePdf: '/assets/aistudio/E-catalog-2019-Eng_v1.1_7663d470.pdf',
    catalogueLabel: 'Lab Furniture E-Catalog PDF',
  },
];

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'executive-desks',
    group: 'office',
    index: '01',
    title: 'Executive Desks',
    note: 'Commanding proportion for quiet, focused leadership.',
    image: '/assets/bella/exec_desk_main.webp',
    imageAlt: 'Matte black executive desk with a warm cognac leather high-back chair and architectural storage wall',
  },
  {
    id: 'meeting-tables',
    group: 'office',
    index: '02',
    title: 'Meeting Tables',
    note: 'Architectural surfaces built for collective thought.',
    image: '/assets/bella/meeting_table_black.webp',
    imageAlt: 'Black-framed conference table beneath triple ring pendant lights with matching wall storage',
  },
  {
    id: 'public-acoustic-lobby',
    group: 'public',
    index: '03',
    title: 'Acoustic Lobby Seating',
    note: 'High-back privacy booths and modular public lounges.',
    image: '/assets/public/sofa_mg_ms_050.webp',
    imageAlt: 'Architectural public lobby furnished with high-back grey and red acoustic seating booths and modular ottomans',
  },
  {
    id: 'public-channel-sofa',
    group: 'public',
    index: '04',
    title: 'Channel-Tufted Sofa Set',
    note: 'Warm leather reception seating on chrome sled frames.',
    image: '/assets/public/sofa_mg_ms_008.webp',
    imageAlt: 'Warm brown channel-tufted leather sofa set with matching armchairs on brushed chrome sled legs',
  },
  {
    id: 'school-training-desks',
    group: 'school',
    index: '05',
    title: 'Modular Training Desks',
    note: 'Oak-topped lecture rows with lockable caster frames.',
    image: '/assets/school/school_mxx_026.webp',
    imageAlt: 'Bright classroom outfitted with oak-topped modular lecture desks, modesty panels, and orange rolling chairs',
  },
  {
    id: 'school-folding-desks',
    group: 'school',
    index: '06',
    title: 'Folding University Desks',
    note: 'Reconfigurable flip-top tables built for dynamic rooms.',
    image: '/assets/aistudio/image_3266e1e7.png',
    imageAlt: 'White modular folding university computer desks arranged in classroom rows',
  },
  {
    id: 'lab-island-bench',
    group: 'lab',
    index: '07',
    title: 'Modular Island Lab Bench',
    note: 'Height-adjustable research bench with utility spine.',
    image: '/assets/aistudio/image_35ff5e26.png',
    imageAlt: 'Modular white laboratory island bench with overhead reagent shelves, integrated sink, and mobile drawer units',
  },
  {
    id: 'lab-biosafety-cabinet',
    group: 'lab',
    index: '08',
    title: 'Class II Biosafety Cabinet',
    note: 'HEPA-filtered containment built for safe research.',
    image: '/assets/aistudio/image_872fb833.png',
    imageAlt: 'Row of illuminated Class II biological safety cabinets paired with ergonomic black laboratory chairs',
  },
];

export const FEATURED_PRODUCTS: ProductItem[] = [
  // OFFICE (Existing 6 pieces)
  {
    id: 'bella-executive-suite',
    group: 'office',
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
    group: 'office',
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
    group: 'office',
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
    group: 'office',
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
    group: 'office',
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
    group: 'office',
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

  // PUBLIC (5 sofa & lobby seating products from SOFA_SERIES_9e38db5c.pdf)
  {
    id: 'public-sofa-008',
    group: 'public',
    series: 'Sofa Series',
    modelCode: 'MG-MS-008',
    name: 'Channel-Tufted Reception Sofa Set',
    category: 'Public Seating',
    summary: 'Warm saddle-brown channel-stitched leather 3-seater and matching armchairs resting on crisp brushed chrome sled frames.',
    specs: 'Configuration: 3-seater + 1 + 1 · Chrome sled frame · Custom upholstery colors available',
    image: '/assets/public/sofa_mg_ms_008.webp',
    imageAlt: 'Warm brown channel-tufted leather sofa set with matching armchairs and chrome sled legs',
    layoutSpan: 'md:col-span-7',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'public-sofa-050',
    group: 'public',
    series: 'Sofa Series',
    modelCode: 'MG-MS-050',
    name: 'Acoustic Booth & Modular Lobby Set',
    category: 'Public Seating',
    summary: 'High-back privacy conversation booths paired with modular bench seating and compact ottomans built for high-traffic lobbies and waiting halls.',
    specs: 'Includes high-back booths, modular corner units & round poufs · Fabric upholstery',
    image: '/assets/public/sofa_mg_ms_050.webp',
    imageAlt: 'Modern public lobby with grey and red high-back acoustic booths and modular seating',
    layoutSpan: 'md:col-span-5',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'public-sofa-055',
    group: 'public',
    series: 'Sofa Series',
    modelCode: 'MG-MS-055',
    name: 'Nordic Timber-Base Sofa Set',
    category: 'Public Seating',
    summary: 'Tailored deep-teal upholstered sofa and lounge chairs grounded on a sculpted solid-wood plinth and tapered dark walnut legs.',
    specs: 'Configuration: 3-seater + 1 + 1 · Solid wood base frame · Textured woven fabric',
    image: '/assets/public/sofa_mg_ms_055.webp',
    imageAlt: 'Deep teal upholstered modern sofa set on dark wood legs in a sunlit reception room',
    layoutSpan: 'md:col-span-5',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'public-sofa-053',
    group: 'public',
    series: 'Sofa Series',
    modelCode: 'MG-MS-053',
    name: 'Espresso Executive Waiting Sofa',
    category: 'Public Seating',
    summary: 'Deep-cushioned espresso leather lounge suite with broad squared armrests and polished steel legs designed for dignified reception spaces.',
    specs: 'Configuration: 3-seater + 1 + 1 · Leatherette or genuine leather · Polished metal base',
    image: '/assets/public/sofa_mg_ms_053.webp',
    imageAlt: 'Espresso brown leather reception sofa set with wide armrests and chrome legs',
    layoutSpan: 'md:col-span-7',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'public-sofa-048',
    group: 'public',
    series: 'Sofa Series',
    modelCode: 'MG-MS-048',
    name: 'Charcoal Tufted Lobby Suite',
    category: 'Public Seating',
    summary: 'Clean-lined charcoal leather sofa and pair of club armchairs with structured button-tufted cushions on architectural brushed aluminum legs.',
    specs: 'Configuration: 3-seater + 1 + 1 · Tufted backrest · Brushed aluminum frame',
    image: '/assets/public/sofa_mg_ms_048.webp',
    imageAlt: 'Charcoal black button-tufted modern office sofa set on brushed metal legs',
    layoutSpan: 'md:col-span-5',
    aspectClass: 'aspect-[4/3]',
  },

  // SCHOOL (5 student, lecture & university products from 1.2._Student_Desk___Chair__MIGE__659a2ee1.pdf)
  {
    id: 'school-desk-026',
    group: 'school',
    series: 'University Series',
    modelCode: 'MXX-026',
    name: 'Modular Lecture Training Desk',
    category: 'School Furniture',
    summary: 'Contemporary multi-seat training desk rows with warm oak-grain tops, suspended modesty panels, and lockable mobile caster bases.',
    specs: 'Woodgrain laminate top · Modesty panel · Folding mobile frame with locking casters',
    image: '/assets/school/school_mxx_026.webp',
    imageAlt: 'Modern lecture hall equipped with oak modular training desks and orange rolling chairs',
    layoutSpan: 'md:col-span-7',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'school-desk-027',
    group: 'school',
    series: 'University Series',
    modelCode: 'MXX-027',
    name: 'Folding University Computer Desk',
    category: 'School Furniture',
    summary: 'Flip-top mobile classroom table engineered for rapid reconfiguration between lecture rows, U-shape seminars, and computer labs.',
    specs: 'Sizes: 1200×600×H750 · 1400×600×H750 · 1600×600×H750 mm · Nesting fold-top legs',
    image: '/assets/aistudio/image_3266e1e7.png',
    imageAlt: 'White modular folding university computer desks arranged in classroom rows',
    layoutSpan: 'md:col-span-5',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'school-desk-001',
    group: 'school',
    series: 'Lecture Hall Series',
    modelCode: 'MXX-001',
    name: 'Timber Lecture Hall Seating Row',
    category: 'School Furniture',
    summary: 'Fixed-row tiered auditorium desks pairing natural contoured plywood seats and continuous writing surfaces with heavy-duty black steel legs.',
    specs: 'Multi-row linked steel frame · Flip-up seats · Natural wood finish',
    image: '/assets/aistudio/image_ebd07285.png',
    imageAlt: 'Linked rows of natural timber and black steel lecture hall desks and flip-up seats',
    imageFit: 'contain',
    layoutSpan: 'md:col-span-5',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'school-desk-004',
    group: 'school',
    series: 'Lecture Hall Series',
    modelCode: 'MXX-004',
    name: 'Perforated Mesh Auditorium Desk',
    category: 'School Furniture',
    summary: 'High-durability fixed lecture desk system featuring ventilated matte-black perforated steel front panels, integrated book racks, and wood flip seats.',
    specs: 'Powder-coated perforated steel privacy panel · Flip-up timber seating · Floor-mounted base',
    image: '/assets/aistudio/image_c497b4fb.png',
    imageAlt: 'Black perforated steel mesh auditorium desk rows with natural wood writing tops and flip seats',
    imageFit: 'contain',
    layoutSpan: 'md:col-span-7',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'school-desk-022',
    group: 'school',
    series: 'University Series',
    modelCode: 'MXX-022',
    name: 'Mobile Folding Seminar Desk',
    category: 'School Furniture',
    summary: 'Slim-profile folding seminar table with integrated front modesty panel and smooth-gliding wheels for flexible training rooms.',
    specs: '1200 / 1400 / 1600 mm W × 400 or 450 mm D × H750 mm · Mobile caster legs',
    image: '/assets/aistudio/image_7ef1e783.png',
    imageAlt: 'Cluster of mobile folding seminar tables with light wood tops and grey modesty panels',
    imageFit: 'contain',
    layoutSpan: 'md:col-span-5',
    aspectClass: 'aspect-[4/3]',
  },

  // LAB (5 laboratory furniture systems from E-catalog-2019-Eng_v1.1_7663d470.pdf)
  {
    id: 'lab-level-pro',
    group: 'lab',
    series: 'LEVEL PRO Series',
    modelCode: 'H-LCS / H-LCP',
    name: 'Modular Island Lab Bench',
    category: 'Lab Furniture',
    summary: 'Flexible research island bench with interchangeable utility spine panels, independent height-adjustable reagent shelves, integrated sink, and mobile drawer pedestals.',
    specs: 'Height adjustment: 750 / 800 / 850 / 900 mm · Width: 900–1800 mm · Depth: 1650 mm',
    image: '/assets/aistudio/image_35ff5e26.png',
    imageAlt: 'Modular white laboratory island bench with overhead reagent shelves, integrated black sink, and mobile drawer units',
    layoutSpan: 'md:col-span-7',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'lab-fume-hood',
    group: 'lab',
    series: 'Exhaust System',
    modelCode: 'A-PR',
    name: 'Prime Laboratory Fume Hood',
    category: 'Lab Furniture',
    summary: 'Safety-certified laboratory fume hood built for containment of hazardous fumes, equipped with an airfoil intake, dished epoxy worktop, and combination glass sash.',
    specs: 'ASHRAE 110-2016 & EN 14175 · Width: 1200–2400 mm · Depth: 950 mm · 5mm tempered glass sash',
    image: '/assets/aistudio/image_d0aba6c0.png',
    imageAlt: 'Pair of white industrial Prime laboratory fume hoods with clear glass sashes and under-bench storage cabinets',
    layoutSpan: 'md:col-span-5',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'lab-biosafety',
    group: 'lab',
    series: 'Bioall Series',
    modelCode: 'CHC-777A2 / NB-704',
    name: 'Class II Biosafety Cabinet',
    category: 'Lab Furniture',
    summary: 'High-containment biological safety cabinet delivering HEPA/ULPA-filtered airflow, seamless stainless-steel interior chamber, and digital LCD monitoring.',
    specs: 'HEPA > 99.997% at 0.3 µm · SS 304 chamber · 6.38mm laminated safety glass · NSF / UL / CE options',
    image: '/assets/aistudio/image_872fb833.png',
    imageAlt: 'Row of illuminated Class II biological safety cabinets paired with ergonomic black laboratory chairs',
    layoutSpan: 'md:col-span-5',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'lab-overhead',
    group: 'lab',
    series: 'Lab Infrastructure',
    modelCode: 'H-OC / H-OS',
    name: 'Overhead Service Carrier',
    category: 'Lab Furniture',
    summary: 'Ceiling- or wall-mounted modular service spine organizing gas, water, vacuum, power, and optional extraction arms cleanly above laboratory work zones.',
    specs: 'Ceiling (H-OC): D705 × H285 mm · Wall (H-OS): D425 × H285 mm · Width: 900–1800 mm',
    image: '/assets/lab/lab_overhead_carrier.webp',
    imageAlt: 'Ceiling-mounted modular laboratory overhead service carrier fitted with color-coded utility valves',
    layoutSpan: 'md:col-span-7',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'lab-storage',
    group: 'lab',
    series: 'Storage System',
    modelCode: 'C-CLO-800F',
    name: 'Clean Storage Cabinet',
    category: 'Lab Furniture',
    summary: 'Corrosion-resistant reagent and equipment storage cabinet featuring phenolic-laminate interior shelving, amber acrylic doors, and an integrated triple filtering system.',
    specs: '800 × 500 × 2000 mm · Hybrid filter (acid, basic & organic gas) · LED interior lighting · 46 dB(A)',
    image: '/assets/aistudio/image_f400bb6e.png',
    imageAlt: 'Modern dark-ceiling laboratory room featuring a pair of amber-door clean storage cabinets beside a fume hood and mobile steel worktables',
    layoutSpan: 'md:col-span-5',
    aspectClass: 'aspect-[4/3]',
  },
];
