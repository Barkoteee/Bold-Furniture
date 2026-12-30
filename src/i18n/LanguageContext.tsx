import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export type Language = 'en' | 'am';

const LANG_STORAGE_KEY = 'bold_furniture_lang';

export const PHONE_LINES = [
  { id: 'line1', display: '+251 93 003 6202', href: 'tel:+251930036202' },
  { id: 'line2', display: '+251 94 263 6835', href: 'tel:+251942636835' },
] as const;

export const TRANSLATIONS = {
  en: {
    pageTitle: 'BOLD Furniture — The Art of Bold Living',
    nav: {
      homeAria: 'BOLD Furniture — Home',
      mainAria: 'Main navigation',
      mobileAria: 'Mobile navigation',
      mobileDialogAria: 'Mobile navigation menu',
      collection: 'Collection',
      collectionAria: 'Collection categories',
      about: 'About',
      showroom: 'Showroom',
      contact: 'Contact',
      callUs: 'Call us',
      callMenuAria: 'Phone numbers',
      line1: 'Line 1',
      line2: 'Line 2',
      switchToLight: 'Switch to light theme',
      switchToDark: 'Switch to dark theme',
      lightThemeTitle: 'Light theme',
      darkThemeTitle: 'Dark theme',
      lightLabel: 'Light',
      darkLabel: 'Dark',
      langGroupAria: 'Language switch',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      quickContactAria: 'Quick phone contact',
    },
    hero: {
      verticalTagline: 'The Art of Bold Living',
      beat1Eyebrow: 'Crafted For',
      beat1Line1: 'Modern',
      beat1Line2: 'Living',
      beat1Desc:
        'Architectural furniture crafted for modern homes and workspaces across Ethiopia.',
      exploreBtn: 'Explore the Collection',
      catalogueBtn: 'Catalogue 2027',
      beat2Eyebrow: '02 · Form in Motion',
      beat2Title: 'Simplicity in Every Curve',
      beat2Desc:
        'Bent smoked walnut cradle, blackened steel spine, and bronze joinery—finished from every angle.',
      beat3Eyebrow: '03 · Tailored Comfort',
      beat3Title: 'Walnut, Leather & Light',
      beat3Desc:
        'Hand-finished cognac saddle leather resting in quiet equilibrium.',
    },
    statement: {
      eyebrow: 'Our Philosophy',
      words: ['Crafted', 'for', 'Living,', 'Built', 'to', 'Last'],
      highlightStart: 3,
      subtitle:
        'Architectural furniture shaped for modern homes and workspaces across Ethiopia.',
    },
    categoriesSection: {
      eyebrow: 'The Collection',
      title: 'Eight Rooms of Form',
      scrollHint: 'Scroll to walk through',
      prevAria: 'Previous category',
      nextAria: 'Next category',
      viewAriaPrefix: 'View',
      items: {
        'executive-desks': {
          title: 'Executive Desks',
          note: 'Commanding proportion for quiet, focused leadership.',
          alt: 'Matte black executive desk with a warm cognac leather high-back chair and architectural storage wall',
        },
        workstations: {
          title: 'Workstations',
          note: 'Modular clarity shaped for modern teams.',
          alt: 'Black-framed collaborative workstation with integrated desktop organizers and matching credenza',
        },
        'meeting-tables': {
          title: 'Meeting Tables',
          note: 'Architectural surfaces built for collective thought.',
          alt: 'Black-framed conference table beneath triple ring pendant lights with matching wall storage',
        },
        storage: {
          title: 'Storage',
          note: 'Calm horizontal lines that keep spaces composed.',
          alt: 'Full-height textured ash and matte black wall cabinet with recessed open display niches',
        },
        lounge: {
          title: 'Lounge',
          note: 'Sculpted comfort anchored in warm shadow.',
          alt: 'Warm cognac leather sofa and matching lounge armchair on sleek matte black frames',
        },
      },
    },
    featured: {
      eyebrow: 'Selected Pieces',
      title: 'Featured Collection',
      subtitle:
        'Select any silhouette to preview finishes and open its specification sheet.',
      viewDetails: 'View Details',
      closeDrawerAria: 'Close detail view',
      finishesHeading: 'Finishes & Availability',
      finishesBody:
        'Available to view in person at the BOLD showroom or in our downloadable product catalogues.',
      inquireBtn: 'Visit Showroom to Inquire',
      items: {
        'bella-executive-suite': {
          series: 'Executive Suite',
          name: 'Signature Executive Desk Set',
          category: 'Executive Desks',
          summary:
            'Architectural desk paired with warm leather executive seating, guest lounge armchairs, and a full wall cabinet against a soft-black backdrop.',
          alt: 'Sunlit executive office suite with warm cognac leather seating against a dark architectural wall',
        },
        'bella-minimal-desk': {
          series: 'Executive Series',
          name: 'Linear Frame Executive Desk',
          category: 'Executive Desks',
          summary:
            'Clean matte-black steel frame supporting a broad desktop above a mobile three-drawer pedestal and ribbed leather seating.',
          alt: 'Minimalist matte black framed executive desk with cantilevered cognac leather chair and drawer pedestal',
        },
        'bella-low-credenza': {
          series: 'Storage Series',
          name: 'Two-Tone Architectural Credenza',
          category: 'Storage',
          summary:
            'Low-profile cabinet doors flanking open central display shelves for serene, balanced room organization.',
          alt: 'Low two-tone architectural credenza sideboard with open center shelving and a black floor lamp',
        },
        'bella-boardroom-table': {
          series: 'Boardroom Series',
          name: 'Halo Conference Table',
          category: 'Meeting Tables',
          summary:
            'Generous meeting surface anchored by sleek perimeter legs, paired with tailored black ribbed conference chairs.',
          alt: 'Modern conference table with black ribbed leather chairs under suspended ring pendant lighting',
        },
        'bella-team-workstation': {
          series: 'Workspace System',
          name: 'Modular Black Workstation',
          category: 'Workstations',
          summary:
            'Collaborative desk system framed in matte black with structured desktop storage modules and companion credenza.',
          alt: 'Black-framed collaborative workstation desk with integrated organizer boxes and storage cabinet',
        },
        'bella-club-armchairs': {
          series: 'Lounge Series',
          name: 'Cognac Club Armchair Pair',
          category: 'Lounge',
          summary:
            'Tailored warm-toned leather club armchairs grounded on tapered matte-black legs for reception and executive lounges.',
          alt: 'Pair of warm cognac leather club armchairs on matte black legs beside tall windows',
        },
      },
    },
    craft: {
      eyebrow: 'About BOLD Furniture',
      title: 'Built for Modern Homes & Workspaces',
      readAriaPrefix: 'Read',
      chapters: [
        {
          id: 'who' as const,
          index: '01',
          eyebrow: 'Who We Are',
          title: 'Furniture Shaped for Ethiopia',
          body: 'BOLD Furniture designs and supplies modern furniture for homes, executive suites, and growing workplaces across Ethiopia—bringing together warmth, clarity, and everyday function.',
          detail: 'Serving modern homes and offices.',
        },
        {
          id: 'build' as const,
          index: '02',
          eyebrow: 'What We Make',
          title: 'Complete Interior Collections',
          body: 'From executive desks and modular workstations to boardroom tables, architectural storage, and lounge seating, every piece works as part of a calm, cohesive room.',
          detail: 'Desks · Workstations · Meeting Tables · Storage · Lounge',
        },
        {
          id: 'spaces' as const,
          index: '03',
          eyebrow: 'Why It Matters',
          title: 'Spaces Built to Last',
          body: 'We focus on honest proportions, grounded finishes, and durable construction that outlast passing trends—turning offices and living spaces into lasting places to work, gather, and stay.',
          detail: 'The Art of Bold Living',
        },
      ],
    },
    catalogue: {
      eyebrow: 'Lookbook',
      title: 'Catalogue 2027',
      body: 'Explore our complete 2027 collection of executive desks, workstations, meeting tables, storage, and lounge seating in one downloadable edition.',
      downloadBtn: 'Download Catalogue 2027',
      previewBtn: 'Preview PDF',
      coverAlt: 'BOLD Furniture Catalogue 2027 front cover',
    },
    showroom: {
      eyebrow: 'Visit & Contact',
      title: 'The Showroom',
      body: 'Walk through the collection in person, call our showroom team directly, or locate the area on the map.',
      locationLabel: 'Locations',
      hqLabel: 'HQ',
      hqAddress: 'German Square, Near St. Gebriel Church, Addis Ababa',
      workshopLabel: 'Workshop',
      workshopAddress:
        'Akaki Kality, Wereda 02, in front of Aba Samuel Prison, AA',
      hoursLabel: 'Working Hours',
      hoursValue: '8:00 AM – 6:00 PM',
      phoneLabel: 'Phone',
      emailLabel: 'Email',
      searchPlaceholder: 'Search a neighborhood, landmark, or street...',
      searchAria: 'Search showroom area on Google Maps',
      locateBtn: 'Locate',
      openMapBtn: 'Open Map',
      notFoundStatus:
        'No matching location found. Try another street or area name.',
      quotaStatus: 'Unable to search locations right now due to API quota.',
      errorStatus:
        'Unable to look up that location right now. Please try again.',
      mapHoursPrefix: 'Hours:',
      mapsNotConfigured: 'Google Maps Not Configured',
      mapsNotConfiguredBody:
        'Add your Maps JavaScript API key to display the interactive showroom map.',
    },
    footer: {
      backToTopAria: 'BOLD Furniture — Back to top',
      ctaTitle: 'Ready to furnish your space?',
      ctaSubtitle: 'Visit our showroom or request a quote.',
      callUsBtn: 'Call us',
      line1: 'Line 1',
      line2: 'Line 2',
      tagline: 'The Art of Bold Living',
      studioBlurb:
        'Architectural furniture crafted for modern homes and workspaces across Ethiopia.',
      shopHeading: 'Shop',
      shopItems: ['Sofas', 'Armchairs', 'Tables', 'Beds', 'Workspace'],
      companyHeading: 'Company',
      about: 'About',
      showroom: 'Showroom',
      catalogue: 'Catalogue 2027',
      contact: 'Contact',
      visitHeading: 'Visit us',
      hqLabel: 'HQ',
      hqAddress: 'German Square, Near St. Gebriel Church, Addis Ababa',
      workshopLabel: 'Workshop',
      workshopAddress:
        'Akaki Kality, Wereda 02, in front of Aba Samuel Prison, AA',
      hoursValue: 'Open daily · 8:00 AM – 6:00 PM',
      getDirections: 'Get directions',
      rightsCountry: 'Ethiopia',
      privacy: 'Privacy',
      terms: 'Terms',
      backToTop: 'Back to top',
      designedBy: 'Designed by Barkot Studio',
      legalNoticeClose: 'Close',
      privacyBody:
        'BOLD Furniture respects your privacy. This website does not collect personal data automatically or share visitor information with third parties. When you call or visit our showroom, your details are used solely to assist with your furniture inquiry.',
      termsBody:
        'All furniture designs, product photographs, and Catalogue 2027 materials presented on this website are for showcase purposes. Availability, finishes, and custom sizing are confirmed directly through our showroom team.',
    },
  },
  am: {
    pageTitle: 'BOLD ፈርኒቸር — የቦልድ አኗኗር ጥበብ',
    nav: {
      homeAria: 'BOLD ፈርኒቸር — መነሻ',
      mainAria: 'ዋና ማውጫ',
      mobileAria: 'የሞባይል ማውጫ',
      mobileDialogAria: 'የሞባይል ማውጫ ዝርዝር',
      collection: 'ስብስብ',
      collectionAria: 'የስብስብ ዕቃዎች',
      about: 'ስለ እኛ',
      showroom: 'ማሳያ ክፍል',
      contact: 'ያግኙን',
      callUs: 'ይደውሉልን',
      callMenuAria: 'የስልክ ቁጥሮች',
      line1: 'መስመር 1',
      line2: 'መስመር 2',
      switchToLight: 'ወደ ብርሃን ገጽታ ይቀይሩ',
      switchToDark: 'ወደ ጨለማ ገጽታ ይቀይሩ',
      lightThemeTitle: 'ብርሃን ገጽታ',
      darkThemeTitle: 'ጨለማ ገጽታ',
      lightLabel: 'ብርሃን',
      darkLabel: 'ጨለማ',
      langGroupAria: 'የቋንቋ መቀየሪያ',
      openMenu: 'ማውጫውን ይክፈቱ',
      closeMenu: 'ማውጫውን ይዝጉ',
      quickContactAria: 'ፈጣን የስልክ መገናኛ',
    },
    hero: {
      verticalTagline: 'የቦልድ አኗኗር ጥበብ',
      beat1Eyebrow: 'ለዘመናዊ አኗኗር',
      beat1Line1: 'በጥበብ',
      beat1Line2: 'የተሠራ',
      beat1Desc:
        'በኢትዮጵያ ለሚገኙ ዘመናዊ መኖሪያ ቤቶችና የሥራ ቦታዎች በልዩ ጥበብ የተዘጋጁ የቤትና የቢሮ ዕቃዎች።',
      exploreBtn: 'ስብስቡን ይመልከቱ',
      catalogueBtn: 'የ2027 ካታሎግ',
      beat2Eyebrow: '02 · ቅርፅና እንቅስቃሴ',
      beat2Title: 'በእያንዳንዱ መስመር ውበት',
      beat2Desc:
        'በጥበብ የታጠፈ ዋልነት እንጨት፣ ጥቁር ብረት መዋቅርና የነሐስ መገጣጠሚያዎች — በሁሉም አቅጣጫ በጥንቃቄ የተጠናቀቀ።',
      beat3Eyebrow: '03 · በልክ የተዘጋጀ ምቾት',
      beat3Title: 'ዋልነት፣ ቆዳ እና ብርሃን',
      beat3Desc: 'በእጅ የተጠናቀቀ የኮኛክ ቀለም ቆዳ በሚዛናዊ ውበትና በተረጋጋ ምቾት።',
    },
    statement: {
      eyebrow: 'ፍልስፍናችን',
      words: ['ለመኖር', 'የተሠራ፣', 'ለዘለቄታ', 'የተገነባ'],
      highlightStart: 2,
      subtitle:
        'በኢትዮጵያ ለሚገኙ ዘመናዊ መኖሪያ ቤቶችና የሥራ ቦታዎች የተቀረፁ የቤትና የቢሮ ዕቃዎች።',
    },
    categoriesSection: {
      eyebrow: 'ስብስባችን',
      title: 'አምስቱ ዋና ዋና ክፍሎች',
      scrollHint: 'ለመመልከት ወደ ታች ይሸብልሉ',
      prevAria: 'ቀዳሚው ምድብ',
      nextAria: 'ቀጣዩ ምድብ',
      viewAriaPrefix: 'ይመልከቱ',
      items: {
        'executive-desks': {
          title: 'የሥራ አስፈጻሚ ጠረጴዛዎች',
          note: 'ለተረጋጋና ትኩረት ለሚጠይቅ አመራር የሚመጥን ግርማ ሞገስ ያለው ጠረጴዛ።',
          alt: 'ጥቁር የሥራ አስፈጻሚ ጠረጴዛ ከኮኛክ ቆዳ ወንበርና የግድግዳ ካቢኔ ጋር',
        },
        workstations: {
          title: 'የቡድን የሥራ ቦታዎች',
          note: 'ለዘመናዊ ቡድኖች ምቹና በቀላሉ የሚቀናጁ የሥራ ቦታዎች።',
          alt: 'ጥቁር ክፈፍ ያለው የቡድን ሥራ ጠረጴዛ ከተቀናጁ መደርደሪያዎች ጋር',
        },
        'meeting-tables': {
          title: 'የስብሰባ ጠረጴዛዎች',
          note: 'ለጋራ ውይይትና የሐሳብ ልውውጥ የተዘጋጁ ዘመናዊ ጠረጴዛዎች።',
          alt: 'ዘመናዊ የስብሰባ ጠረጴዛ ከቀለበት መብራቶችና ከግድግዳ ካቢኔ ጋር',
        },
        storage: {
          title: 'መደርደሪያዎችና ካቢኔዎች',
          note: 'ክፍሎችን በሥርዓት የሚያደራጁ ንጹሕና ቀላል ዲዛይን ያላቸው ካቢኔዎች።',
          alt: 'ሙሉ ቁመት ያለው የአሽ እንጨትና ጥቁር የግድግዳ ካቢኔ',
        },
        lounge: {
          title: 'የእንግዳ መቀበያና ማረፊያ',
          note: 'በውብ ቅርፅና በሞቃት ቀለም የተዘጋጀ ልዩ ምቾት።',
          alt: 'የኮኛክ ቆዳ ሶፋና መቀመጫ ወንበር በጥቁር ብረት ክፈፍ',
        },
      },
    },
    featured: {
      eyebrow: 'የተመረጡ ዕቃዎች',
      title: 'ተለይተው የቀረቡ ዕቃዎች',
      subtitle:
        'የዕቃውን አጨራረስና ዝርዝር መረጃ ለማየት የፈለጉትን ይምረጡ።',
      viewDetails: 'ዝርዝር ይመልከቱ',
      closeDrawerAria: 'ዝርዝር መግለጫ ይዝጉ',
      finishesHeading: 'አጨራረስና አቅርቦት',
      finishesBody:
        'በBOLD ማሳያ ክፍል በአካል መመልከት ወይም በ2027 ካታሎግ ውስጥ ማየት ይችላሉ።',
      inquireBtn: 'ለበለጠ መረጃ ማሳያ ክፍላችንን ይጎብኙ',
      items: {
        'bella-executive-suite': {
          series: 'የሥራ አስፈጻሚ ስብስብ',
          name: 'ልዩ የሥራ አስፈጻሚ ጠረጴዛ ስብስብ',
          category: 'የሥራ አስፈጻሚ ጠረጴዛዎች',
          summary:
            'ምቹ የቆዳ የሥራ አስፈጻሚ ወንበር፣ የእንግዳ መቀመጫዎችና ሙሉ የግድግዳ ካቢኔ ያለው ዘመናዊ የቢሮ ስብስብ።',
          alt: 'ብርሃን የገባበት የሥራ አስፈጻሚ ቢሮ ከኮኛክ ቆዳ መቀመጫዎች ጋር',
        },
        'bella-minimal-desk': {
          series: 'የሥራ አስፈጻሚ ምድብ',
          name: 'ቀላል ክፈፍ ያለው የሥራ አስፈጻሚ ጠረጴዛ',
          category: 'የሥራ አስፈጻሚ ጠረጴዛዎች',
          summary:
            'ሰፊ መሥሪያ ገጽ የሚደግፍ ጥቁር ብረት ክፈፍ፣ ተንቀሳቃሽ ባለ ሦስት መሳቢያና ዘመናዊ የቆዳ ወንበር።',
          alt: 'ቀላል ጥቁር ክፈፍ ያለው የሥራ አስፈጻሚ ጠረጴዛ ከቆዳ ወንበር ጋር',
        },
        'bella-low-credenza': {
          series: 'የካቢኔ ስብስብ',
          name: 'ባለ ሁለት ቀለም ዝቅተኛ ካቢኔ',
          category: 'መደርደሪያዎችና ካቢኔዎች',
          summary:
            'ክፍሉን በሥርዓትና በውበት ለማደራጀት መሃል ላይ ክፍት መደርደሪያዎች ያሉት ዝቅተኛ ካቢኔ።',
          alt: 'ክፍት መደርደሪያዎች ያሉት ባለ ሁለት ቀለም ዝቅተኛ ካቢኔ',
        },
        'bella-boardroom-table': {
          series: 'የስብሰባ ክፍል ስብስብ',
          name: 'ሃሎ የስብሰባ ጠረጴዛ',
          category: 'የስብሰባ ጠረጴዛዎች',
          summary:
            'በጠንካራ የብረት እግሮች የተደገፈ ሰፊ የስብሰባ ጠረጴዛ፣ ከምቹ ጥቁር የቆዳ ወንበሮች ጋር።',
          alt: 'ዘመናዊ የስብሰባ ጠረጴዛ ከጥቁር የቆዳ ወንበሮች ጋር',
        },
        'bella-team-workstation': {
          series: 'የሥራ ቦታ ስብስብ',
          name: 'የቡድን ጥቁር የሥራ ጠረጴዛ',
          category: 'የቡድን የሥራ ቦታዎች',
          summary:
            'የተደራጀ ማከማቻና አጃቢ ካቢኔ ያለው ለቡድን ሥራ ምቹ ጠረጴዛ።',
          alt: 'ጥቁር ክፈፍ ያለው የቡድን የሥራ ጠረጴዛ ከማከማቻ ሳጥኖች ጋር',
        },
        'bella-club-armchairs': {
          series: 'የማረፊያ ስብስብ',
          name: 'ጥንድ የኮኛክ ቆዳ መቀመጫ ወንበሮች',
          category: 'የእንግዳ መቀበያና ማረፊያ',
          summary:
            'ለእንግዳ መቀበያና ለሥራ አስፈጻሚ ማረፊያ የሚሆኑ፣ ጥቁር እግር ያላቸው ምቹ የኮኛክ ቆዳ ወንበሮች።',
          alt: 'ጥንድ የኮኛክ ቆዳ መቀመጫ ወንበሮች በመስኮት አጠገብ',
        },
      },
    },
    craft: {
      eyebrow: 'ስለ BOLD ፈርኒቸር',
      title: 'ለዘመናዊ ቤቶችና የሥራ ቦታዎች የተዘጋጀ',
      readAriaPrefix: 'ያንብቡ',
      chapters: [
        {
          id: 'who' as const,
          index: '01',
          eyebrow: 'እኛ ማን ነን',
          title: 'ለኢትዮጵያ የተሠሩ ዘመናዊ ዕቃዎች',
          body: 'BOLD ፈርኒቸር በመላው ኢትዮጵያ ለሚገኙ መኖሪያ ቤቶች፣ የሥራ አስፈጻሚ ቢሮዎችና እያደጉ ላሉ የሥራ ቦታዎች ውብ፣ ምቹና ዘላቂ ዘመናዊ ዕቃዎችን ዲዛይን አድርጎ ያቀርባል።',
          detail: 'ለዘመናዊ መኖሪያ ቤቶችና ቢሮዎች።',
        },
        {
          id: 'build' as const,
          index: '02',
          eyebrow: 'የምናመርታቸው ዕቃዎች',
          title: 'ሙሉ የቤትና የቢሮ ዕቃዎች ስብስብ',
          body: 'ከሥራ አስፈጻሚ ጠረጴዛዎችና የቡድን የሥራ ቦታዎች እስከ ስብሰባ ጠረጴዛዎች፣ ካቢኔዎችና የእንግዳ መቀመጫዎች ድረስ እያንዳንዱ ዕቃ እርስ በርሱ ተስማምቶ ውብ ክፍል ይፈጥራል።',
          detail: 'ጠረጴዛዎች · የሥራ ቦታዎች · የስብሰባ ጠረጴዛዎች · ካቢኔዎች · ማረፊያ',
        },
        {
          id: 'spaces' as const,
          index: '03',
          eyebrow: 'የጥራት መለያችን',
          title: 'ለዘመናት የሚቆዩ ውብ ቦታዎች',
          body: 'በጊዜያዊ ፋሽን የማይለወጥ ዲዛይን፣ ጠንካራ አሠራርና ጥራት ያለው አጨራረስ ላይ እናተኩራለን፤ ቤቶችንና ቢሮዎችን ለዘመናት የሚያገለግሉ ምቹ ቦታዎች እናደርጋለን።',
          detail: 'የቦልድ አኗኗር ጥበብ',
        },
      ],
    },
    catalogue: {
      eyebrow: 'የ2027 እትም',
      title: 'የ2027 ካታሎግ',
      body: 'ሙሉውን የ2027 ስብስባችንን — የሥራ አስፈጻሚ ጠረጴዛዎች፣ የቡድን የሥራ ቦታዎች፣ የስብሰባ ጠረጴዛዎች፣ ካቢኔዎችና የእንግዳ መቀመጫዎች — በአንድ የPDF ካታሎግ ያውርዱና ይመልከቱ።',
      downloadBtn: 'የ2027 ካታሎግ ያውርዱ',
      previewBtn: 'PDF ይመልከቱ',
      coverAlt: 'የBOLD ፈርኒቸር የ2027 ካታሎግ ሽፋን',
    },
    showroom: {
      eyebrow: 'አድራሻና ግንኙነት',
      title: 'ማሳያ ክፍላችን',
      body: 'ስብስቡን በአካል ይመልከቱ፣ በቀጥታ ይደውሉልን ወይም አድራሻውን በካርታ ላይ ያግኙ።',
      locationLabel: 'አድራሻዎቻችን',
      hqLabel: 'ዋና ቢሮ',
      hqAddress: 'ጀርመን አደባባይ፣ ቅዱስ ገብርኤል ቤተክርስቲያን አጠገብ፣ አዲስ አበባ',
      workshopLabel: 'ወርክሾፕ',
      workshopAddress: 'አቃቂ ቃሊቲ፣ ወረዳ 02፣ አባ ሳሙኤል እስር ቤት ፊት ለፊት፣ አዲስ አበባ',
      hoursLabel: 'የሥራ ሰዓት',
      hoursValue: 'ከጠዋቱ 2:00 – ከምሽቱ 12:00 (8:00 AM – 6:00 PM)',
      phoneLabel: 'ስልክ',
      emailLabel: 'ኢሜይል',
      searchPlaceholder: 'ሰፈር፣ የታወቀ ቦታ ወይም መንገድ ይፈልጉ...',
      searchAria: 'በጉግል ካርታ ላይ የማሳያ ክፍላችንን አካባቢ ይፈልጉ',
      locateBtn: 'ይፈልጉ',
      openMapBtn: 'በካርታ ይክፈቱ',
      notFoundStatus: 'የፈለጉት ቦታ አልተገኘም። እባክዎ ሌላ መንገድ ወይም ሰፈር ይሞክሩ።',
      quotaStatus: 'በአሁኑ ጊዜ የካርታ ፍለጋ አገልግሎቱ ገደብ ላይ ስለደረሰ መፈለግ አልተቻለም።',
      errorStatus: 'ቦታውን አሁን ማግኘት አልተቻለም። እባክዎ እንደገና ይሞክሩ።',
      mapHoursPrefix: 'የሥራ ሰዓት፦',
      mapsNotConfigured: 'ጉግል ካርታ አልተዋቀረም',
      mapsNotConfiguredBody:
        'ካርታውን ለማሳየት የMaps JavaScript API ቁልፍዎን ያክሉ።',
    },
    footer: {
      backToTopAria: 'BOLD ፈርኒቸር — ወደ ላይ ይመለሱ',
      ctaTitle: 'ቦታዎን ለማስዋብ ዝግጁ ነዎት?',
      ctaSubtitle: 'ማሳያ ክፍላችንን ይጎብኙ ወይም የዋጋ ግምት ይጠይቁ።',
      callUsBtn: 'ይደውሉልን',
      line1: 'መስመር 1',
      line2: 'መስመር 2',
      tagline: 'የቦልድ አኗኗር ጥበብ',
      studioBlurb:
        'በኢትዮጵያ ለሚገኙ ዘመናዊ መኖሪያ ቤቶችና የሥራ ቦታዎች በልዩ ጥበብ የተዘጋጁ የቤትና የቢሮ ዕቃዎች።',
      shopHeading: 'ምርቶች',
      shopItems: ['ሶፋዎች', 'መቀመጫ ወንበሮች', 'ጠረጴዛዎች', 'አልጋዎች', 'የሥራ ቦታ ዕቃዎች'],
      companyHeading: 'ድርጅታችን',
      about: 'ስለ እኛ',
      showroom: 'ማሳያ ክፍል',
      catalogue: 'የ2027 ካታሎግ',
      contact: 'ያግኙን',
      visitHeading: 'ይጎብኙን',
      hqLabel: 'ዋና ቢሮ',
      hqAddress: 'ጀርመን አደባባይ፣ ቅዱስ ገብርኤል ቤተክርስቲያን አጠገብ፣ አዲስ አበባ',
      workshopLabel: 'ወርክሾፕ',
      workshopAddress: 'አቃቂ ቃሊቲ፣ ወረዳ 02፣ አባ ሳሙኤል እስር ቤት ፊት ለፊት፣ አዲስ አበባ',
      hoursValue: 'በየቀኑ · 2:00 – 12:00 (8:00 AM – 6:00 PM)',
      getDirections: 'አቅጣጫ ያግኙ',
      rightsCountry: 'ኢትዮጵያ',
      privacy: 'ግላዊነት',
      terms: 'ውሎች',
      backToTop: 'ወደ ላይ',
      designedBy: 'በBarkot Studio የተነደፈ',
      legalNoticeClose: 'ይዝጉ',
      privacyBody:
        'BOLD ፈርኒቸር ግላዊነትዎን ያከብራል። ይህ ድረ-ገጽ የግል መረጃዎን በራስ-ሰር አይሰበስብም፤ ለሦስተኛ ወገንም አያጋራም። ወደ ማሳያ ክፍላችን ሲደውሉ ወይም ሲጎብኙ የሚሰጡን መረጃ ለጥያቄዎ ምላሽ ለመስጠት ብቻ ይውላል።',
      termsBody:
        'በዚህ ድረ-ገጽ ላይ የቀረቡት ዲዛይኖች፣ ፎቶዎችና የ2027 ካታሎግ መረጃዎች ለማሳያ የቀረቡ ናቸው። የዕቃዎቹ ተገኝነት፣ አጨራረስና ልዩ መጠኖች በቀጥታ ከማሳያ ክፍላችን ቡድን ጋር ይረጋገጣሉ።',
    },
  },
} as const;

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (typeof TRANSLATIONS)[Language];
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang] = useState<Language>('en');

  const setLang = useCallback((_next: Language) => {
    // English-only site
  }, []);

  useEffect(() => {
    document.documentElement.lang = 'en';
    document.title = TRANSLATIONS.en.pageTitle;
    window.localStorage.removeItem(LANG_STORAGE_KEY);
  }, []);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: TRANSLATIONS.en }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
