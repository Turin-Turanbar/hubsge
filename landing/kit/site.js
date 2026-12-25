/* Hubs.ge site chrome — header (utility bar, categories, mega menu, search), mobile menu, footer.
   Shared by every page. A page includes kit/site.css + kit/site.js and puts <div id="site-header"></div> / <div id="site-footer"></div> where they go.
   Include it as a plain (not deferred) script right after the header placeholder; hubs.js stays deferred in <head>. Asset paths resolve from this file's location, so pages in sub-folders (e.g. /zarapkhana/) work too.
   Also: Hubs.cart.add({ name, price }) — prototype cart: success toast + count badge on the bag icon (no checkout). */
(function () {
const B = (document.currentScript && document.currentScript.src || '').replace(/kit\/site\.js.*$/, '');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Carousel Progress (Figma component) — Hubs.carouselProgress(scroller, insertAfter, { dark }) puts a draggable 6px bar (24px touch area)
// under a swipe row: the thumb is the visible share of the row and follows the scroll; drag the thumb or tap the track to scroll. Mobile only (CSS).
window.Hubs = window.Hubs || {};
window.Hubs.carouselProgress = (sc, after, opt = {}) => { const p = document.createElement('div'); p.className = 'cprog' + (opt.dark ? ' on-dark' : ''); p.setAttribute('aria-hidden', 'true'); p.innerHTML = '<i></i>'; (after || sc).after(p);
  const upd = () => { const tw = p.clientWidth, cw = sc.clientWidth, sw = sc.scrollWidth; if (!tw || sw <= cw) { p.style.visibility = 'hidden'; return; } p.style.visibility = '';
    const w = Math.max(24, tw * cw / sw); p.style.setProperty('--w', w + 'px'); p.style.setProperty('--x', (tw - w) * (sc.scrollLeft / (sw - cw)) + 'px'); };
  sc.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); requestAnimationFrame(upd); setTimeout(upd, 400);
  let grab = 0; const to = (e) => { const r = p.getBoundingClientRect(), w = parseFloat(p.style.getPropertyValue('--w')) || 0, room = r.width - w; if (room <= 0) return; sc.scrollLeft = Math.min(1, Math.max(0, (e.clientX - r.left - grab) / room)) * (sc.scrollWidth - sc.clientWidth); };
  p.addEventListener('pointerdown', (e) => { const r = p.getBoundingClientRect(), w = parseFloat(p.style.getPropertyValue('--w')) || 0, x = parseFloat(p.style.getPropertyValue('--x')) || 0, at = e.clientX - r.left; grab = at >= x && at <= x + w ? at - x : w / 2; p.setPointerCapture(e.pointerId); p.classList.add('drag'); sc.style.scrollSnapType = 'none'; sc.style.scrollBehavior = 'auto'; to(e); });
  p.addEventListener('pointermove', (e) => { if (p.classList.contains('drag')) to(e); });
  const end = () => { if (!p.classList.contains('drag')) return; p.classList.remove('drag'); sc.style.scrollSnapType = ''; sc.style.scrollBehavior = ''; };
  p.addEventListener('pointerup', end); p.addEventListener('pointercancel', end); return p; };

const HEADER = `<!-- 01 Marquee -->
<div class="marquee"><hubs-badge type="bold-white">-30%-მდე</hubs-badge><span class="t-caption-semibold"><span class="desk">სეზონის ფასდაკლება ყველა კატეგორიაზე</span><span class="mob">სეზონის ფასდაკლება</span></span></div>

<!-- 02 Navigation — Figma "Navigation / Two-level" -->
<header id="hdr">
  <div class="hlinks nd t-micro-medium">
    <nav aria-label="ბრენდები"><a href="https://hubs.ge/products?brand=macron">Macron</a><a href="https://hubs.ge/products?brand=nike">Nike</a><a href="https://hubs.ge/products?brand=adidas">Adidas</a><a href="https://hubs.ge/products/fan-shop/national?types=georgia-national-football-team" title="საქართველოს ფეხბურთის ეროვნული ნაკრები">GFF</a></nav>
    <div class="ul">
      <a href="#"><hubs-icon name="question-mark" size="16"></hubs-icon>დახმარება</a>
      <a href="#"><hubs-icon name="map-pin" size="16"></hubs-icon>მაღაზიები</a>
      <span class="vd"></span><a href="#" class="lang t-micro-bold" aria-label="ენა: ქართული">GE<hubs-icon name="chevron-down" size="16"></hubs-icon></a>
    </div>
  </div>
  <div class="bar">
    <hubs-icon-button class="nm" id="mOpen" variant="tertiary" size="md" icon="menu" label="მენიუ"></hubs-icon-button>
    <a class="logo" href="${B}" aria-label="Hubs.ge"><img src="${B}svg/logo.svg" width="57" height="32" alt="Hubs.ge"></a>
    <nav class="cats nd" aria-label="კატეგორიები" id="cats"></nav>
    <hubs-search class="srch nd" id="dSearch" placeholder="მოძებნე პროდუქტი"></hubs-search>
    <div class="icons">
      <hubs-icon-button class="srch-i nd" id="dSearchI" variant="tertiary" size="md" icon="search" label="ძიება"></hubs-icon-button>
      <hubs-icon-button class="nm" id="mSearchOpen" variant="tertiary" size="md" icon="search" label="ძიება"></hubs-icon-button>
      <hubs-icon-button class="nd" variant="tertiary" size="md" icon="heart" label="რჩეულები"></hubs-icon-button>
      <span class="cartb" id="cartB"><hubs-icon-button variant="tertiary" size="md" icon="shopping-bag" label="კალათა"></hubs-icon-button><span class="hb-badge bold cnt" aria-live="polite" hidden></span></span>
      <hubs-icon-button variant="tertiary" size="md" icon="user" label="ანგარიში"></hubs-icon-button>
    </div>
  <div class="sbar nd" id="sbar" role="search"><div class="row"><a class="logo" href="${B}" aria-label="Hubs.ge" tabindex="-1"><img src="${B}svg/logo.svg" width="57" height="32" alt=""></a><div class="fld"><hubs-search id="dSearchFull" placeholder="მოძებნე პროდუქტი"></hubs-search><hubs-icon-button id="dSearchX" variant="tertiary" size="md" icon="close" label="ძიების დახურვა"></hubs-icon-button></div></div></div>
  </div>
  <div class="drop mega nd" id="mega" aria-hidden="true"></div>
  <div class="drop sdrop nd" id="sdrop" aria-hidden="true"></div>
  <div class="scrim nd" id="scrim"></div>
</header>

<!-- Mobile menu -->
<div class="mnav nm" id="mnav" role="dialog" aria-modal="true" aria-label="მენიუ">
  <div class="mh">
    <hubs-icon-button id="mClose" variant="tertiary" size="md" icon="close" label="მენიუს დახურვა"></hubs-icon-button>
    <a class="logo" href="${B}" aria-label="Hubs.ge"><img src="${B}svg/logo.svg" width="57" height="32" alt="Hubs.ge"></a>
  </div>
  <div class="mbody" id="mCats"></div>
  <div class="svc t-body-medium">
    <a href="#"><hubs-icon name="user" size="20"></hubs-icon>პროფილი</a>
    <a href="#"><hubs-icon name="heart" size="20"></hubs-icon>ფავორიტები</a>
    <a href="#"><hubs-icon name="shopping-bag" size="20"></hubs-icon>კალათა</a>
    <a href="#"><hubs-icon name="map-pin" size="20"></hubs-icon>მაღაზიები</a>
    <a href="#"><hubs-icon name="question-mark" size="20"></hubs-icon>დახმარება</a>
    <button type="button" id="langOpen"><hubs-icon name="flag-ge" size="20"></hubs-icon><span id="langLbl">ქართული</span></button>
  </div>
  <div class="mpage" id="mpage" aria-hidden="true"></div>
</div>
<div class="lsheet nm" id="lsheet" aria-hidden="true">
  <div class="sc" data-close></div>
  <div class="sh2" role="dialog" aria-label="ენა">
    <div class="hd"></div>
    <div class="tr"><span class="t-body-lg-semibold">ენა / Language</span><hubs-icon-button data-close variant="tertiary" size="md" icon="close" label="დახურვა"></hubs-icon-button></div>
    <label class="t-body-medium"><hubs-icon name="flag-ge" size="20"></hubs-icon><span>ქართული</span><input type="radio" name="lang" value="ქართული" checked></label>
    <label class="t-body-medium"><hubs-icon name="flag-en" size="20"></hubs-icon><span>English</span><input type="radio" name="lang" value="English"></label>
  </div>
</div>
<div class="msearch nm" id="msearch" role="dialog" aria-modal="true" aria-label="ძიება">
  <div class="msh"><hubs-search id="mSearch" placeholder="მოძებნე პროდუქტი"></hubs-search><hubs-icon-button id="mSearchX" variant="tertiary" size="md" icon="close" label="ძიების დახურვა"></hubs-icon-button></div>
  <div class="msb" id="msb"></div>
</div>`;
const FOOTER = `<!-- 14 Footer -->
<footer class="ftr">
  <div class="fsheet">
    <div class="ftop">
      <div class="fgrid">
        <div class="fc ffol"><h3 class="t-caption-medium">გამოგვყევი</h3><div class="soc"><a href="#" aria-label="Facebook"><img src="${B}svg/fb.svg" alt=""></a><a href="#" aria-label="TikTok"><img src="${B}svg/tiktok.svg" alt=""></a><a href="#" aria-label="Instagram"><img src="${B}svg/ig.svg" alt=""></a></div></div>
        <div class="fc"><h3 class="t-caption-medium">მაღაზია</h3><nav class="t-body-medium"><a href="https://hubs.ge/products/football">ფეხბურთი</a><a href="https://hubs.ge/fan-shop">ფან-შოპი</a><a href="https://hubs.ge/products/padel-tennis">პადელი / ტენისი</a><a href="https://hubs.ge/products/running-training">სირბილი / ვარჯიში</a><a href="https://hubs.ge/products/lifestyle">ყოველდღიური</a><a href="https://hubs.ge/products/outlet">აუთლეტი</a></nav></div>
        <div class="fc"><h3 class="t-caption-medium">ბრენდები</h3><nav class="t-body-medium"><a href="https://hubs.ge/products?brand=nike">Nike</a><a href="https://hubs.ge/products?brand=adidas">Adidas</a><a href="https://hubs.ge/products?brand=puma">Puma</a><a href="https://hubs.ge/products?brand=macron">Macron</a></nav></div>
        <div class="fc"><h3 class="t-caption-medium">კომპანია</h3><nav class="t-body-medium"><a href="#">ჩვენ შესახებ</a><a href="#">მაღაზიები</a><a href="#">FAQ</a></nav></div>
        <div class="fc fcon"><h3 class="t-caption-medium">კონტაქტი</h3><nav class="t-body-medium"><a href="tel:+995322560566">+995 32 256 05 66</a><a href="mailto:contact@hubs.ge">contact@hubs.ge</a><span>ყოველდღე <span class="hrs">11:00 - 20:00</span></span></nav></div>
      </div>
    </div>
    <div class="fbtm"><div class="flogo"><img src="${B}svg/logo-lg.svg" width="439" height="248" alt="Hubs.ge"></div><div class="fbot"><p class="t-caption-regular">© HUBS.GE 2026 · ყველა უფლება დაცულია</p><nav class="t-caption-regular"><a href="#">წესები და პირობები</a><a href="#">მიწოდება / დაბრუნება</a><a href="#">კონფიდენციალურობა</a><a href="#">ქუქი-ფაილები</a></nav></div></div>
  </div>
</footer>`;
/* 1. Header now — this script sits right after <div id="site-header">, so the header is in place before first paint (no layout jump). */
const hs = $('#site-header');
if (hs) hs.outerHTML = HEADER;
/* 2. Everything else once the page is parsed: by then the deferred hubs.js has run (custom elements, window.Hubs). */
const init = () => {
const fs = $('#site-footer');
if (fs) fs.outerHTML = FOOTER;
if (!$('#hdr')) return;

/* Zarapkhana menu item (Figma Mega Menu Panel · Category=ზარაფხანა, Sub-menu · Zarapkhana): last category, partner teal. Item, button and products all lead to the collab page */
const ZKH = B + 'zarapkhana/';
const zkLogo = `<img class="zm-logo" src="${B}zarapkhana/svg/zarapkhana-logo.svg" alt="ზარაფხანა 1939" width="176" height="48">`;
const zkDesc = '<p class="zm-desc t-body-regular">ზარაფხანა 1939 წლიდან ქმნის ქართულ სამკაულს. ეს კოლექცია ხელით არის დამზადებული მათ სახელოსნოში, თბილისში — Hubs.ge-სთვის.</p>';
const zkAll = (size) => `<hubs-button class="zm-all" variant="secondary" size="${size}" icon="arrow-right" icon-position="suffix" href="${ZKH}">ყველას ნახვა</hubs-button>`;
const zkProds = [['მე ვარ საქართველო', '80.00 ₾', 'me-var-sakartvelo'], ['ძალა ერთობაშია', '150.00 ₾', 'dzala-ertobashia'], ['ბორჯღალი', '120.00 ₾', 'borjgali']]
  .map(([n, p, i]) => `<a href="${ZKH}" class="mp"><span class="im"><img src="${B}zarapkhana/img/collection-${i}.webp" alt="" loading="lazy"></span><span class="mpn t-body-medium">${n}</span><span class="t-body-semibold">${p}</span></a>`).join('');

// 02 Navigation — taxonomy and URLs from hubs.ge (Dec 2026); layout from Figma "Mega Menu Panel" (10795:6275)
const N = B + 'img/nav/', P = (n, p, i) => [n, p, i ? N + i + '.webp' : ''];
const H = 'https://hubs.ge', U = (p) => H + p;
const L = (base, items) => items.map(([t, s]) => [t, U(`${base}/${s}`)]);           // path-style children
const Q = (base, items) => items.map(([t, s]) => [t, U(`${base}?types=${s}`)]);     // ?types= children
const MFL = (base, k) => L(base, [['ფეხსაცმელი', `${k}-shoes`], ['ტანსაცმელი', `${k}-clothes`], ['აქსესუარები', `${k}-accessories`]]);
const NAV = [
  { t: 'ფეხბურთი', href: U('/products/football'), subs: [
    ['ბუცი', [P('PHANTOM 6 PRO', '545.00 ₾', 'boot1'), P('PREDATOR ELITE FG', '619.00 ₾', 'boot2'), P('MERCURIAL VAPOR 16 IC', '289.00 ₾', 'boot3'), P('MERCURIAL SUPERFLY 10', '689.00 ₾', 'boot4'), P('COPA PURE 3 ELITE', '579.00 ₾', 'boot5'), P('FUTURE 8 MATCH', '319.00 ₾', 'boot6')],
      L('/products/football/football-boots', [['Elite', 'football-boots-elite'], ['Pro', 'football-boots-pro'], ['Academy / League', 'football-boots-academy-league'], ['Club', 'football-boots-club'], ['ბავშვი / მოზარდი', 'football-boots-kids-youth']]), U('/products/football/football-boots')],
    ['შიპოვკა', [P('MERCURIAL VAPOR 16 TF', '279.00 ₾', 'boot3'), P('TIEMPO LEGEND 10 TF', '269.00 ₾', 'boot7')],
      L('/products/football/football-turfs', [['Pro', 'football-turfs-pro'], ['League', 'football-turfs-league'], ['Club', 'football-turfs-club'], ['ბავშვი / მოზარდი', 'football-turfs-kids-youth']]), U('/products/football/football-turfs')],
    ['ეკიპირება', [P('სათამაშო მაისური', '189.00 ₾', 'shirt-red'), P('სათამაშო მაისური', '189.00 ₾', 'shirt-black'), P('სათამაშო მაისური', '179.00 ₾', 'shirt-stripe'), P('სავარჯიშო მაისური', '149.00 ₾', 'shirt-navy'), P('სავარჯიშო მაისური', '149.00 ₾', 'shirt-hoops'), P('მაისური', '99.00 ₾', 'tee-offwhite')],
      L('/products/football/football-equipment', [['მაისური', 'football-equipment-t-shirts'], ['თერმო მაისური', 'football-equipment-technical-underwear'], ['შორტი', 'football-equipment-shorts']]), U('/products/football/football-equipment')],
    ['აქსესუარები', [], L('/products/football/football-accessories', [['მეკარის ხელთათმანი', 'football-accessories-goalkeeper-gloves'], ['დამცავები', 'football-accessories-guards'], ['წინდები & გეტრები', 'football-accessories-socks'], ['ჩანთა', 'football-accessories-bags']]), U('/products/football/football-accessories')],
    ['ბურთი', [], [], U('/products/football/football-balls')]] },
  { t: 'ფან-შოპი', href: U('/fan-shop'), cards: [['ნაკრებები', B + 'img/teams.webp', U('/products/fan-shop/national')], ['გუნდები', B + 'img/clubs.jpg', U('/products/fan-shop/clubs')]], subs: [
    ['ნაკრებები', [P('საქართველო — საშინაო', '249.00 ₾', 'shirt-stripe'), P('საქართველო — გასვლის', '249.00 ₾', 'shirt-red'), P('საქართველო — მესამე', '249.00 ₾', 'shirt-black'), P('საქართველო — რაგბი', '229.00 ₾', 'shirt-hoops')],
      Q('/products/fan-shop/national', [['საქართველო — ფეხბურთი', 'georgia-national-football-team'], ['საქართველო — რაგბი', 'georgia-national-rugby-team'], ['Argentina', 'argentina'], ['Spain', 'worldcup-spain'], ['Germany', 'worldcup-germany'], ['Brazil', 'worldcup-brazil']]), U('/products/fan-shop/national')],
    ['გუნდები', [P('გუნდის მაისური', '219.00 ₾', 'shirt-navy'), P('გუნდის მაისური', '219.00 ₾', 'tee-offwhite')],
      Q('/products/fan-shop/clubs', [['Real Madrid', 'real-madrid'], ['FC Barcelona', 'fc-barcelona'], ['Paris Saint-Germain', 'paris-saint-germain'], ['Manchester United', 'manchester-united'], ['Liverpool', 'fc-liverpool'], ['FC Torpedo Kutaisi', 'torpedo-kutaisi']]), U('/products/fan-shop/clubs')]] },
  { t: 'პადელი / ტენისი', href: U('/products/padel-tennis'), subs: [
    ['კაცი', [P('პადელის ფეხსაცმელი', '329.00 ₾', 'padel'), P('პადელის პოლო', '119.00 ₾', 'polo-blue')], Q('/products/padel-tennis/padel-tennis-men', [['მაისური', 'padel-tennis-men-shirts'], ['შორტი', 'padel-tennis-men-shorts']]), U('/products/padel-tennis/padel-tennis-men')],
    ['ქალი', [], Q('/products/padel-tennis/padel-tennis-women', [['მაისური & ტოპი', 'padel-tennis-women-shirts-tops'], ['შორტი & კაბა', 'padel-tennis-women-shorts-skirts']]), U('/products/padel-tennis/padel-tennis-women')],
    ['აქსესუარები', [], Q('/products/padel-tennis/padel-tennis-accessories', [['ჩანთა', 'padel-tennis-accessories-bag'], ['სხვა', 'padel-tennis-accessories-others']]), U('/products/padel-tennis/padel-tennis-accessories')]] },
  { t: 'სირბილი / ვარჯიში', href: U('/products/running-training'), subs: [
    ['კაცი', [P('ADIZERO EVO SL', '479.00 ₾', 'adizero'), P('სარბენი მაისური', '89.00 ₾', 'singlet')], MFL('/products/running-training/running-training-men', 'running-training-men'), U('/products/running-training/running-training-men')],
    ['ქალი', [], MFL('/products/running-training/running-training-women', 'running-training-women'), U('/products/running-training/running-training-women')],
    ['აქსესუარები', [], [], U('/products/running-training/running-training-accessories')]] },
  { t: 'აუთლეტი', href: U('/products/outlet'), subs: [
    ['კაცი', [P('AIR MAX', '299.00 ₾', 'airmax'), P('SAMBA', '249.00 ₾', 'samba'), P('COPA PURE 3 ELITE', '399.00 ₾', 'boot5')], MFL('/products/outlet/outlet-men', 'outlet-men'), U('/products/outlet/outlet-men')],
    ['ქალი', [], MFL('/products/outlet/outlet-women', 'outlet-women'), U('/products/outlet/outlet-women')],
    ['აქსესუარები', [], [], U('/products/outlet/outlet-accessories')]] },
  { t: 'ყოველდღიური', href: U('/products/lifestyle'), subs: [
    ['კაცი', [P('AIR MAX', '389.00 ₾', 'airmax'), P('SAMBA', '329.00 ₾', 'samba'), P('მაისური', '99.00 ₾', 'tee-offwhite')], MFL('/products/lifestyle/lifestyle-men', 'lifestyle-men'), U('/products/lifestyle/lifestyle-men')],
    ['ქალი', [], MFL('/products/lifestyle/lifestyle-women', 'lifestyle-women'), U('/products/lifestyle/lifestyle-women')],
    ['აქსესუარები', [], [], U('/products/lifestyle/lifestyle-accessories')]] }];
const ALL = NAV.flatMap((c) => c.subs.flatMap((s) => s[1])).filter((p, i, a) => a.findIndex((q) => q[0] === p[0]) === i);
const hdr = $('#hdr'), mega = $('#mega'), sdrop = $('#sdrop'), cats = $('#cats');

// header: hide on scroll down, show on scroll up
{ let lastY = scrollY, tick = false;
  addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => {
    const y = scrollY, d = y - lastY, busy = hdr.classList.contains('dim') || hdr.classList.contains('searching') || document.body.classList.contains('lock');
    if (busy || y < hdr.offsetHeight) hdr.classList.remove('hide');
    else if (d > 6) hdr.classList.add('hide');
    else if (d < -6) hdr.classList.remove('hide');
    if (Math.abs(d) > 6 || y < hdr.offsetHeight) lastY = y; tick = false; }); }, { passive: true });
  hdr.addEventListener('focusin', () => hdr.classList.remove('hide')); }
