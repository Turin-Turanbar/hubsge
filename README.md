# Hubs.ge redesign — design prototype for development

This repository is the **coded design prototype** of the new Hubs.ge (Georgian multi-brand sports store). It is built 1:1 from the Hubs.ge Figma design system and is the reference for how pages should **look, respond and move**. It is not production code: there is no backend, no real cart or checkout, and product data is hard-coded sample data.

- **Live preview:** https://hubsge-landing.vercel.app (landing) · https://hubsge-landing.vercel.app/zarapkhana (Hubs.ge × Zarapkhana collab page)
- **Figma (source of truth):** https://www.figma.com/design/QRc8VxKos5vdFIu4j9YHOI/Hubs.ge — work in progress on the "🚧 Workspace" page
- **Design system reference page:** `design-system/index.html` (every token, icon and component with usage)

When the prototype and Figma disagree, Figma wins — and please tell the designer.

---

## Run it locally

Plain static HTML/CSS/JS — no build step, no dependencies to install.

```bash
npx http-server landing -p 5174 -c-1        # site → http://localhost:5174
npx http-server design-system -p 5175 -c-1  # design system reference → http://localhost:5175
```

Open `http://localhost:5174/zarapkhana/` for the collab page. External libraries load from CDNs (see *Dependencies*).

## Deployment

The Vercel project `hubsge-landing` is connected to this repository (root directory `landing`, no build step). Every push to `main` deploys to https://hubsge-landing.vercel.app; other branches and pull requests get their own preview URL. `design-system/` is not deployed.

---

## What is in here

```
landing/                  the website (deployed to Vercel as-is)
├─ index.html             landing page — one responsive page for desktop, tablet and mobile
├─ zarapkhana/            /zarapkhana — Hubs.ge × Zarapkhana jewellery collab page
│  ├─ index.html          all page CSS + JS inline
│  ├─ 3d/                 3D models: *-lite.glb (100–170 KB, shown first) and full *.glb (~1 MB)
│  ├─ img/                WebP images
│  └─ svg/                co-brand lockup, Zarapkhana logo
├─ finder/                3D shoe finder (embedded in the landing page via <iframe src="finder/index.html#embed">)
│  ├─ index.html          three.js scene + carousel, quick view, filters
│  ├─ models/             one GLB per boot and colourway
│  └─ img/                flat photos (fallback when WebGL is unavailable)
├─ kit/                   the design-system code kit every page loads (below)
├─ img/  svg/             landing images and icons
└─ vercel.json            redirect /zarapkhana → /zarapkhana/
design-system/            design-system reference page + README (token and component docs)
CLAUDE.md                 working rules used while building (design-system rules, conventions, gotchas)
```

### The code kit (`landing/kit/`)

Framework-free building blocks that mirror Figma one-to-one. Reuse the **tokens and component behaviour**; reimplement them in your stack as needed.

| File | Holds |
| --- | --- |
| `tokens.css` | Colour, spacing, radius and motion tokens + `.t-*` text-style classes — each maps to a Figma variable or text style |
| `hubs.css` | Component styles (`.hb-*`) |
| `icons.js` | All Figma icons → `<hubs-icon name size>` |
| `hubs.js` | Web components (`<hubs-button>`, `<hubs-product-card>`, `<hubs-badge>`, `<hubs-input>`, …) + `Hubs.toast`, `Hubs.quickView`, `Hubs.caps` |
| `site.css` / `site.js` | Shared site chrome: header, mega menus, mobile menu, search, footer, Carousel Progress, prototype cart |

`landing/kit/` is the most up-to-date copy. `design-system/` holds an older copy of `hubs.css` / `hubs.js` for its reference page; `design-system/README.md` lists every component and its API.

---

## Design rules to keep

