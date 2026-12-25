/* Hubs.ge components — framework-free custom elements (light DOM, styled by hubs.css).
   Load order: tokens.css, hubs.css, icons.js, hubs.js. Global API: window.Hubs. */
(function () {
  const ic = (n, s, c) => window.HubsIcons.svg(n, s, c);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bool = (el, a) => el.hasAttribute(a) && el.getAttribute(a) !== 'false';
  let uid = 0;
  const id = (p) => `hb-${p}-${++uid}`;
  const emit = (el, name, detail) => el.dispatchEvent(new CustomEvent(name, { detail, bubbles: true }));

  /* Base: captures the author's children once (as "slot" HTML), re-renders on attribute change. */
  class HubsEl extends HTMLElement {
    connectedCallback() {
      if (!this._ready) { this._slot = this.innerHTML.trim(); this._text = this.textContent.trim(); this._ready = true; }
      this.render(); this.mounted && this.mounted();
    }
    attributeChangedCallback(n, o, v) { if (this._ready && o !== v && !this._silent) this.render(); }
    set(attr, val) { this._silent = true; val === false || val == null ? this.removeAttribute(attr) : this.setAttribute(attr, val === true ? '' : val); this._silent = false; }
  }
  const def = (name, cls) => customElements.get(name) || customElements.define(name, cls);

  /* ---------- Icon ---------- */
  def('hubs-icon', class extends HubsEl {
    static get observedAttributes() { return ['name', 'size']; }
    render() { this.innerHTML = ic(this.getAttribute('name'), +this.getAttribute('size') || 24); }
  });

  /* ---------- Buttons ---------- */
  def('hubs-button', class extends HubsEl {
    static get observedAttributes() { return ['variant', 'size', 'icon', 'icon-position', 'disabled', 'href', 'full', 'label']; }
    render() {
      const v = this.getAttribute('variant') || 'primary', s = this.getAttribute('size') === 'sm' ? 'sm' : 'lg', i = this.getAttribute('icon');
      const label = esc(this.getAttribute('label') || this._text);
      const cls = `hb-btn ${v} ${s}${i ? ' has-icon' : ''}${bool(this, 'full') ? ' full' : ''}`;
      const sfx = this.getAttribute('icon-position') === 'suffix'; // icon after the text, like hubs-link
      const inner = `${i && !sfx ? ic(i, 16) : ''}<span>${label}</span>${i && sfx ? ic(i, 16) : ''}`;
      const href = this.getAttribute('href');
      const tgt = this.getAttribute('target');
      this.innerHTML = href ? `<a class="${cls}" href="${esc(href)}"${tgt ? ` target="${esc(tgt)}" rel="noopener"` : ''}>${inner}</a>` : `<button class="${cls}" type="${this.getAttribute('type') || 'button'}"${bool(this, 'disabled') ? ' disabled' : ''}>${inner}</button>`;
      this.style.display = bool(this, 'full') ? 'flex' : 'inline-flex';
    }
  });

  def('hubs-icon-button', class extends HubsEl {
    static get observedAttributes() { return ['variant', 'size', 'icon', 'disabled', 'label']; }
    render() {
      const v = this.getAttribute('variant') || 'secondary', s = this.getAttribute('size') || 'md';
      this.innerHTML = `<button class="hb-ibtn ${v} ${s}" type="button" aria-label="${esc(this.getAttribute('label') || this.getAttribute('icon'))}"${bool(this, 'disabled') ? ' disabled' : ''}>${ic(this.getAttribute('icon') || 'plus', 16)}</button>`;
      this.style.display = 'inline-flex';
    }
  });

  def('hubs-link', class extends HubsEl {
    static get observedAttributes() { return ['variant', 'icon', 'icon-position', 'disabled', 'href']; }
    render() {
      const v = this.getAttribute('variant') || '', i = this.getAttribute('icon'), suf = this.getAttribute('icon-position') === 'suffix';
      const icon = i ? ic(i, 16) : '', txt = this._text ? `<span>${esc(this._text)}</span>` : '';
      const inner = suf ? txt + icon : icon + txt, href = this.getAttribute('href');
      this.innerHTML = href && !bool(this, 'disabled') ? `<a class="hb-link ${v}" href="${esc(href)}">${inner}</a>`
        : `<button class="hb-link ${v}" type="button"${bool(this, 'disabled') ? ' disabled' : ''}${!txt ? ` aria-label="${esc(i)}"` : ''}>${inner}</button>`;
      this.style.display = 'inline-flex';
    }
  });

  def('hubs-counter', class extends HubsEl {
    static get observedAttributes() { return ['value', 'min', 'max']; }
    get value() { return +this.getAttribute('value') || 0; }
    render() {
      const v = this.value || +(this.getAttribute('min') || 1), min = +(this.getAttribute('min') || 1), max = +(this.getAttribute('max') || 99);
      this.innerHTML = `<div class="hb-counter" role="group" aria-label="რაოდენობა">
        <button class="hb-ibtn secondary md" data-d="-1" aria-label="შემცირება"${v <= min ? ' disabled' : ''}>${ic('minus', 16)}</button>
        <output aria-live="polite"><span class="${this._dir || ''}">${v}</span></output>
        <button class="hb-ibtn secondary md" data-d="1" aria-label="გაზრდა"${v >= max ? ' disabled' : ''}>${ic('plus', 16)}</button></div>`;
      this.querySelectorAll('button').forEach((b) => b.onclick = () => {
        const d = +b.dataset.d, n = Math.min(max, Math.max(min, v + d)); if (n === v) return;
        this._dir = d > 0 ? 'up' : 'down'; this.setAttribute('value', n); emit(this, 'change', { value: n });
      });
    }
  });

  /* ---------- Badges ---------- */
  def('hubs-badge', class extends HubsEl {
    static get observedAttributes() { return ['type']; }
    render() { this.innerHTML = `<span class="hb-badge ${this.getAttribute('type') || 'subtle'}">${esc(this._text)}</span>`; }
  });
  def('hubs-promo-badge', class extends HubsEl {
    static get observedAttributes() { return ['type', 'open']; }
    render() {
      const pop = this.getAttribute('type') === 'popular';
      const label = this._text || (pop ? 'პოპულარული' : 'Hubs გირჩევთ');
      this.innerHTML = `<span class="hb-promo ${pop ? 'popular' : 'recommends'}${bool(this, 'open') ? ' open' : ''}" tabindex="0" aria-label="${esc(label)}">${ic(pop ? 'flame' : 'star', 16)}<span class="lbl">${esc(label)}</span></span>`;
      this.style.display = 'inline-flex';
    }
  });

  /* ---------- Breadcrumbs ---------- */
  def('hubs-breadcrumbs', class extends HubsEl {
    render() {
      const tmp = document.createElement('div'); tmp.innerHTML = this._slot;
      const items = [...tmp.children];
      this.innerHTML = `<nav aria-label="breadcrumb"><ol class="hb-crumbs">${items.map((a, i) => {
        const last = i === items.length - 1, t = esc(a.textContent.trim());
        return `<li>${last ? `<span aria-current="page">${t}</span>` : `<a href="${esc(a.getAttribute('href') || '#')}">${t}</a>`}</li>${last ? '' : '<li class="sep" aria-hidden="true">/</li>'}`;
      }).join('')}</ol></nav>`;
    }
  });

  /* ---------- Checkbox / Radio ---------- */
  const control = (type) => class extends HubsEl {
    static get observedAttributes() { return ['checked', 'disabled', 'label', 'name', 'value']; }
    get checked() { return this.querySelector('input')?.checked; }
    set checked(v) { this.set('checked', !!v); const i = this.querySelector('input'); if (i) i.checked = !!v; }
    render() {
      const label = this.getAttribute('label') ?? this._text;
      this.innerHTML = `<label class="hb-check"><input type="${type}"${this.getAttribute('name') ? ` name="${esc(this.getAttribute('name'))}"` : ''} value="${esc(this.getAttribute('value') || 'on')}"${bool(this, 'checked') ? ' checked' : ''}${bool(this, 'disabled') ? ' disabled' : ''}${label ? '' : ` aria-label="${esc(this.getAttribute('aria-label') || type)}"`}>
        <span class="hb-box ${type === 'radio' ? 'round' : 'square'}">${type === 'checkbox' ? ic('check', 12) : ''}</span>${label ? `<span>${esc(label)}</span>` : ''}</label>`;
      const inp = this.querySelector('input');
      inp.onchange = () => {
        this.set('checked', inp.checked);
        if (type === 'radio' && inp.name) document.querySelectorAll(`hubs-radio[name="${CSS.escape(inp.name)}"]`).forEach((r) => r !== this && r.set('checked', false));
        emit(this, 'change', { checked: inp.checked, value: inp.value });
      };
      this.style.display = 'inline-flex';
    }
  };
  def('hubs-checkbox', control('checkbox'));
  def('hubs-radio', control('radio'));

  /* ---------- Choicebox ---------- */
  def('hubs-choicebox', class extends HubsEl {
    static get observedAttributes() { return ['selected', 'headline', 'price', 'type', 'name', 'disabled']; }
    render() {
      const t = this.getAttribute('type') === 'single' ? 'radio' : 'checkbox', sel = bool(this, 'selected'), name = this.getAttribute('name');
      this.innerHTML = `<div class="hb-choice${sel ? ' selected' : ''}"><div class="row">
        <label class="hb-check"><input type="${t}"${name ? ` name="${esc(name)}"` : ''}${sel ? ' checked' : ''}><span class="hb-box ${t === 'radio' ? 'round' : 'square'}">${t === 'checkbox' ? ic('check', 12) : ''}</span><span>${esc(this.getAttribute('headline') || '')}</span></label>
        ${this.getAttribute('price') ? `<span class="price">${esc(this.getAttribute('price'))}</span>` : ''}</div>
        ${this._slot ? `<div class="hb-reveal${sel ? ' open' : ''}"><div><div>${this._slot}</div></div></div>` : ''}</div>`;
      const inp = this.querySelector('input');
      this.querySelector('.hb-choice').onclick = (e) => { if (e.target.closest('.hb-reveal') || e.target.closest('label')) return; inp.click(); };
      inp.onchange = () => {
        this.set('selected', inp.checked);
        if (t === 'radio' && name) document.querySelectorAll(`hubs-choicebox[name="${CSS.escape(name)}"]`).forEach((c) => c !== this && c.update(false));
        this.update(inp.checked); emit(this, 'change', { selected: inp.checked });
      };
    }
    update(on) { this.set('selected', on); const b = this.querySelector('.hb-choice'); b.classList.toggle('selected', on); this.querySelector('.hb-reveal')?.classList.toggle('open', on); this.querySelector('input').checked = on; }
  });

  /* ---------- Chip (Light Tab / Image Tab) ---------- */
  def('hubs-chip', class extends HubsEl {
    static get observedAttributes() { return ['active', 'disabled', 'image', 'label']; }
    render() {
      const img = this.getAttribute('image'), on = bool(this, 'active') ? 'true' : 'false', dis = bool(this, 'disabled') ? ' disabled' : '';
      this.innerHTML = img
        ? `<button class="hb-imgchip" type="button" aria-pressed="${on}" aria-label="${esc(this.getAttribute('label') || '')}" style="background-image:url('${esc(img)}')"${dis}></button>`
        : `<button class="hb-chip" type="button" aria-pressed="${on}"${dis}>${esc(this.getAttribute('label') || this._text)}</button>`;
      this.firstChild.onclick = () => {
        const grp = this.closest('hubs-chip-group');
        if (grp && grp.getAttribute('select') !== 'multi') grp.querySelectorAll('hubs-chip').forEach((c) => c !== this && c.removeAttribute('active'));
        if (grp && grp.getAttribute('select') !== 'multi') this.setAttribute('active', ''); else this.toggleAttribute('active');
        emit(this, 'change', { active: bool(this, 'active'), value: this.getAttribute('value') || this.getAttribute('label') || this._text });
      };
      this.style.display = 'inline-flex';
    }
  });
  def('hubs-chip-group', class extends HTMLElement { connectedCallback() { this.style.display = 'flex'; this.style.flexWrap = 'wrap'; this.style.gap = 'var(--space-8)'; this.setAttribute('role', 'group'); } });

  /* ---------- Tabs ---------- */
  def('hubs-tabs', class extends HubsEl {
    static get observedAttributes() { return ['value']; }
    render() {
      const tmp = document.createElement('div'); tmp.innerHTML = this._slot;
      const tabs = [...tmp.querySelectorAll('hubs-tab')].map((t, i) => ({ v: t.getAttribute('value') || String(i), l: t.textContent.trim(), p: t.getAttribute('panel') }));
      const cur = this.getAttribute('value') || tabs[0]?.v;
      this.innerHTML = `<div class="hb-tabs" role="tablist">${tabs.map((t) => `<button class="hb-tab" role="tab" data-v="${esc(t.v)}" aria-selected="${t.v === cur}"${t.p ? ` aria-controls="${esc(t.p)}"` : ''} tabindex="${t.v === cur ? 0 : -1}">${esc(t.l)}</button>`).join('')}</div>`;
      tabs.forEach((t) => { if (t.p) { const p = document.getElementById(t.p); if (p) { p.classList.add('hb-panel'); p.hidden = t.v !== cur; } } });
      const btns = [...this.querySelectorAll('.hb-tab')];
      btns.forEach((b, i) => {
        b.onclick = () => { this.setAttribute('value', b.dataset.v); emit(this, 'change', { value: b.dataset.v }); this.querySelector(`[data-v="${CSS.escape(b.dataset.v)}"]`).focus(); };
        b.onkeydown = (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); btns[(i + k + btns.length) % btns.length].click(); } };
      });
    }
  });
  def('hubs-side-tab', class extends HubsEl {
    static get observedAttributes() { return ['icon', 'current', 'destructive', 'href']; }
    render() {
      const tag = this.getAttribute('href') ? 'a' : 'button';
      this.innerHTML = `<${tag} class="hb-sidetab${bool(this, 'destructive') ? ' destructive' : ''}"${tag === 'a' ? ` href="${esc(this.getAttribute('href'))}"` : ' type="button"'}${bool(this, 'current') ? ' aria-current="page"' : ''}>${ic(this.getAttribute('icon') || 'user', 20)}<span>${esc(this._text)}</span></${tag}>`;
      this.style.display = 'block';
    }
  });

  /* ---------- Inputs ---------- */
  def('hubs-input', class extends HubsEl {
    static get observedAttributes() { return ['label', 'type', 'value', 'error', 'disabled', 'name']; }
    get value() { return this.querySelector('input')?.value ?? ''; }
    set value(v) { this.setAttribute('value', v); }
    render() {
      const t = this.getAttribute('type') || 'text', err = this.getAttribute('error'), dis = bool(this, 'disabled'), val = this.getAttribute('value') || '';
      const iid = id('in'), inType = t === 'password' ? 'password' : t;
      const end = t === 'password' ? `<button class="end" type="button" aria-label="პაროლის ჩვენება">${ic('eye', 20)}</button>`
        : t === 'date' ? `<button class="end" type="button" aria-label="კალენდარი" tabindex="-1">${ic('calendar', 20)}</button>` : '';
      const start = t === 'tel' ? `<span class="flag">${ic('flag-ge', 16)}</span>` : '';
      this.innerHTML = `<div class="hb-field"><div class="hb-input${val ? ' float' : ''}${err ? ' error' : ''}${dis ? ' disabled' : ''}">${start}<div class="box">
        <label for="${iid}">${esc(this.getAttribute('label') || '')}</label>
        <input id="${iid}" type="${inType}" value="${esc(val)}"${this.getAttribute('name') ? ` name="${esc(this.getAttribute('name'))}"` : ''}${dis ? ' disabled' : ''}${err ? ` aria-invalid="true" aria-describedby="${iid}-e"` : ''}${t === 'tel' ? ' inputmode="tel" placeholder=""' : ''}></div>${end}</div>
        ${err ? `<span class="hb-err" id="${iid}-e">${esc(err)}</span>` : ''}</div>`;
      const box = this.querySelector('.hb-input'), inp = this.querySelector('input');
      const sync = () => box.classList.toggle('float', !!inp.value || document.activeElement === inp);
      box.onclick = (e) => { if (!e.target.closest('.end')) inp.focus(); };
      inp.onfocus = sync; inp.onblur = sync;
      inp.oninput = () => { sync(); this._silent = true; this.setAttribute('value', inp.value); this._silent = false; emit(this, 'input', { value: inp.value }); };
      if (t === 'tel' && !val) inp.addEventListener('focus', () => { if (!inp.value) { inp.value = '(+995) '; sync(); } });
      const eb = this.querySelector('.end');
      if (eb && t === 'password') eb.onclick = () => { const show = inp.type === 'password'; inp.type = show ? 'text' : 'password'; eb.innerHTML = ic(show ? 'eye-off' : 'eye', 20); };
      if (eb && t === 'date') eb.onclick = () => { inp.focus(); inp.showPicker && inp.showPicker(); };
    }
  });

  def('hubs-select', class extends HubsEl {
    static get observedAttributes() { return ['label', 'value', 'disabled', 'options']; }
    get value() { return this.getAttribute('value') || ''; }
    render() {
      const tmp = document.createElement('div'); tmp.innerHTML = this._slot;
      let opts = [...tmp.querySelectorAll('option')].map((o) => ({ v: o.value || o.textContent.trim(), l: o.textContent.trim(), d: o.disabled }));
      if (!opts.length && this.getAttribute('options')) opts = this.getAttribute('options').split(',').map((s) => ({ v: s.trim(), l: s.trim() }));
      const val = this.value, cur = opts.find((o) => o.v === val), lid = id('lb'), dis = bool(this, 'disabled');
      this.innerHTML = `<div class="hb-field"><div class="hb-input select${cur ? ' float' : ''}${dis ? ' disabled' : ''}" role="combobox" tabindex="${dis ? -1 : 0}" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="${lid}">
        <div class="box"><label id="${lid}">${esc(this.getAttribute('label') || '')}</label><span class="val">${cur ? esc(cur.l) : ''}</span></div>
        ${ic('chevron-down', 16, 'chev')}
        <div class="hb-menu" role="listbox">${opts.map((o) => `<button class="hb-item" type="button" role="option" tabindex="-1" data-v="${esc(o.v)}" aria-selected="${o.v === val}"${o.d ? ' disabled' : ''}>${esc(o.l)}</button>`).join('')}</div></div></div>`;
      const box = this.querySelector('.hb-input'), items = [...this.querySelectorAll('.hb-item:not(:disabled)')];
      let k = -1;
      const open = (on) => { if (dis) return; box.classList.toggle('open', on); box.setAttribute('aria-expanded', on); if (!on) { k = -1; items.forEach((i) => i.classList.remove('kb')); } };
      box.onclick = (e) => { const it = e.target.closest('.hb-item'); if (it) { if (it.disabled) return; pick(it.dataset.v); } else open(!box.classList.contains('open')); };
      const pick = (v) => { open(false); this.setAttribute('value', v); emit(this, 'change', { value: v }); this.querySelector('.hb-input').focus(); };
      box.onkeydown = (e) => {
        if (e.key === 'Escape') return open(false);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(true); k = (k + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items.forEach((i, j) => i.classList.toggle('kb', j === k)); }
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (box.classList.contains('open') && k >= 0) pick(items[k].dataset.v); else open(true); }
      };
      this._out = this._out || ((e) => { if (!this.contains(e.target)) this.querySelector('.hb-input')?.classList.remove('open'); });
      document.removeEventListener('click', this._out); document.addEventListener('click', this._out);
    }
    disconnectedCallback() { document.removeEventListener('click', this._out); }
  });

  def('hubs-search', class extends HubsEl {
    static get observedAttributes() { return ['placeholder', 'value']; }
    render() {
      this.innerHTML = `<label class="hb-search">${ic('search', 16)}<input type="search" placeholder="${esc(this.getAttribute('placeholder') || 'ძიება')}" value="${esc(this.getAttribute('value') || '')}" aria-label="${esc(this.getAttribute('placeholder') || 'ძიება')}"></label>`;
      const inp = this.querySelector('input'); inp.oninput = () => emit(this, 'input', { value: inp.value });
      this.style.display = 'block';
    }
  });

  def('hubs-promocode', class extends HubsEl {
    static get observedAttributes() { return ['label', 'button', 'error']; }
    render() {
      const err = this.getAttribute('error');
      this.innerHTML = `<div class="hb-promocode"><hubs-input label="${esc(this.getAttribute('label') || 'პრომოკოდი')}"${err ? ` error="${esc(err)}"` : ''}></hubs-input><button class="apply" type="button">${esc(this.getAttribute('button') || 'შეყვანა')}</button></div>`;
      this.querySelector('.apply').onclick = () => emit(this, 'apply', { code: this.querySelector('hubs-input').value });
      this.style.display = 'block';
    }
  });

  def('hubs-otp', class extends HubsEl {
    static get observedAttributes() { return ['length', 'state']; }
    get value() { return [...this.querySelectorAll('input')].map((i) => i.value).join(''); }
    render() {
      const n = +this.getAttribute('length') || 4, st = this.getAttribute('state') || '';
      const prev = this.value;
      this.innerHTML = `<div class="hb-otp ${st}" role="group" aria-label="ვერიფიკაციის კოდი">${Array.from({ length: n }, (_, i) => `<input inputmode="numeric" maxlength="1" placeholder="-" aria-label="ციფრი ${i + 1}" value="${esc(prev[i] || '')}">`).join('')}</div>`;
      const ins = [...this.querySelectorAll('input')];
      ins.forEach((inp, i) => {
        inp.oninput = () => {
          inp.value = inp.value.replace(/\D/g, '').slice(-1);
          if (inp.value) { inp.classList.remove('pop'); void inp.offsetWidth; inp.classList.add('pop'); setTimeout(() => inp.classList.remove('pop'), 240); ins[i + 1]?.focus(); }
          if (this.getAttribute('state')) { this.removeAttribute('state'); ins[Math.min(i + 1, n - 1)].focus(); }
          if (this.value.length === n) emit(this, 'complete', { code: this.value });
        };
        inp.onkeydown = (e) => { if (e.key === 'Backspace' && !inp.value) ins[i - 1]?.focus(); };
        inp.onpaste = (e) => { e.preventDefault(); const d = (e.clipboardData.getData('text').match(/\d/g) || []).slice(0, n); d.forEach((c, j) => ins[j].value = c); ins[Math.min(d.length, n - 1)].focus(); if (d.length === n) emit(this, 'complete', { code: this.value }); };
      });
      this.style.display = 'block';
    }
  });

  /* ---------- Product card ---------- */
  const money = (p) => `${(+p).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₾`; /* Figma: 8,390.00 ₾ */
  def('hubs-product-card', class extends HubsEl {
    static get observedAttributes() { return ['name', 'price', 'old-price', 'image', 'href', 'device', 'discount', 'variant', 'promo', 'colors', 'more-colors', 'image-type']; }
    render() {
      const p = this.getAttribute('price'), old = this.getAttribute('old-price'), mob = this.getAttribute('device') === 'mobile';
      const disc = this.getAttribute('discount') || (old && +old > +p ? `-${Math.round((1 - p / old) * 100)}%` : '');
      if (this.getAttribute('variant') === 'landing') return this.renderLanding(p, old, disc, mob);
      this.innerHTML = `<a class="hb-card${mob ? ' mobile' : ''}" href="${esc(this.getAttribute('href') || '#')}">
        <div class="media"><img src="${esc(this.getAttribute('image') || '')}" alt="${esc(this.getAttribute('name'))}" loading="lazy">${disc ? `<span class="disc">${esc(disc)}</span>` : ''}${mob ? `<div class="acts"><button class="hb-ibtn secondary sm" type="button" data-a="wish" aria-label="რჩეულებში დამატება">${ic('heart', 16)}</button><button class="hb-ibtn secondary sm" type="button" data-a="view" aria-label="სწრაფი დათვალიერება">${ic('eye', 16)}</button></div>` : ''}</div>
        <div class="info"><div><span class="name">${esc(this.getAttribute('name'))}</span>
          <span class="price">${disc ? `<b class="sale">${money(p)}</b><s>${money(old)}</s>` : `<b>${money(p)}</b>`}</span></div>
          </div></a>`;
      this.querySelectorAll('[data-a]').forEach((b) => b.onclick = (e) => { e.preventDefault(); if (b.dataset.a === 'wish') b.classList.toggle('on'); emit(this, b.dataset.a, {}); });
    }
    /* Landing variant (Figma "Product Card / Landing"): borderless tile, padded cut-out image (default) or image-type="photo" full-bleed store photo, promo badge top-left,
       discount badge bottom-left (same .disc as the standard card), favourite + quick view top-right (hover on desktop), 2-line name that swaps to colour tiles on hover. */
    renderLanding(p, old, disc, mob) {
      const name = this.getAttribute('name'), img = this.getAttribute('image') || '', promo = this.getAttribute('promo');
      const cols = (this.getAttribute('colors') || '').split(',').map((s) => s.trim()).filter(Boolean), more = +this.getAttribute('more-colors') || 0;
      const tiles = cols.length ? `<div class="cols">${cols.map((c, i) => `<button type="button" class="col${i ? '' : ' on'}" data-img="${esc(c)}" aria-label="ფერი ${i + 1}"><img src="${esc(c)}" alt="" loading="lazy"></button>`).join('')}${more ? `<span class="more">+${more}</span>` : ''}</div>` : '';
      this.innerHTML = `<a class="hb-card landing${mob ? ' mobile' : ''}${this.getAttribute('image-type') === 'photo' ? ' photo' : ''}${cols.length ? ' has-cols' : ''}" href="${esc(this.getAttribute('href') || '#')}">
        <div class="media"><img class="ph" src="${esc(img)}" alt="${esc(name)}" loading="lazy">
          ${promo ? `<hubs-promo-badge class="promo" type="${promo === 'popular' ? 'popular' : 'recommends'}"></hubs-promo-badge>` : ''}
          ${disc ? `<span class="disc">${esc(disc)}</span>` : ''}
          <div class="acts"><button class="hb-ibtn tertiary md" type="button" data-a="wish" aria-label="რჩეულებში დამატება">${ic('heart', 16)}</button><button class="hb-ibtn tertiary md" type="button" data-a="view" aria-label="სწრაფი დათვალიერება">${ic('eye', 16)}</button></div></div>
        <div class="info"><div class="ttl"><span class="name">${esc(name)}</span>${tiles}</div>
          <span class="price">${disc ? `<b class="sale">${money(p)}</b><s>${money(old)}</s>` : `<b>${money(p)}</b>`}</span></div></a>`;
      const ph = this.querySelector('.ph');
      this.querySelectorAll('[data-a]').forEach((b) => b.onclick = (e) => { e.preventDefault(); if (b.dataset.a === 'wish') b.classList.toggle('on'); emit(this, b.dataset.a, {}); });
      this.querySelectorAll('.col').forEach((b) => {
        const pick = () => { this.querySelectorAll('.col').forEach((x) => x.classList.toggle('on', x === b)); ph.src = b.dataset.img; };
        b.onmouseenter = pick; b.onfocus = pick; b.onclick = (e) => { e.preventDefault(); pick(); };
      });
    }
  });

  /* ---------- Toast ---------- */
  const tIcon = { success: 'status-success', error: 'status-error', warning: 'status-warning' };
  const toastHTML = (o) => `${ic(tIcon[o.type] || tIcon.success, 24)}<div class="ct"><span class="tt">${esc(o.title)}</span>${o.description ? `<span class="ds">${esc(o.description)}</span>` : ''}</div><button class="x" type="button" aria-label="დახურვა">${ic('close', 16)}</button>`;
  function toast(o) {
    let host = document.querySelector('.hb-toasts');
    if (!host) { host = document.createElement('div'); host.className = 'hb-toasts'; host.setAttribute('role', 'status'); host.setAttribute('aria-live', 'polite'); document.body.appendChild(host); }
    const el = document.createElement('div'); el.className = 'hb-toast'; el.innerHTML = toastHTML(o); host.appendChild(el);
    const close = () => { if (el.classList.contains('out')) return; el.classList.add('out'); el.addEventListener('animationend', () => el.remove(), { once: true }); setTimeout(() => el.remove(), 400); };
    el.querySelector('.x').onclick = close;
    let t = setTimeout(close, o.duration || 4000);
    el.onmouseenter = () => clearTimeout(t); el.onmouseleave = () => { t = setTimeout(close, 1500); };
    return close;
  }
  def('hubs-toast', class extends HubsEl {
    static get observedAttributes() { return ['type', 'title', 'description']; }
    render() { this.innerHTML = `<div class="hb-toast" style="animation:none">${toastHTML({ type: this.getAttribute('type'), title: this.getAttribute('title'), description: this.getAttribute('description') })}</div>`; this.style.display = 'block'; }
  });

  /* ---------- Selection chip ---------- */
  def('hubs-selection-chip', class extends HubsEl {
    static get observedAttributes() { return ['checked', 'label', 'description', 'edit', 'name', 'no-radio']; }
    render() {
      const on = bool(this, 'checked'), name = this.getAttribute('name'), edit = this.getAttribute('edit');
      const body = this.getAttribute('label') ? `<div class="tx"><b>${esc(this.getAttribute('label'))}</b>${this.getAttribute('description') ? `<span>${esc(this.getAttribute('description'))}</span>` : ''}</div>` : `<div class="slot">${this._slot}</div>`;
      this.innerHTML = `<div class="hb-sel${on ? ' selected' : ''}">${body}
        ${edit != null ? `<button class="hb-link" type="button" data-edit><span>${esc(edit || 'რედაქტირება')}</span>${ic('edit', 16)}</button>` : ''}
        ${bool(this, 'no-radio') ? '' : `<label class="hb-check"><input type="radio"${name ? ` name="${esc(name)}"` : ''}${on ? ' checked' : ''} aria-label="${esc(this.getAttribute('label') || 'არჩევა')}"><span class="hb-box round"></span></label>`}</div>`;
      const sel = () => {
        if (name) document.querySelectorAll(`hubs-selection-chip[name="${CSS.escape(name)}"]`).forEach((c) => { if (c !== this) { c.set('checked', false); c.querySelector('.hb-sel').classList.remove('selected'); const r = c.querySelector('input'); if (r) r.checked = false; } });
        this.set('checked', true); this.querySelector('.hb-sel').classList.add('selected'); const r = this.querySelector('input'); if (r) r.checked = true; emit(this, 'change', { checked: true });
      };
      this.querySelector('.hb-sel').onclick = (e) => { if (e.target.closest('[data-edit]')) return emit(this, 'edit', {}); sel(); };
    }
  });

  /* ---------- Segment control ---------- */
  def('hubs-segment', class extends HubsEl {
    static get observedAttributes() { return ['options', 'value']; }
    render() {
      const opts = (this.getAttribute('options') || 'ფიზიკური პირი|იურიდიული პირი').split('|'), cur = this.getAttribute('value') || opts[0];
      this.innerHTML = `<div class="hb-seg" role="radiogroup"><span class="thumb"></span>${opts.map((o) => `<button type="button" role="radio" aria-checked="${o === cur}">${esc(o)}</button>`).join('')}</div>`;
      const btns = [...this.querySelectorAll('button')], th = this.querySelector('.thumb');
      const place = () => { const b = btns.find((x) => x.getAttribute('aria-checked') === 'true'); if (b) { th.style.width = b.offsetWidth + 'px'; th.style.transform = `translateX(${b.offsetLeft}px)`; } };
      th.style.transition = 'none'; requestAnimationFrame(() => { place(); requestAnimationFrame(() => th.style.transition = ''); });
      btns.forEach((b, i) => {
        b.onclick = () => { btns.forEach((x) => x.setAttribute('aria-checked', x === b)); place(); this.set('value', b.textContent); emit(this, 'change', { value: b.textContent }); };
        b.onkeydown = (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { const n = btns[(i + k + btns.length) % btns.length]; n.click(); n.focus(); } };
      });
      this._ro = this._ro || new ResizeObserver(place); this._ro.disconnect(); this._ro.observe(this);
      this.style.display = 'block';
    }
  });

  /* ---------- Switch ---------- */
  def('hubs-switch', class extends HubsEl {
    static get observedAttributes() { return ['checked', 'disabled', 'label']; }
    get checked() { return bool(this, 'checked'); }
    render() {
      this.innerHTML = `<button class="hb-switch" type="button" role="switch" aria-checked="${this.checked}" aria-label="${esc(this.getAttribute('label') || '')}"${bool(this, 'disabled') ? ' disabled' : ''}></button>`;
      const b = this.firstChild;
      b.onclick = () => { const on = !this.checked; this.set('checked', on); b.setAttribute('aria-checked', on); emit(this, 'change', { checked: on }); };
      this.style.display = 'inline-flex';
    }
  });

  /* ---------- Accordion ---------- */
  def('hubs-accordion', class extends HubsEl {
    static get observedAttributes() { return ['headline', 'open']; }
    render() {
      const on = bool(this, 'open'), pid = id('acc');
      this.innerHTML = `<div class="hb-acc${on ? ' open' : ''}"><button type="button" aria-expanded="${on}" aria-controls="${pid}"><span>${esc(this.getAttribute('headline') || '')}</span><span class="pm">${ic('plus', 20, 'plus')}${ic('minus', 20, 'minus')}</span></button>
        <div class="hb-reveal${on ? ' open' : ''}" id="${pid}" role="region"><div><div>${this._slot}</div></div></div></div>`;
      this.querySelector('button').onclick = () => this.toggle();
    }
    toggle(force) {
      const on = force ?? !bool(this, 'open'), name = this.getAttribute('name');
      if (on && name) document.querySelectorAll(`hubs-accordion[name="${CSS.escape(name)}"][open]`).forEach((a) => a !== this && a.toggle(false));
      this.set('open', on);
      this.querySelector('.hb-acc').classList.toggle('open', on); this.querySelector('.hb-reveal').classList.toggle('open', on); this.querySelector('button').setAttribute('aria-expanded', on);
      emit(this, 'toggle', { open: on });
    }
  });

  /* ---------- Quick view modal ---------- */
  function quickView(p) {
    const imgs = p.images && p.images.length ? p.images : [p.image];
    const disc = p.oldPrice && +p.oldPrice > +p.price ? `-${Math.round((1 - p.price / p.oldPrice) * 100)}%` : '';
    const scrim = document.createElement('div'); scrim.className = 'hb-scrim';
    scrim.innerHTML = `<div class="hb-qv" role="dialog" aria-modal="true" aria-label="${esc(p.name)}">
      <button class="hb-ibtn tertiary md close" type="button" aria-label="დახურვა">${ic('close', 16)}</button>
      <div class="gal"><div class="main"><img src="${esc(imgs[0])}" alt="${esc(p.name)}"><button class="hb-ibtn secondary sm" type="button" aria-label="გადიდება">${ic('expand', 16)}</button></div>
        <div class="thumbs">${imgs.map((s, i) => `<button type="button" aria-label="სურათი ${i + 1}" aria-current="${i === 0}"><img src="${esc(s)}" alt=""></button>`).join('')}</div></div>
      <div class="det"><div class="stagger">
        <div class="head"><span class="cat">${esc(p.category || '')}</span><div class="nm"><b>${esc(p.name)}</b>${p.sku ? `<span>SKU: ${esc(p.sku)}</span>` : ''}</div></div>
        <div class="pr"><span><b class="${disc ? '' : 'reg'}">${money(p.price)}</b>${disc ? `<s>${money(p.oldPrice)}</s>` : ''}</span>${disc ? `<i>${disc}</i>` : ''}</div>
        ${p.sizes ? `<div class="opt"><span>ზომა</span><hubs-chip-group>${p.sizes.map((s, i) => `<hubs-chip label="${esc(s.label || s)}"${i === 0 ? ' active' : ''}${s.disabled ? ' disabled' : ''}></hubs-chip>`).join('')}</hubs-chip-group></div>` : ''}
        ${p.colors ? `<div class="opt"><span>ფერი</span><hubs-chip-group>${p.colors.map((c, i) => `<hubs-chip label="${esc(c)}"${i === 0 ? ' active' : ''}></hubs-chip>`).join('')}</hubs-chip-group></div>` : ''}
      </div>
      <div class="act"><button class="hb-ibtn secondary md" type="button" aria-label="გაზიარება">${ic('share', 16)}</button><button class="hb-ibtn secondary md" type="button" data-wish aria-label="რჩეულებში დამატება">${ic('heart', 16)}</button>
        <button class="hb-btn primary sm" type="button" data-add><span>კალათაში დამატება</span></button></div></div></div>`;
    document.body.appendChild(scrim);
    const prevFocus = document.activeElement, prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const main = scrim.querySelector('.main img');
    scrim.querySelectorAll('.thumbs button').forEach((b, i) => b.onclick = () => {
      scrim.querySelectorAll('.thumbs button').forEach((x) => x.setAttribute('aria-current', x === b));
      main.classList.add('swap'); setTimeout(() => { main.src = imgs[i]; main.classList.remove('swap'); }, 160);
    });
    const close = () => {
      if (scrim.classList.contains('out')) return; scrim.classList.add('out');
      document.removeEventListener('keydown', key); document.documentElement.style.overflow = prevOverflow;
      setTimeout(() => { scrim.remove(); prevFocus && prevFocus.focus && prevFocus.focus(); }, 260);
    };
    const key = (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { const f = [...scrim.querySelectorAll('button:not(:disabled),[tabindex="0"]')]; const a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    };
    document.addEventListener('keydown', key);
    scrim.onclick = (e) => { if (e.target === scrim) close(); };
    scrim.querySelector('.close').onclick = close;
    scrim.querySelector('[data-wish]').onclick = (e) => e.currentTarget.classList.toggle('on');
    scrim.querySelector('[data-add]').onclick = () => {
      const size = scrim.querySelector('.opt hubs-chip[active]')?.getAttribute('label');
      p.onAdd ? p.onAdd({ size }) : toast({ type: 'success', title: 'კალათაში დაემატა', description: `${p.name}${size ? ' · ზომა ' + size : ''}` });
      close();
    };
    setTimeout(() => scrim.querySelector('.close').focus(), 50);
    return close;
  }

  /* ---------- Sections (LVL 2) ---------- */
  /* Shop by Sport: <hubs-sport-list><a href image count>Label</a>…</hubs-sport-list>
     Hover / focus makes a row active, darkens it, shows the arrow and swaps the sticky preview. */
  def('hubs-sport-list', class extends HubsEl {
    static get observedAttributes() { return ['active']; }
    render() {
      const t = document.createElement('div'); t.innerHTML = this._slot;
      const items = [...t.querySelectorAll('a')].map((a) => ({ href: a.getAttribute('href') || '#', image: a.getAttribute('image') || '', count: a.getAttribute('count') || '', label: a.textContent.trim() }));
      const act = Math.max(0, +(this.getAttribute('active') || 0));
      this.innerHTML = `<div class="hb-sports"><nav class="rows" aria-label="სპორტი">${items.map((it, i) => `
        <a class="hb-srow${i === act ? ' on' : ''}" href="${esc(it.href)}" data-i="${i}">
          <span class="name"><span class="t-h1">${esc(it.label)}</span><span class="cnt-m t-caption-regular">${esc(it.count)}</span></span>
          <span class="meta"><span class="t-caption-regular">${esc(it.count)}</span><span class="arrow">${ic('arrow-right', 24)}</span></span>
          <span class="thumb"><img src="${esc(it.image)}" alt="" loading="lazy"></span></a>`).join('')}</nav>
        <div class="preview" aria-hidden="true">${items.map((it, i) => `<img class="${i === act ? 'on' : ''}" src="${esc(it.image)}" alt="" loading="${i ? 'lazy' : 'eager'}">`).join('')}</div></div>`;
      const rows = [...this.querySelectorAll('.hb-srow')], imgs = [...this.querySelectorAll('.preview img')];
      const go = (i) => { rows.forEach((r, k) => r.classList.toggle('on', k === i)); imgs.forEach((m, k) => m.classList.toggle('on', k === i));
        if (this._i !== i) { this._i = i; this.set('active', i); emit(this, 'change', { index: i, label: items[i].label }); } };
      this._i = act;
      rows.forEach((r, i) => { r.addEventListener('mouseenter', () => go(i)); r.addEventListener('focus', () => go(i)); });
    }
  });

  /* Sport Banner (category card): <hubs-sport-banner eyebrow title image href button="ყიდვა"> — image zooms on hover. */
  def('hubs-sport-banner', class extends HubsEl {
    static get observedAttributes() { return ['eyebrow', 'title', 'image', 'href', 'button']; }
    render() {
      const g = (a) => esc(this.getAttribute(a) || '');
      this.innerHTML = `<a class="hb-banner" href="${g('href') || '#'}">
        <img class="media" src="${g('image')}" alt="" loading="lazy">
        <span class="content"><span class="txt">${g('eyebrow') ? `<span class="ey t-caption-semibold">${g('eyebrow')}</span>` : ''}<span class="t-h2">${g('title')}</span></span>
        <span class="hb-btn secondary sm">${esc(this.getAttribute('button') || 'ყიდვა')}</span></span></a>`;
    }
  });

  /* ---------- Motion: scroll reveal ---------- */
  const motion = () => { const s = getComputedStyle(document.documentElement); const g = (n) => s.getPropertyValue(n).trim();
    return { instant: g('--duration-instant'), fast: g('--duration-fast'), base: g('--duration-base'), slow: g('--duration-slow'), slower: g('--duration-slower'),
      standard: g('--ease-standard'), enter: g('--ease-enter'), exit: g('--ease-exit'), spring: g('--ease-spring') }; };
  let io;
  function reveal(root) {
    io = io || new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    (root || document).querySelectorAll('[data-reveal-stagger]').forEach((p) => { const step = +p.getAttribute('data-reveal-stagger') || 60;
      [...p.children].forEach((c, i) => { if (!c.hasAttribute('data-reveal')) c.setAttribute('data-reveal', ''); c.style.setProperty('--reveal-delay', i * step + 'ms'); }); });
    (root || document).querySelectorAll('[data-reveal]:not(.in)').forEach((el) => io.observe(el));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => reveal()); else reveal();

  /* ---------- Typography: uppercase text styles ----------
     Figma styles with Case = Upper: Zarapkhana/Hero, Title, Statement (+ Mobile). Zarapkhana/Year is Upper too, but its font
     (BPG Banner QuadroSquare) has no Georgian capitals, so Figma draws it in normal letters and so do we.
     Georgian capitals are Mtavruli (U+1C90…). With <html lang="ka">, CSS text-transform: uppercase does NOT produce them
     (Chrome even turns Mtavruli back into Mkhedruli), so the text itself is converted here: Georgian → Mtavruli, Latin → capitals.
     Converted elements get data-caps and text-transform: none (tokens.css). Mark any other element with data-caps to do the same. */
  const UPPER = '.t-zk-hero, .t-zk-hero-mobile, .t-zk-title, .t-zk-title-mobile, .t-zk-statement, .t-zk-statement-mobile, [data-caps]';
  const toCaps = (t) => t.toUpperCase().replace(/[\u10D0-\u10FA\u10FD-\u10FF]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x0BC0)); // fallback for engines without Unicode 11 casing
  function caps(root) {
    const r = root && root.nodeType === 1 ? root : document.body; if (!r) return;
    const els = r.matches && r.matches(UPPER) ? [r, ...r.querySelectorAll(UPPER)] : [...r.querySelectorAll(UPPER)];
    els.forEach((el) => { el.setAttribute('data-caps', '');
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) { const u = toCaps(n.nodeValue); if (u !== n.nodeValue) n.nodeValue = u; } });
  }
  const capsInit = () => { caps(); new MutationObserver((ms) => ms.forEach((m) => {
      if (m.type === 'characterData') { const el = m.target.parentElement; if (el && el.closest(UPPER)) { const u = toCaps(m.target.nodeValue); if (u !== m.target.nodeValue) m.target.nodeValue = u; } }
      else if (m.type === 'attributes') { if (m.target.matches(UPPER) && !m.target.hasAttribute('data-caps')) caps(m.target); } // only newly-uppercase elements (pages toggle classes on scroll)
      else m.addedNodes.forEach((n) => { if (n.nodeType === 1) caps(n); else if (n.nodeType === 3 && n.parentElement && n.parentElement.closest(UPPER)) { const u = toCaps(n.nodeValue); if (u !== n.nodeValue) n.nodeValue = u; } });
    })).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', capsInit); else capsInit();

  window.Hubs = { toast, quickView, reveal, motion, caps, icon: ic, version: '1.1.0' };
})();