const mprod = ([n, , img]) => img ? `<a href="#" class="mp"><span class="im"><img src="${img}" alt="" loading="lazy"></span><span class="mpn t-caption-medium">${esc(n)}</span></a>` : '';
const pcard = ([n, p, img], i) => img
  ? `<a href="#" class="pc" style="--i:${i}"><span class="im"><img src="${img}" alt="" loading="lazy"></span><span class="t-caption-medium">${esc(n)}</span><span class="pr t-caption-regular">${p}</span></a>`
  : `<div class="pc ph" style="--i:${i}" aria-hidden="true"><span class="im"></span><span class="t-caption-medium">${n}</span><span class="pr t-caption-regular">${p}</span></div>`;

/* ---- Desktop: categories + mega menu (hover opens, click goes to the category page) ---- */
NAV.push({ t: 'ზარაფხანა', href: ZKH, subs: [], zk: true });
cats.innerHTML = NAV.map((c, i) => `<a href="${c.href}" class="cat t-button-sm${c.zk ? ' zk-tx' : ''}" data-i="${i}">${c.t}</a>`).join('');
const catEls = $$('.cat', cats);
let megaT, curCat = -1;
const catProds = (c) => c.subs.flatMap((s) => s[1]).filter((p, i, a) => a.findIndex((q) => q[0] === p[0] && q[2] === p[2]) === i);
const openMega = (ci) => {
  clearTimeout(megaT); if (hdr.classList.contains('searching')) return;
  if (ci !== curCat) {
    const c = NAV[ci]; curCat = ci;
    const grps = c.subs.map(([s, , links, sh]) => `<div class="grp"><a href="${sh}" class="h t-body-semibold"><span>${s}</span><hubs-icon name="arrow-right" size="16"></hubs-icon></a>${links.map(([l, u]) => `<a href="${u}" class="t-body-regular">${l}</a>`).join('')}</div>`).join('');
    const all = `<hubs-link class="all" icon="arrow-right" icon-position="suffix" href="${c.href}">ყველა: ${c.t}</hubs-link>`;
    const html = c.zk
      ? `<div class="in zm"><div class="zm-intro">${zkLogo}${zkDesc}${zkAll('sm')}</div><div class="zm-prods">${zkProds}</div></div>`
      : c.cards
      ? `<div class="in fan"><div class="fl"><div class="fcols">${grps}</div>${all}</div><div class="fr"><div class="fcards">${c.cards.map(([t, img, u]) => `<a href="${u}" class="fcard"><img src="${img}" alt="" loading="lazy"><span class="t-body-lg-bold">${t}</span></a>`).join('')}</div></div></div>`
      : `<div class="in"><div class="top"><div class="cols">${grps}</div>${all}</div><div class="prow">${catProds(c).slice(0, 6).map(mprod).join('')}</div></div>`;
    mega.dataset.cat = ci;
    mega.innerHTML = html;
    const nu = mega.firstElementChild; nu.classList.add('enter'); clearTimeout(mega._t); mega._t = setTimeout(() => nu.classList.remove('enter'), 600);
  }
  movePill(catEls[ci]);
  catEls.forEach((e, k) => e.classList.toggle('on', k === ci));
  sbH(); mega.classList.add('open'); mega.setAttribute('aria-hidden', 'false'); hdr.classList.add('dim');
};
const closeMega = () => { curCat = -1; delete mega.dataset.cat; hidePill(); catEls.forEach((e) => e.classList.remove('on')); mega.classList.remove('open'); mega.setAttribute('aria-hidden', 'true'); if (!hdr.classList.contains('searching')) hdr.classList.remove('dim'); };
const pill = document.createElement('span'); pill.className = 'pill'; pill.setAttribute('aria-hidden', 'true'); cats.prepend(pill);
function movePill(el) { if (!el) return; pill.style.setProperty('--px', el.offsetLeft + 'px'); pill.style.setProperty('--pw', el.offsetWidth + 'px'); pill.classList.toggle('zk', el.classList.contains('zk-tx')); pill.classList.add('on'); }
function hidePill() { pill.classList.remove('on'); }
cats.addEventListener('mouseleave', () => { if (curCat >= 0) movePill(catEls[curCat]); else hidePill(); });
catEls.forEach((e) => { e.addEventListener('mouseenter', () => { movePill(e); openMega(+e.dataset.i); /* opens instantly on hover (designer decision) */ }); e.addEventListener('focus', () => openMega(+e.dataset.i)); });
[cats, mega].forEach((el) => { el.addEventListener('mouseleave', () => { clearTimeout(megaT); megaT = setTimeout(closeMega, 150); }); el.addEventListener('mouseenter', () => clearTimeout(megaT)); });

