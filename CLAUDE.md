# Hubs.ge — instructions for Claude

Hubs.ge is a Georgian multi-brand sports e-commerce store (official Nike / Adidas / Puma / Macron dealer, official partner of the Georgian national teams, Fan Shop kit personalisation). This folder holds the **redesign**: a static, coded version of the new site built from the Figma design system, used for testing and for product-owner review. It is not the production store (that is https://hubs.ge).

Strategy: "Don't out-design Nike — out-trust Topsport". Premium, never discount-looking, with local trust signals (Georgian first, GEL only, cash on delivery). Mobile first: over 60% of traffic is mobile.

## Design system rules (mandatory)

- **Never create new fonts, colors, text styles, effect styles or variables without the designer's explicit permission.** Ask first, every time.
- Use only the Hubs.ge Figma design system: existing components (instances), color variables and text styles.
- If something you need does not exist in the system (a size, weight, color, component), stop and ask instead of improvising. Do not apply one-off font sizes, weights or hex colors.
- Buttons: only the button components that exist in the design system.
- Think in components: reusable UI (e.g. the shoe finder) is built as a Figma component with variants and properties, not as loose frames.
- Do not edit shared library components (Navigation Menu, Header Mobile, Search Menu, Footer …) without permission.
- Light mode only. The site has no dark mode; do not build one. The Figma "Dark" variable mode stays in Figma.
- Core UI is monochrome (Neutral ramp, black pill primary button). Red (System/Error/Bold) is only for sale prices and errors. Lime on black is reserved for campaigns (Black Friday, the juggling game).
- Fonts: BPG Banner QuadroSquare (H1/H2, buttons) and Noto Sans Georgian (everything else).

## Product card

- On mobile, a Product Card is never narrower than 224px.

## Workflow

**Figma first → local testing → GitHub → Vercel (auto).**

1. Design or change it in Figma (work in progress lives on the "🚧 Workspace" page).
2. Build it in `landing/` and test at http://localhost:5174 (`.claude/launch.json` → "landing").
3. Deploy = push to GitHub. The Vercel project is connected to the repo (root directory `landing`, production branch `main`): every push to `main` deploys to production, every other branch or pull request gets a preview URL. Commit and push only when the user asks; push from the user's terminal (Git Credential Manager). Do not deploy from the local folder with `vercel deploy` any more, except as a stop-gap the user asks for.
4. Verify that the live files match local:
   `curl -s -H "Cache-Control: no-cache" "https://hubsge-landing.vercel.app/<file>?v=$RANDOM" | cmp - <file>`
   Also check that `/.env.local` returns 404.

- Live review site: https://hubsge-landing.vercel.app (Vercel project `hubsge-landing`, team turin-turanbars-projects).
- GitHub (private, for the developer handoff): https://github.com/Turin-Turanbar/hubsge — branch `main`. Contains `landing/`, `design-system/`, `README.md` (developer guide), `CLAUDE.md`. `docs/`, `sources/`, `archive/`, `.claude/`, `.env*` and `.vercel/` are git-ignored. Pushing to `main` is what deploys the live site; keep README.md in sync with behaviour changes.
- **Never commit, serve or share `landing/.env.local`** (it holds a Vercel token). It is in `.gitignore` and is never uploaded.
- No Claude artifact copy of the site: the workflow is local → GitHub → Vercel only.

## Folder structure

```
Hubsge/
├─ CLAUDE.md               this file
├─ .claude/launch.json     local servers: landing :5174, design-system :5175
├─ landing/                THE WEBSITE (deployed to Vercel as-is, static HTML/CSS/JS, no build step)
│  ├─ index.html           landing page (desktop + tablet + mobile in one responsive page)
│  ├─ zarapkhana/          /zarapkhana: Hubs.ge × Zarapkhana jewellery collab page
│  │  ├─ index.html        page (all CSS + JS inline)
│  │  ├─ 3d/               compressed GLB models (~1 MB each, model-viewer)
│  │  ├─ img/              WebP images
│  │  └─ svg/              co-brand lockup, Zarapkhana logo
│  ├─ finder/              3D shoe finder, embedded in the landing page through an iframe (finder/index.html#embed)
│  ├─ kit/                 the design-system code kit the pages use (see below)
│  ├─ img/  svg/           landing images and icons
│  └─ vercel.json          redirect /zarapkhana → /zarapkhana/
├─ design-system/          code design-system reference page (:5175) + README.md (token / component docs)
├─ docs/                   project PDFs: Project Reference (master context), IA Design Brief, Brandbook, Logo Versions
├─ sources/zarapkhana/     master files the site assets were made from
│  ├─ 3d/                  original uncompressed GLBs, product cut-outs, renders, render/preview tools
│  ├─ photos/heritage/     Heritage masters (1939-hands, 2005-artefact, today-*)
│  ├─ photos/lookbook/     Lookbook masters (designer-edited matchday/everyday + originals)
│  └─ tools/               canvas compositing helpers (paths inside may need updating)
└─ archive/                retired items: empty Vite prototype scaffold (with image scripts), Keepy-Uppy juggling game zip
```

## The code kit (`landing/kit/`)

Framework-free. Every page loads:

| File | Holds |
| --- | --- |
| `tokens.css` | Color, spacing, radius, motion tokens and `.t-*` text-style classes, all mirroring Figma variables and text styles |
| `hubs.css` | Component styles (`.hb-*`) |
| `icons.js` | Figma icons → `<hubs-icon name>` |
| `hubs.js` | Web components `<hubs-button>`, `<hubs-product-card>`, `<hubs-badge>` …, plus `Hubs.toast`, `Hubs.quickView`, `Hubs.caps` |
| `site.css` / `site.js` | Shared site chrome: header, mega menus, mobile menu, search, footer, Zarapkhana menu card, prototype cart (`Hubs.cart.add` + header badge) |

- `landing/kit/` is the source of truth for the live site. `design-system/` holds its own copy for the reference page: `tokens.css` and `icons.js` are identical, but `hubs.css` / `hubs.js` in `design-system/` are behind (they lack the landing product-card variant and newer fixes). When you change the kit, edit `landing/kit/` and copy the file to `design-system/`.
- Uppercase Georgian: CSS `text-transform: uppercase` under `lang="ka"` turns Mtavruli back into normal letters, so `hubs.js` `caps()` converts the text itself (`.t-zk-hero`, `.t-zk-title`, statement styles, `[data-caps]`) and the kit sets `[data-caps]{text-transform:none}`.
- Prices are formatted `8,390.00 ₾` (`toLocaleString('en-US')`).

## Responsive and motion conventions

- Breakpoints: desktop ≥ 1200, tablet 768–1199, mobile < 768. Figma frames: Desktop 1920, Tablet 1024, Mobile 402.
- Full-screen sections use `100svh` (with `100vh` before it as a fallback) so they fit under mobile browser toolbars; sheets and modals use `dvh`.
- Motion tokens: `--motion-reveal-*` (850 ms, 24 px rise, 10 px blur, 70 ms stagger) for the Zarapkhana reveals; `--motion-content-*` / `--motion-section-*` for the store pages. All are 0 under `prefers-reduced-motion`.
- Reduced motion: no reveals, no smooth scroll, no pinned sections (they stack), no auto-rotating 3D, no carousel autoplay. Test this whenever motion changes.
- Touch screens: scrolling stays fully native (no Lenis, no scroll-snap). Lenis smooth scroll is desktop-only. On touch, only text keeps the reveal blur (images and 3D fade and rise only).
- Buttons and inputs do not inherit fonts: give them a `t-*` class or `font: inherit` (Safari otherwise falls back to Times).

## Gotchas

- **Class collisions.** Short global class names live in `kit/site.css` (`.bar .nm .sh .pop .mob .desk`) and `kit/hubs.css` (`.ph`). The reveal JS adds `.rv .in .done` to elements. Grep the kit before adding a class, and never use these names as layout classes.
- Ad blockers hide elements with ad-like class names (`.ubar` was hidden once). Use neutral names.
- In JS, `String.replace` turns `$$` into `$` in the replacement string. Use `split/join` when patching code that contains `$$`.
- Reveal engine (/zarapkhana): add `.rv` with `transition: none` (already-painted elements otherwise never look hidden), and first-screen elements use an observer without the −8% bottom margin (their 24px-lower start can sit below the reveal line).
- `.nm` in `kit/site.css` hides mobile-only chrome (header buttons, menu, language and search panels outside `<header>`) and must stay global; the quick view's `.nm` name is kept visible by `.hb-qv .nm`.
- 3D models load light-first: `3d/*-lite.glb` (~100–170 KB) then the full GLB swaps in. Rebuild the lite files whenever a model changes.
- model-viewer needs a decoder for meshopt GLBs. Compress with gltf-transform quantize + WebP textures instead.
- Mobile iOS: inputs under 16px make Safari zoom in on focus. The search field stays 14px (Body/Medium) by designer decision (2026-12-19); do not change it to 16px.

## Figma file

- File: https://www.figma.com/design/QRc8VxKos5vdFIu4j9YHOI/Hubs.ge
- Work in progress lives on the "🚧 Workspace" page (8102:10513). Other pages: New Designs (TODO) 9721:9849, Implemented 7856:9595, Navigation 7856:9598, Buttons 3814:1637, Product Card 9353:39682, Input 3807:16607, Icons 3817:2549.
- Zarapkhana designs: section "Zarapkhana" on Workspace (Design v1 desktop / tablet / mobile), variable Partner/Zarapkhana `#006F8D`.

## Open items

- No favicon on the pages (needs a brand icon asset).
- Policy copy (24 h delivery, 14-day returns) unconfirmed; many category / "see all" links are `href="#"`.
- Zarapkhana: copy, product data, stock and image rights still need partner approval.