- **Design system only.** Colours, type, spacing and radii come from tokens; buttons are the design-system button components. No one-off hex values or font sizes.
- **Fonts:** BPG Banner QuadroSquare (H1/H2, buttons, years) and Noto Sans Georgian (everything else).
- **Colour:** core UI is monochrome (Neutral ramp, black pill primary button). Red is only for sale prices and errors. Zarapkhana teal (`--partner-zarapkhana` #006F8D, light `--partner-zarapkhana-subtle` #E6F1F4) only on Zarapkhana entry points. Light mode only — no dark mode.
- **Product Card** is never narrower than 224 px on mobile.
- **Product Card images**: the frame ratio belongs to the card, never to the photo. Standard card: always `478 / 512`, `object-fit: cover` (not square). Landing card: `4 / 5`; store photos with a background (people or products) use `image-type="photo"` (fills the frame), transparent cut-outs use the default (padded, contained). Source photos: square, at least 1000 × 1000, subject inside the middle 80% of the width.
- **Breakpoints:** desktop ≥ 1200, tablet 768–1199, mobile < 768 (Figma frames 1920 / 1024 / 402).
- **Georgian capitals:** CSS `text-transform: uppercase` under `lang="ka"` does **not** produce Mtavruli (capital Georgian letters). `Hubs.caps()` converts the text itself for the uppercase styles; keep that approach.
- **Prices:** `8,390.00 ₾` format (`toLocaleString('en-US', { minimumFractionDigits: 2 })` + ` ₾`).

---

## Behaviour reference (what to reproduce)

### Site chrome (all pages)
- Sticky header that hides on scroll down and returns on scroll up. Desktop mega menus open on hover. ზარაფხანა is the last category, in partner teal: on desktop, hover opens its menu (logo, text, 3 products) and a click goes to `/zarapkhana/`; on mobile and tablet a tap opens its sub-menu, whose button and products go there. Mobile uses a slide-in menu, search and language sheets.
- Footer: white panel with a 1 px Neutral/200 top border; 170 px wordmark on desktop/tablet, full-width on mobile.
- Carousel Progress (`Hubs.carouselProgress`): on mobile swipe rows, a 6 px bar in a 24 px touch area — the thumb shows the visible share and can be dragged.

### Landing page
- Hero carousel: 2 slides, crossfade, autoplay 6 s (paused on hover / focus / hidden tab, off with reduced motion), dots, swipe.
- **Zarapkhana banner** (between Shop by Sport and the best sellers rail): the whole banner links to `/zarapkhana/`; fades in on scroll (opacity only, 400 ms). Height 480–640 px desktop, 480 tablet, 560 mobile, 320 on phones held sideways.
- Product rails with chevrons (desktop) and Carousel Progress (mobile); quick view from the card eye icon (name, price, photos; adds to the prototype cart).
- **Shoe finder:** fills 80% of the screen height (min 640 px desktop / 700 px mobile). Bounded carousel — ← disabled on the first shoe, → on the last, swipes and keys stop at the ends. Centre shoe: drag to rotate 360°, click for quick view. Hover cues on desktop: a dark badge "↻ ატრიალე" over the centre shoe and "შემდეგი →" / "← წინა" over side shoes (which brighten and lift). Touch: a one-time "↔ გადაატრიალე" chip. Filters by sport and level. "Add to cart" and "Buy now" both add to the page cart until a checkout page exists.

### /zarapkhana collab page
1. **Hero** — live 3D charm (turn-and-settle entrance), co-brand lockup, headline, primary button "კატალოგის ნახვა" (scrolls to the shop section).
2. **Statement** — words fade up one by one (35 ms apart); plain text, no pin.
3. **Collection** — desktop/tablet: pinned section, vertical scroll moves three product panels sideways, progress line follows; mobile: stacked cards. Each panel has a 3D stage (drag to rotate; desktop cursor badge "↻ ატრიალე", touch chip "↔ გადაატრიალე" until the first drag).
4. **Heritage** — desktop: pinned vertical scroll over three stops (1939 → 2005 → 2026); the photo stays put and each new one grows up from the bottom edge; year digits roll; a vertical indicator follows the scroll and its labels jump to a stop. Tablet + mobile: swipe cards (photo, year, title, text) with a counter and Carousel Progress.
5. **Lookbook** — two photos, each with a caption and one button, "ნახე ნაკეთობები (n)". From 1200 px the button opens a product panel inside the photo (bottom right); below 1200 px it opens a bottom sheet. Nothing is positioned on the photo, so the CMS needs only a photo, a caption and 1–3 products per look (the LOOKS array).
6. **Shop the collection** — product cards (quick view on click) + brand panel; mobile card rail with Carousel Progress.

**Motion:** text and blocks reveal with fade + 24 px rise + 10 px blur (850 ms, 70 ms stagger; tokens `--motion-reveal-*`). Desktop uses Lenis smooth scrolling; touch devices keep native scrolling (no smooth-scroll library, no scroll-snap) and only text blurs (images/3D fade and rise only).

**3D loading:** each model loads a light version first (~100–170 KB) behind a soft shimmer, then swaps to the full model in place — no product PNG placeholder (designer decision).

**Reduced motion** (`prefers-reduced-motion: reduce`): no reveals, no smooth scroll, no pinned sections (they stack), no auto-rotating 3D, no carousel autoplay, menus and search open without sliding, the shoe finder changes shoes at once; Heritage labels switch stops directly.

**Full-screen sections** use `100svh` (with `100vh` fallback) so they fit under mobile browser toolbars; sheets/modals use `dvh`.

---

## Prototype-only (needs real implementation)

- **Cart:** `Hubs.cart.add()` only shows a toast and a count badge; there is no cart page or checkout.
- **Data:** products, prices, stock and copy are hard-coded sample data (Zarapkhana prices 80 / 150 / 120 ₾ are the intended real prices; copy, product data, stock and image rights still need partner approval).
- **Links:** many category / "see all" links are `href="#"`; header categories point to current hubs.ge URLs.
- **Search, account, favourites, language switch** are visual only.
- **Images:** some section images are Figma AI renders (placeholders until real photography).
- **Policies:** delivery (24 h) and returns (14 days) copy is unconfirmed.
- **Missing:** favicon (needs a brand icon asset).

---

## Dependencies (CDN)

- [model-viewer 4.0.0](https://modelviewer.dev/) — 3D on /zarapkhana
- [three.js 0.170.0](https://threejs.org/) — shoe finder
- [Lenis 1.3.32](https://github.com/darkroomengineering/lenis) — desktop smooth scroll on /zarapkhana
- Google Fonts: Noto Sans Georgian · jsDelivr: BPG Banner QuadroSquare

3D models are glTF binary (`.glb`), compressed with gltf-transform (quantize + WebP textures; **not** meshopt, which model-viewer cannot decode without an extra decoder).

---

## Tested on

Safari engine (iPhone, iPad, Mac), Chrome (Android, Windows 1280 and 1920) and reduced-motion mode, via automated browser checks. Real-device testing is still recommended.