/* ---- Search (shared results) ---- */
const POP = ['ბუცი', 'სარბენი ფეხსაცმელი', 'ნაკრების ფორმები'];
const match = (q) => { q = q.trim().toLowerCase(); return q ? ALL.filter(([n]) => n.toLowerCase().includes(q) || (q.length > 2 && 'nike adidas puma'.includes(q))) : []; };
const sugg = (q) => { const base = q.trim(); return base ? [`${base} ბუცი`, `${base} მაისური`, `${base} phantom`, `${base} mercurial`] : []; };
const sprod = ([n, p, img]) => `<a href="#" class="sp"><span class="im">${img ? `<img src="${img}" alt="" loading="lazy">` : ''}</span><span class="nm2 t-body-medium">${esc(n)}<small class="t-micro-regular">SKU: HQ2006-446</small></span><span class="t-body-lg-semibold">${p}</span></a>`;
const emptyHTML = (q) => `<div class="empty"><span class="eic"><hubs-icon name="search" size="16"></hubs-icon></span><div><h3 class="t-body-lg-semibold">“${esc(q)}” ვერ მოიძებნა</h3><p class="t-body-regular">შეამოწმეთ მართლწერა ან სცადეთ სხვა საძიებო სიტყვა.</p></div></div>`;
const popHTML = () => `<div class="sh t-body-semibold">პოპულარული ძიებები</div><div class="pop">${POP.map((p) => `<a href="#" class="t-body-medium" data-q="${p}"><hubs-icon name="search" size="20"></hubs-icon><span>${p}</span><hubs-icon name="chevron-right" size="20"></hubs-icon></a>`).join('')}</div>`;

