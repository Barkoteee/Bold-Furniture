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
      collectionAria: 'Collection products',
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
      title: 'Five Rooms of Form',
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
        'Available to view in person at the BOLD showroom or in the Catalogue 2027 edition.',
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
      switchToLight: 'ወደ ብርሃን ገጽታ ቀይር',
      switchToDark: 'ወደ ጨለማ ገጽታ ቀይር',
      lightThemeTitle: 'ብርሃን ገጽታ',
      darkThemeTitle: 'ጨለማ ገጽታ',
      lightLabel: 'ብርሃን',
      darkLabel: 'ጨለማ',
      langGroupAria: 'ቋንቋ መቀየሪያ',
      openMenu: 'ማውጫ ክፈት',
      closeMenu: 'ማውጫ ዝጋ',
      quickContactAria: 'ፈጣን የስልክ መገናኛ',
    },
    hero: {
      verticalTagline: 'የቦልድ አኗኗር ጥበብ',
      beat1Eyebrow: 'በጥበብ የተሠራ ለ',
      beat1Line1: 'ዘመናዊ',
      beat1Line2: 'አኗኗር',
      beat1Desc:
        'በኢትዮጵያ ውስጥ ለዘመናዊ መኖሪያ ቤቶችና የሥራ ቦታዎች በልዩ ጥበብ የተዘጋጁ የቤትና የቢሮ ዕቃዎች።',
      exploreBtn: 'ስብስቡን ይመልከቱ',
      catalogueBtn: 'ካታሎግ 2027',
      beat2Eyebrow: '02 · ቅርፅ በእንቅስቃሴ',
      beat2Title: 'በእያንዳንዱ መታጠፊያ ቅለት',
      beat2Desc:
        'የተጠማዘዘ ጥቁር ዋልነት እንጨት፣ የጠቆረ ብረት መዋቅርና የነሐስ መገጣጠሚያዎች — ከሁሉም አቅጣጫ በጥራት የተጠናቀቀ።',
      beat3Eyebrow: '03 · የተመጠነ ምቾት',
      beat3Title: 'ዋልነት፣ ቆዳ እና ብርሃን',
      beat3Desc: 'በእጅ የተጠናቀቀ የኮኛክ ቀለም ቆዳ በጸጥታና በሚዛናዊ ውበት።',
    },
    statement: {
      eyebrow: 'የእኛ ፍልስፍና',
      words: ['ለመኖር', 'የተሠራ፣', 'ለዘለቄታ', 'የተገነባ'],
      highlightStart: 2,
      subtitle:
        'በኢትዮጵያ ውስጥ ለዘመናዊ መኖሪያ ቤቶችና የሥራ ቦታዎች የተቀረፁ የቤትና የቢሮ ዕቃዎች።',
    },
    categoriesSection: {
      eyebrow: 'ስብስባችን',
      title: 'አምስት የቅርፅ ክፍሎች',
      scrollHint: 'ለመመልከት ወደ ታች ያሽከርክሩ',
      prevAria: 'ቀዳሚ ምድብ',
      nextAria: 'ቀጣይ ምድብ',
      viewAriaPrefix: 'ተመልከት',
      items: {
        'executive-desks': {
          title: 'የሥራ አስፈጻሚ ጠረጴዛዎች',
          note: 'ለጸጥታና ለተኮረ አመራር የሚመጥን ግርማ ያለው መጠን።',
          alt: 'ጥቁር የሥራ አስፈጻሚ ጠረጴዛ ከኮኛክ ቆዳ ወንበር እና የግድግዳ ካቢኔ ጋር',
        },
        workstations: {
          title: 'የቡድን የሥራ ቦታዎች',
          note: 'ለዘመናዊ ቡድኖች የተዘጋጀ ሞጁላር ግልጽነት።',
          alt: 'ጥቁር ክፈፍ ያለው የቡድን ሥራ ጠረጴዛ ከተቀናጁ መደርደሪያዎች ጋር',
        },
        'meeting-tables': {
          title: 'የስብሰባ ጠረጴዛዎች',
          note: 'ለጋራ ውይይትና ሃሳብ ልውውጥ የተገነቡ ዘመናዊ ጠረጴዛዎች።',
          alt: 'ዘመናዊ የስብሰባ ጠረጴዛ ከቀለበት መብራቶችና ከግድግዳ ካቢኔ ጋር',
        },
        storage: {
          title: 'መደርደሪያዎችና ካቢኔዎች',
          note: 'ቦታዎችን በሥርዓት የሚያስቀምጡ ጸጥ ያሉ አግዳሚ መስመሮች።',
          alt: 'ሙሉ ቁመት ያለው የአሽ እንጨትና ጥቁር የግድግዳ ካቢኔ',
        },
        lounge: {
          title: 'የእንግዳ መቀበያና ማረፊያ',
          note: 'በሞቃት ውበት የተቀረጸ ዘመናዊ ምቾት።',
          alt: 'ሞቃት የኮኛክ ቆዳ ሶፋ እና መቀመጫ ወንበር በጥቁር ብረት ክፈፍ',
        },
      },
    },
    featured: {
      eyebrow: 'የተመረጡ ዕቃዎች',
      title: 'ተለይተው የቀረቡ ስብስቦች',
      subtitle:
        'አጨራረሶችን ለመመልከትና ዝርዝር መረጃ ለመክፈት ማንኛውንም ዕቃ ይምረጡ።',
      viewDetails: 'ዝርዝር ይመልከቱ',
      closeDrawerAria: 'ዝርዝር መግለጫ ዝጋ',
      finishesHeading: 'አጨራረስ እና ተገኝነት',
      finishesBody:
        'በቦልድ ማሳያ ክፍል በአካል ወይም በ2027 ካታሎግ እትም ላይ ማየት ይችላሉ።',
      inquireBtn: 'ለመጠየቅ ማሳያ ክፍሉን ይጎብኙ',
      items: {
        'bella-executive-suite': {
          series: 'የሥራ አስፈጻሚ ስብስብ',
          name: 'ልዩ የሥራ አስፈጻሚ ጠረጴዛ ስብስብ',
          category: 'የሥራ አስፈጻሚ ጠረጴዛዎች',
          summary:
            'ሞቃት የቆዳ የሥራ አስፈጻሚ ወንበር፣ የእንግዳ መቀመጫ ወንበሮችና ሙሉ የግድግዳ ካቢኔ ያለው ዘመናዊ የቢሮ ስብስብ።',
          alt: 'ብርሃን የገባበት የሥራ አስፈጻሚ ቢሮ ከኮኛክ ቆዳ መቀመጫዎች ጋር',
        },
        'bella-minimal-desk': {
          series: 'የሥራ አስፈጻሚ ተከታታይ',
          name: 'ቀጭን ክፈፍ ያለው የሥራ አስፈጻሚ ጠረጴዛ',
          category: 'የሥራ አስፈጻሚ ጠረጴዛዎች',
          summary:
            'ሰፊ ጠረጴዛን የሚደግፍ ንጹህ ጥቁር ብረት ክፈፍ፣ ተንቀሳቃሽ ባለ ሦስት መሳቢያ ሳጥን እና ዘመናዊ የቆዳ ወንበር።',
          alt: 'ቀላል ጥቁር ክፈፍ ያለው የሥራ አስፈጻሚ ጠረጴዛ ከቆዳ ወንበር ጋር',
        },
        'bella-low-credenza': {
          series: 'የማከማቻ ተከታታይ',
          name: 'ባለ ሁለት ቀለም ዝቅተኛ ካቢኔ',
          category: 'መደርደሪያዎችና ካቢኔዎች',
          summary:
            'ክፍሎችን በተመጣጠነ ውበት ለማደራጀት በመሃል ክፍት መደርደሪያዎች ያሉት ዝቅተኛ ካቢኔ።',
          alt: 'ክፍት መደርደሪያዎች ያሉት ባለ ሁለት ቀለም ዝቅተኛ ካቢኔ',
        },
        'bella-boardroom-table': {
          series: 'የስብሰባ ክፍል ተከታታይ',
          name: 'ሃሎ የስብሰባ ጠረጴዛ',
          category: 'የስብሰባ ጠረጴዛዎች',
          summary:
            'በጥቁር የብረት እግሮች የተደገፈ ሰፊ የስብሰባ ጠረጴዛ ከተመጠኑ ጥቁር የቆዳ ወንበሮች ጋር።',
          alt: 'ዘመናዊ የስብሰባ ጠረጴዛ ከጥቁር የቆዳ ወንበሮች ጋር',
        },
        'bella-team-workstation': {
          series: 'የሥራ ቦታ ሥርዓት',
          name: 'ሞጁላር ጥቁር የሥራ ጠረጴዛ',
          category: 'የቡድን የሥራ ቦታዎች',
          summary:
            'የተደራጀ የጠረጴዛ ማከማቻና ተጓዳኝ ካቢኔ ያለው ለቡድን ሥራ የተዘጋጀ ጠረጴዛ።',
          alt: 'ጥቁር ክፈፍ ያለው የቡድን የሥራ ጠረጴዛ ከማከማቻ ሳጥኖች ጋር',
        },
        'bella-club-armchairs': {
          series: 'የማረፊያ ተከታታይ',
          name: 'ጥንድ የኮኛክ ቆዳ መቀመጫ ወንበሮች',
          category: 'የእንግዳ መቀበያና ማረፊያ',
          summary:
            'ለእንግዳ መቀበያና ለሥራ አስፈጻሚ ማረፊያ የተዘጋጁ ሞቃት የቆዳ ወንበሮች በጥቁር እግሮች ላይ።',
          alt: 'ጥንድ የኮኛክ ቆዳ መቀመጫ ወንበሮች በመስኮት አጠገብ',
        },
      },
    },
    craft: {
      eyebrow: 'ስለ BOLD ፈርኒቸር',
      title: 'ለዘመናዊ ቤቶችና የሥራ ቦታዎች የተገነባ',
      readAriaPrefix: 'አንብብ',
      chapters: [
        {
          id: 'who' as const,
          index: '01',
          eyebrow: 'እኛ ማን ነን',
          title: 'ለኢትዮጵያ የተቀረፁ የቤት ዕቃዎች',
          body: 'BOLD ፈርኒቸር በመላው ኢትዮጵያ ለመኖሪያ ቤቶች፣ ለሥራ አስፈጻሚ ቢሮዎችና ለእያደጉ ላሉ የሥራ ቦታዎች ሞቃት፣ ግልጽና ዘላቂ ዘመናዊ ዕቃዎችን ይነድፋል ያቀርባልም።',
          detail: 'ዘመናዊ መኖሪያ ቤቶችንና ቢሮዎችን እናገለግላለን።',
        },
        {
          id: 'build' as const,
          index: '02',
          eyebrow: 'ምን እንሠራለን',
          title: 'ሙሉ የውስጥ ዲዛይን ስብስቦች',
          body: 'ከሥራ አስፈጻሚ ጠረጴዛዎችና ሞጁላር የሥራ ቦታዎች እስከ ስብሰባ ጠረጴዛዎች፣ ካቢኔዎችና የእንግዳ መቀመጫዎች ድረስ እያንዳንዱ ዕቃ አብሮ ተዋህዶ ይሠራል።',
          detail: 'ጠረጴዛዎች · የሥራ ቦታዎች · የስብሰባ ጠረጴዛዎች · ካቢኔዎች · ማረፊያ',
        },
        {
          id: 'spaces' as const,
          index: '03',
          eyebrow: 'ለምን ይጠቅማል',
          title: 'ለዘለቄታ የተገነቡ ቦታዎች',
          body: 'በጊዜያዊ ፋሽን የማይለወጡ ትክክለኛ መጠኖች፣ ጠንካራ ግንባታና ውብ አጨራረሶች ላይ እናተኩራለን — ቢሮዎችንና ቤቶችን ለዘለቄታ የሚያገለግሉ ምቹ ቦታዎች እናደርጋለን።',
          detail: 'የቦልድ አኗኗር ጥበብ',
        },
      ],
    },
    catalogue: {
      eyebrow: 'የሥራዎች መጽሐፍ',
      title: 'ካታሎግ 2027',
      body: 'የሥራ አስፈጻሚ ጠረጴዛዎችን፣ የሥራ ቦታዎችን፣ የስብሰባ ጠረጴዛዎችን፣ ካቢኔዎችንና የእንግዳ መቀመጫዎችን በአንድ የሚወርድ የ2027 ካታሎግ ውስጥ ያስሱ።',
      downloadBtn: 'ካታሎግ 2027 አውርድ',
      previewBtn: 'PDF ተመልከት',
      coverAlt: 'የBOLD ፈርኒቸር ካታሎግ 2027 ሽፋን',
    },
    showroom: {
      eyebrow: 'ጉብኝት እና ግንኙነት',
      title: 'ማሳያ ክፍሉ',
      body: 'ስብስቡን በአካል ይመልከቱ፣ በቀጥታ ይደውሉልን ወይም አድራሻውን በካርታ ላይ ያግኙ።',
      locationLabel: 'አድራሻዎች',
      hqLabel: 'ዋና ቢሮ',
      hqAddress: 'ጀርመን አደባባይ፣ ቅዱስ ገብርኤል ቤተክርስቲያን አጠገብ፣ አዲስ አበባ',
      workshopLabel: 'ወርክሾፕ',
      workshopAddress: 'አቃቂ ቃሊቲ፣ ወረዳ 02፣ አባ ሳሙኤል እስር ቤት ፊት ለፊት፣ አዲስ አበባ',
      hoursLabel: 'የሥራ ሰዓት',
      hoursValue: 'ከጠዋቱ 8:00 AM – ከሰዓቱ 6:00 PM',
      phoneLabel: 'ስልክ',
      emailLabel: 'ኢሜይል',
      searchPlaceholder: 'ሰፈር፣ ምልክት ወይም መንገድ ይፈልጉ...',
      searchAria: 'በጉግል ካርታ ላይ የማሳያ ክፍሉን አካባቢ ይፈልጉ',
      locateBtn: 'ፈልግ',
      openMapBtn: 'ካርታ ክፈት',
      notFoundStatus: 'ተመሳሳይ ቦታ አልተገኘም። ሌላ መንገድ ወይም ሰፈር ይሞክሩ።',
      quotaStatus: 'በአሁኑ ጊዜ በAPI ገደብ ምክንያት መፈለግ አልተቻለም።',
      errorStatus: 'ቦታውን አሁን ማግኘት አልተቻለም። እባክዎ እንደገና ይሞክሩ።',
      mapHoursPrefix: 'የሥራ ሰዓት:',
      mapsNotConfigured: 'ጉግል ካርታ አልተዋቀረም',
      mapsNotConfiguredBody:
        'በይነተገናኝ ካርታውን ለማሳየት የMaps JavaScript API ቁልፍዎን ያክሉ።',
    },
    footer: {
      backToTopAria: 'BOLD ፈርኒቸር — ወደ ላይ ተመለስ',
      ctaTitle: 'ቦታዎን ለማስዋብ ዝግጁ ነዎት?',
      ctaSubtitle: 'ማሳያ ክፍላችንን ይጎብኙ ወይም ዋጋ ይጠይቁ።',
      callUsBtn: 'ይደውሉልን',
      line1: 'መስመር 1',
      line2: 'መስመር 2',
      tagline: 'የቦልድ አኗኗር ጥበብ',
      studioBlurb:
        'በኢትዮጵያ ውስጥ ለዘመናዊ መኖሪያ ቤቶችና የሥራ ቦታዎች በልዩ ጥበብ የተዘጋጁ የቤትና የቢሮ ዕቃዎች።',
      shopHeading: 'ምርቶች',
      shopItems: ['ሶፋዎች', 'መቀመጫ ወንበሮች', 'ጠረጴዛዎች', 'አልጋዎች', 'የሥራ ቦታ'],
      companyHeading: 'ኩባንያ',
      about: 'ስለ እኛ',
      showroom: 'ማሳያ ክፍል',
      catalogue: 'ካታሎግ 2027',
      contact: 'ያግኙን',
      visitHeading: 'ይጎብኙን',
      hqLabel: 'ዋና ቢሮ',
      hqAddress: 'ጀርመን አደባባይ፣ ቅዱስ ገብርኤል ቤተክርስቲያን አጠገብ፣ አዲስ አበባ',
      workshopLabel: 'ወርክሾፕ',
      workshopAddress: 'አቃቂ ቃሊቲ፣ ወረዳ 02፣ አባ ሳሙኤል እስር ቤት ፊት ለፊት፣ አዲስ አበባ',
      hoursValue: 'በየቀኑ · 8:00 AM – 6:00 PM',
      getDirections: 'አቅጣጫ ያግኙ',
      rightsCountry: 'ኢትዮጵያ',
      privacy: 'ግላዊነት',
      terms: 'ውሎች',
      backToTop: 'ወደ ላይ',
      designedBy: 'በBarkot Studio የተነደፈ',
      legalNoticeClose: 'ዝጋ',
      privacyBody:
        'BOLD ፈርኒቸር ግላዊነትዎን ያከብራል። ይህ ድረ-ገጽ የግል መረጃን በራስ-ሰር አይሰበስብም ወይም ለሦስተኛ ወገን አያጋራም።',
      termsBody:
        'በዚህ ድረ-ገጽ ላይ የቀረቡት ዲዛይኖች፣ ፎቶዎች እና የካታሎግ 2027 መረጃዎች ለማሳያ የቀረቡ ናቸው። ተገኝነትና መጠን በማሳያ ክፍላችን ይረጋገጣል።',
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
  const [lang, setLangState] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'en';
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'am' || saved === 'en' ? saved : 'en';
  });

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = TRANSLATIONS[lang].pageTitle;
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: TRANSLATIONS[lang] }}>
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
