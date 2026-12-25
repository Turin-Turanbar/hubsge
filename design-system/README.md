# Hubs.ge Design System (code)

Built from the Hubs.ge Figma file (`QRc8VxKos5vdFIu4j9YHOI`): local variables, text styles, the Radius / Spacing / Icons foundation pages and the 🧩 COMPONENTS LVL - 1 pages. Figma stays the source of truth. Do not add a color, size, font or shadow here that Figma does not have; add it in Figma first.

Open `index.html` for the live reference (every token, icon and component, with usage).

## Files

| File | What it holds |
| --- | --- |
| `tokens.css` | Colors (Figma "Basic Grey" mode only; no dark mode), semantic text colors, fonts, spacing, radius, motion, `.t-*` text-style classes |
| `hubs.css` | Component styles. Uses tokens only, except values Figma hard-codes (marked `FIGMA-HARDCODED`) |
| `icons.js` | All 46 Figma icons + component glyphs → `HubsIcons.svg(name, size)` |
| `hubs.js` | Custom elements + `Hubs.toast`, `Hubs.quickView`, `Hubs.reveal`, `Hubs.motion` |

```html
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="hubs.css">
<script src="icons.js"></script>
<script src="hubs.js"></script>
```

## Components

| Figma page | Tag / API |
| --- | --- |
| Quick View Modal | `Hubs.quickView({ category, name, sku, price, oldPrice, images, sizes, colors, onAdd })` |
| Accordion | `<hubs-accordion headline name open>` |
| Badges | `<hubs-badge type="positive|negative|pending|bold|subtle">`, `<hubs-promo-badge type="recommends|popular">` |
| Buttons | `<hubs-button variant size icon icon-position disabled full href>`, `<hubs-icon-button variant size icon label>`, `<hubs-link variant icon icon-position>`, `<hubs-counter value min max>` |
| Breadcrumbs | `<hubs-breadcrumbs><a href>…</a></hubs-breadcrumbs>` |
| Checkbox and Radio | `<hubs-checkbox checked disabled>`, `<hubs-radio name value checked>` |
| Choicebox | `<hubs-choicebox type="multi|single" name headline price selected>slot</hubs-choicebox>` |
| Chip | `<hubs-chip-group select="multi"><hubs-chip active disabled image label></hubs-chip-group>` |
| Input | `<hubs-input label type="text|password|date|tel|email" value error disabled>`, `<hubs-select label>`, `<hubs-search>`, `<hubs-promocode>`, `<hubs-otp length state>` |
| Product Card | `<hubs-product-card name price old-price image href device="desktop|mobile">` (min width 224px) |
| Tabs | `<hubs-tabs value><hubs-tab value panel>`, `<hubs-side-tab icon current destructive href>` |
| Toast | `Hubs.toast({ type: 'success|error|warning', title, description, duration })`, `<hubs-toast>` (static) |
| Selection Chip | `<hubs-selection-chip name label description edit checked no-radio>` |
| Segment Control | `<hubs-segment options="a|b" value>` |
| Switch | `<hubs-switch checked disabled label>` |

## Sections (LVL 2)

| Figma component | Tag |
| --- | --- |
| Shop by Sport + Sport Row | `<hubs-sport-list [active]><a href count image>Label</a>…</hubs-sport-list>` — hover swaps the sticky preview; preview height is capped to the window so the whole image is always visible |
| Sport Banner (was Video placeholder) | `<hubs-sport-banner title image href [button] [eyebrow]>` — media zooms to 106% on hover; eyebrow is optional and not used on the landing (Figma has none); landing banners use `button="ნახვა"`; switches to the 4:5 mobile layout at 440px wide or less (container query), so tablet banners (472) keep the desktop layout |
| Site Map / Mobile | `<hubs-accordion name="sitemap" headline>` + `<nav class="hb-sitemap"><a>…</a></nav>` |

Images in `img/sections/` are Figma AI renders (placeholders until real photography).

Events bubble as `CustomEvent`s: `change`, `input`, `toggle`, `apply`, `complete`, `edit`, `wish`, `cart`.

## Motion

Tokens live in the Figma collection `--Motion` (approved 12 Dec 2026): durations `instant 100 / fast 160 / base 240 / slow 400 / slower 600 ms`, easings `standard / enter / exit / spring`. Exits use about 75% of the enter duration. `prefers-reduced-motion` sets every duration to 0. Scroll animation: `data-reveal` (`""`, `"fade"`, `"scale"`) and `data-reveal-stagger="80"` on a parent.

## Not tokenised in Figma (decide in Figma before tokenising)

- Landing: marquee `#C7092F`, value-prop icons `#FF0037`, 40px shop-by-sport headings. Not in the kit.
- `Neutral/0 (40%)` is 30% alpha.
- No effect styles: shadows for toast, menu, input focus ring, switch knob and promo badge are copied as drawn.
- Promo badge gradients and toast icon gradients are copied as drawn; the product card discount text is `#FFFFFF`.
- The input error text has no text style (uses Micro/Regular); the quick view price has none (uses H2); `#000000` labels and `#070808` password dots use Text/primary.
- No scrim token: the modal backdrop is Neutral/900 at 40%.
- The quick view has no close button in Figma; the kit adds a Tertiary Icon Button.
- Password input hover uses Neutral/400 where other inputs use 300; the kit uses 300.
- The Black Friday product card theme uses Game Brand/Lime, which is left out with the Game tokens.
- Sport Banner scrim uses the approved variables `Overlay/Scrim 60%` and `Overlay/Scrim 0%` (added 13 Dec 2026, same value in both modes). Every section image has a white Monotone noise effect (18%, size 1, density 50%); in code it is an SVG noise overlay at 18%.
- The mobile Sport Row and Sport Banner use H1 Mobile / H2 Mobile / Micro Semibold; in code these are applied by media/container query on the same element.
- Typos in Figma names: "Detsructive Button", "Tetriary Icon Button", "Ligth Tab", Counter "Property 1".