/* Desktop search: expands over the categories (Figma Search focused / suggestions / no results) */
const dIn = () => $('#dSearchFull input');
const renderSdrop = () => {
  const q = dIn().value, res = match(q);
  sdrop.innerHTML = !q.trim() ? `<div class="cols"><div>${popHTML()}</div><div><div class="sh t-body-semibold">პოპულარული პროდუქტები</div>${ALL.slice(0, 2).map(sprod).join('')}</div></div>`
    : !res.length ? emptyHTML(q)
    : `<div class="cols"><div class="qs">${sugg(q).map((s) => `<a href="#" class="t-body-regular" data-q="${esc(s)}"><span>${esc(s)}</span><hubs-icon name="up-right" size="20"></hubs-icon></a>`).join('')}</div><div><div class="sh t-body-semibold">პროდუქტები</div>${res.slice(0, 2).map(sprod).join('')}<hubs-link class="sall" icon="arrow-right" icon-position="suffix" href="#">ყველა შედეგის ნახვა (${res.length})</hubs-link></div></div>`;
};
const sbH = () => { const b = Math.round(hdr.getBoundingClientRect().bottom) + 'px'; hdr.style.setProperty('--sb-h', b); hdr.style.setProperty('--scrim-top', b); };
addEventListener('scroll', () => { if (hdr.classList.contains('dim')) sbH(); }, { passive: true });
addEventListener('resize', () => { if (hdr.classList.contains('searching')) sbH(); });
const openSearch = () => { closeMega(); sbH(); hdr.classList.add('searching', 'dim'); renderSdrop(); sdrop.classList.add('open', 'enter'); clearTimeout(sdrop._t); sdrop._t = setTimeout(() => sdrop.classList.remove('enter'), 400); sdrop.setAttribute('aria-hidden', 'false'); requestAnimationFrame(() => dIn().focus()); };
const closeSearch = () => { hdr.classList.remove('searching', 'dim'); sdrop.classList.remove('open'); sdrop.setAttribute('aria-hidden', 'true'); const i = dIn(); if (i) { i.value = ''; i.blur(); } };
$('#dSearch').addEventListener('focusin', () => { $('#dSearch input').blur(); if (!hdr.classList.contains('searching')) openSearch(); });
$('#dSearchFull').addEventListener('input', renderSdrop);
$('#dSearchI').addEventListener('click', openSearch);
$('#dSearchX').addEventListener('click', closeSearch);
$('#scrim').addEventListener('click', () => { closeSearch(); closeMega(); });
sdrop.addEventListener('click', (e) => { const a = e.target.closest('[data-q]'); if (a) { dIn().value = a.dataset.q; renderSdrop(); } });

