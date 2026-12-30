# BOLD Furniture

**The Art of Bold Living.**

A modern architectural furniture showcase website for **BOLD Furniture** in Addis Ababa, Ethiopia—crafted to present executive office, public seating, school, and laboratory furniture collections alongside downloadable PDF catalogues and interactive showroom directions.

---

## Key Features

- **Interactive 3D Hero Showcase** — Full-viewport WebGL chair scene powered by Three.js with a 3-beat pinned scroll narrative, dynamic radial lighting, drifting sunlight accents, and a static high-resolution fallback for reduced-motion preferences.
- **Smooth Scroll Choreography** — Fluid Lenis scrolling synchronized with GSAP `ScrollTrigger` for editorial reveals, pinned sections, and instant navigation when jumping directly to a furniture category.
- **Five Rooms of Form Gallery** — Pinned horizontal walkthrough on desktop (with scroll-progress tracking) and a touch-friendly snap carousel on mobile and tablet showcasing one curated highlight from each of the five furniture categories.
- **Filterable Featured Collection (26 Products)** — Tabbed product showcase covering:
  - **Office (06)** — Executive desks, modular workstations, boardroom tables, credenzas, and lounge seating
  - **Public (05)** — Reception sofa sets and high-back acoustic lobby booths
  - **School (05)** — Modular lecture training desks, folding computer desks, fixed auditorium seating, and mobile seminar tables
  - **Lab (05)** — Height-adjustable island benches, Prime fume hoods, Class II biosafety cabinets, overhead service carriers, and clean storage cabinets
  - **Home (05)** — Whole-house living room walls, island kitchens, walk-in closets, master bedrooms, and bathroom vanities
- **Product Detail Slide-Over Drawer** — Displays enlarged imagery, model codes, series info, product descriptions, technical specifications, finish notes, and direct showroom inquiry navigation.
- **Downloadable Catalogue 2027 (v3)** — Interactive 3D-tilting hardcover mockup backed by an optimized **9.0 MB, 15-page PDF** featuring a direct Blob download handler (with loading indicator and new-tab fallback), an inline preview option, and per-category source PDF links.
- **Showroom & Dual-Location Map** — Interactive switcher for both Addis Ababa locations (**HQ / Showroom** and **Workshop**), area search, external Google Maps directions, and automatic fallback to an embedded map when no Google Maps API key is provided.
- **Light & Dark Theme Support** — Persistent theme preference stored in `localStorage`, adapting surfaces, typography, overlays, drawers, and map styling.
- **Responsive & Accessible** — Mobile-first layout scaling smoothly across phones, tablets, laptops, and widescreens, complete with full-screen mobile navigation, dual-line click-to-call controls, keyboard navigation, ARIA attributes, and `prefers-reduced-motion` support.
- **SEO & Brand Metadata** — Configured OpenGraph, Twitter Card, theme color, and multi-size favicon assets.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React 19 + TypeScript |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS v4 |
| 3D Graphics | Three.js |
| Animation & Scrolling | GSAP + ScrollTrigger, Lenis |
| Icons | Lucide React |
| Maps | `@vis.gl/react-google-maps` (with embedded iframe fallback) |

---

## Getting Started

### Prerequisites

- **Node.js** 18+ (recommended: 20 LTS or newer)
- **npm** (or Bun)

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Starts the local dev server at `http://localhost:3000`.

### Production Build

```bash
npm run build
```

Builds optimized static output into `dist/`. You can preview the production build locally with:

```bash
npm run preview
```

### Type Checking

```bash
npm run lint
```

---

## Environment Variables

All environment variables are optional. Create a `.env` file in the project root if you want to enable the interactive Google Maps JavaScript & Places API:

```env
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

If `VITE_GOOGLE_MAPS_API_KEY` is omitted, the Showroom section automatically falls back to a standard embedded Google Map with direct directions support.

---

## Project Structure

```text
├── index.html                  # HTML entry point, SEO metadata, fonts, and favicons
├── package.json                # Dependencies and npm scripts
├── vite.config.ts              # Vite build & static asset configuration
├── public/
│   ├── assets/                 # Product photography, brand marks, and PDF catalogues
│   ├── apple-touch-icon.png
│   ├── favicon.ico
│   ├── favicon-32x32.png
│   └── favicon-192x192.png
└── src/
    ├── main.tsx                # Application bootstrap
    ├── App.tsx                 # Root layout, theme state, smooth scroll & navigation
    ├── index.css               # Tailwind v4 theme tokens, typography & animations
    ├── data/
    │   └── collection.ts       # Categories, products, specs, and catalogue PDF mappings
    ├── i18n/
    │   └── LanguageContext.tsx # Site copy and phone line configuration
    └── components/
        ├── BrandMark.tsx       # BOLD geometric emblem
        ├── Loader.tsx          # Animated brand preloader
        ├── Header.tsx          # Sticky navbar, collection dropdown, call chooser & mobile drawer
        ├── Hero.tsx            # Pinned 3-beat hero narrative
        ├── HeroChair3D.tsx     # Three.js interactive sculptural chair
        ├── Statement.tsx       # Scroll-scrubbed brand philosophy statement
        ├── Categories.tsx      # Eight Rooms of Form gallery & mobile carousel
        ├── FeaturedProducts.tsx# Tabbed product showcase & detail drawer
        ├── CraftSection.tsx    # Sticky chapter story section
        ├── CatalogueSection.tsx# 3D catalogue mockup & PDF download/preview controls
        ├── ShowroomSection.tsx # Locations, hours, contact details & interactive map
        └── Footer.tsx          # Closing CTA, sitemap links, legal modals & credits
```

---

## Showroom & Contact

- **HQ / Showroom:** German Square, Near St. Gebriel Church, Addis Ababa, Ethiopia
- **Workshop:** Akaki Kality, Wereda 02, in front of Aba Samuel Prison, Addis Ababa, Ethiopia
- **Working Hours:** 8:00 AM – 6:00 PM
- **Phone:** +251 93 003 6202 · +251 94 263 6835
- **Email:** [Info@boldfurniture.et](mailto:Info@boldfurniture.et)

---

## Credits

Designed and developed by **[Barkot Studio](https://barkot-studio-creative-agency.vercel.app/)**.

© BOLD Furniture. All rights reserved.