/* ---- Mobile: menu, sub-menus, language sheet ---- */
const mnav = $('#mnav'), mpage = $('#mpage'), lsheet = $('#lsheet'), msearch = $('#msearch');
let lockY = 0;
const lock = (on) => { // freeze the page under the mobile menu / search: no scrolling, no rubber-band
  const b = document.body, de = document.documentElement;
  if (on && !b.classList.contains('lock')) { lockY = scrollY; b.classList.add('lock'); Object.assign(b.style, { position: 'fixed', top: -lockY + 'px', left: '0', right: '0' }); de.style.overflow = 'hidden'; }
  else if (!on && b.classList.contains('lock')) { b.classList.remove('lock'); Object.assign(b.style, { position: '', top: '', left: '', right: '' }); de.style.overflow = ''; scrollTo(0, lockY); }
};
$('#mCats').innerHTML = NAV.map((c, i) => `<button type="button" class="mrow t-body-lg-medium${c.zk ? ' zk-tx' : ''}" data-i="${i}"><span>${c.t}</span><hubs-icon name="chevron-right" size="20"></hubs-icon></button>`).join('');
const openMnav = () => { mpage.classList.remove('open'); mnav.classList.add('open'); lock(true); };
const closeMnav = () => { mnav.classList.remove('open'); mpage.classList.remove('open'); lock(false); };
const openPage = (i) => {
  const c = NAV[i], arr = '<hubs-icon name="arrow-right" size="16"></hubs-icon>';
  // Figma: Menu · Category drawer — "ყველა: …" first, groups as accordions (closed), 40px rows, popular products rail
  const all = `<a href="${c.href}" class="mi h t-body-medium">ყველა: ${c.t}${arr}</a>`;
  const body = c.zk
    ? `<div class="zm-m">${zkLogo}${zkDesc}<div class="zm-rail">${zkProds}</div>${zkAll('lg')}</div>`
    : c.cards
    ? `<div class="mfan">${all}</div><div class="mcards">${c.cards.map(([t, img, u]) => `<a href="${u}" class="mcard"><img src="${img}" alt="" loading="lazy"><span class="t-body-lg-bold">${t}</span></a>`).join('')}</div>`
    : `<div class="mgroups">${all}<hr>${c.subs.map(([s, , links, sh], k) => (links.length
        ? `<div class="acc"><button type="button" class="mi t-body-medium" aria-expanded="false" aria-controls="acc${i}-${k}">${s}<hubs-icon name="chevron-down" size="16"></hubs-icon></button><div class="acc-b" id="acc${i}-${k}" inert><div class="acc-i"><a href="${sh}" class="mi sub h t-body-regular">ყველა პროდუქტი${arr}</a>${links.map(([l, u]) => `<a href="${u}" class="mi sub t-body-regular">${l}</a>`).join('')}</div></div></div>`
        : `<a href="${sh}" class="mi h t-body-medium">${s}${arr}</a>`) + (k < c.subs.length - 1 ? '<hr>' : '')).join('')}</div>
      <div class="mpop"><h3 class="t-body-lg-semibold">პოპულარული</h3><div class="rail2">${catProds(c).slice(0, 6).map(mprod).join('')}</div></div>`;
  mpage.innerHTML = `<div class="mph"><hubs-icon-button data-back variant="tertiary" size="md" icon="arrow-left" label="უკან"></hubs-icon-button><h2 class="t-body-lg-semibold">${c.t}</h2><hubs-icon-button data-x variant="tertiary" size="md" icon="close" label="მენიუს დახურვა"></hubs-icon-button></div>${body}`;
  mpage.scrollTop = 0; mpage.classList.add('open'); mpage.setAttribute('aria-hidden', 'false');
};
$('#mOpen').addEventListener('click', openMnav);
$('#mClose').addEventListener('click', closeMnav);
$('#mCats').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) openPage(+b.dataset.i); });
mpage.addEventListener('click', (e) => { const acc = e.target.closest('.acc > .mi'); if (acc) { const open = acc.parentElement.classList.toggle('open'); acc.setAttribute('aria-expanded', open); acc.nextElementSibling.inert = !open; return; } if (e.target.closest('[data-back]')) { mpage.classList.remove('open'); mpage.setAttribute('aria-hidden', 'true'); } else if (e.target.closest('[data-x]')) closeMnav(); });
$('#langOpen').addEventListener('click', () => { lsheet.classList.add('open'); lsheet.setAttribute('aria-hidden', 'false'); });
const closeLang = () => { lsheet.classList.remove('open'); lsheet.setAttribute('aria-hidden', 'true'); };
lsheet.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeLang(); });
lsheet.addEventListener('change', (e) => { $('#langLbl').textContent = e.target.value; $('#langOpen hubs-icon').setAttribute('name', e.target.value === 'English' ? 'flag-en' : 'flag-ge'); setTimeout(closeLang, 150); });

/* Mobile search screen: focused → suggestions → results / no results */
const mIn = () => $('#mSearch input'), msb = $('#msb');
let mShowAll = false;
const renderMsb = () => {
  const q = mIn().value, res = match(q);
  msb.innerHTML = !q.trim() ? popHTML()
    : !res.length ? emptyHTML(q)
    : mShowAll ? `<div class="mres-bar"><span class="t-body-semibold">${res.length} პროდუქტი</span></div><div class="mres">${res.map(pcard).join('')}</div>`
    : `<div class="qs">${sugg(q).map((s) => `<a href="#" class="t-body-regular" data-q="${esc(s)}"><span>${esc(s)}</span><hubs-icon name="up-right" size="20"></hubs-icon></a>`).join('')}</div><div class="sh t-body-semibold" style="margin-top:24px">პროდუქტები</div>${res.slice(0, 2).map(sprod).join('')}<hubs-link class="sall" data-all icon="arrow-right" icon-position="suffix" href="#">ყველა შედეგის ნახვა (${res.length})</hubs-link>`;
};
$('#mSearchOpen').addEventListener('click', () => { mShowAll = false; msearch.classList.add('open'); lock(true); renderMsb(); setTimeout(() => mIn().focus(), 60); });
$('#mSearchX').addEventListener('click', () => { msearch.classList.remove('open'); lock(false); mIn().value = ''; });
$('#mSearch').addEventListener('input', () => { mShowAll = false; renderMsb(); });
msb.addEventListener('click', (e) => { const a = e.target.closest('[data-q]'); if (a) { mIn().value = a.dataset.q; mShowAll = true; renderMsb(); return; } if (e.target.closest('[data-all]')) { mShowAll = true; renderMsb(); } });

document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (lsheet.classList.contains('open')) closeLang(); else if (msearch.classList.contains('open')) $('#mSearchX').click(); else if (mnav.classList.contains('open')) closeMnav(); else { closeSearch(); closeMega(); } });
matchMedia('(max-width: 1199px)').addEventListener('change', () => { closeSearch(); closeMega(); closeMnav(); closeLang(); msearch.classList.remove('open'); lock(false); });

// Static prototype: links don't navigate
document.addEventListener('click', (e) => { const a = e.target.closest('a[href="#"]'); if (a) e.preventDefault(); });

/* Prototype cart: count lives in localStorage so it survives page changes */
const cnt = $('#cartB .cnt');
const KEY = 'hubs-cart-count';
const show = (n) => { cnt.textContent = n; cnt.hidden = !n; };
show(+localStorage.getItem(KEY) || 0);
window.Hubs = window.Hubs || {};
window.Hubs.cart = { add(item = {}) {
  const n = (+localStorage.getItem(KEY) || 0) + 1; localStorage.setItem(KEY, n); show(n);
  cnt.classList.remove('pop'); void cnt.offsetWidth; cnt.classList.add('pop');
  window.Hubs.toast && window.Hubs.toast({ type: 'success', title: 'კალათაში დაემატა', description: item.name ? item.name + (item.price ? ' · ' + item.price : '') : '' });
  return n; } };

// Footer load-in: columns stagger up, wordmark rises, brand image wipes in, legal row fades (once per part)
(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const parts = [...document.querySelectorAll('.ftr')];
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15 });
  parts.forEach((p) => { p.classList.add('fx'); io.observe(p); });
})();
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
