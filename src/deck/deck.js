// Slide deck: renders one slide at a time on a scaled stage,
// mounts/unmounts slide simulations, keyboard + hash navigation, outline.

import { renderMath, escapeHtml } from './markup.js';

// The stage is always 900 design px tall; its width follows the screen's aspect
// ratio, so 16:9 laptops, 16:10 laptops and 4:3 projectors are filled without bars.
// Layouts are grids, so a different width only reflows them horizontally.
const STAGE_H = 900;
const MIN_W = 1280; // narrowest layout the slides are checked at (4:3 projectors)
const MAX_W = 1760; // beyond this the stage is centred with side margins

/** University mark shown at the top right of every slide. */
const BRAND = `<div class="brand" aria-label="Universitas Gadjah Mada">
  <img src="assets/images/logo-ugm.png" alt=""><span>Universitas<br>Gadjah Mada</span></div>`;

export class Deck {
  /**
   * @param {object} o
   * @param {HTMLElement} o.stage
   * @param {HTMLElement} o.outline
   * @param {Array} o.sections  [{ number, title, slides: [{ subtitle?, layout?, body, mount? }] }]
   */
  constructor({ stage, outline, sections }) {
    this.stage = stage;
    this.outlineEl = outline;
    this.titles = new Map();
    for (const s of sections) if (!this.titles.has(s.number)) this.titles.set(s.number, s.title);
    this.pages = sections.flatMap((section) => section.slides.map((slide) => ({ section, slide })));
    this.index = -1;
    this.cleanup = null;

    window.addEventListener('resize', () => this.fit());
    window.addEventListener('keydown', (e) => this.onKey(e));
    window.addEventListener('hashchange', () => this.show(this.indexFromHash()));
    this.buildOutline(sections);
    this.bindTouch();
    this.fit();
    this.show(this.indexFromHash());
  }

  indexFromHash() {
    const n = Number.parseInt(location.hash.slice(1), 10);
    return Number.isFinite(n) ? Math.min(Math.max(n - 1, 0), this.pages.length - 1) : 0;
  }

  fit() {
    const aspect = window.innerWidth / window.innerHeight;
    const width = Math.round(Math.min(MAX_W, Math.max(MIN_W, STAGE_H * aspect)));
    const height = Math.max(STAGE_H, Math.round(width / aspect));
    const scale = Math.min(window.innerWidth / width, window.innerHeight / height);
    this.scale = scale;
    this.stage.style.width = `${width}px`;
    this.stage.style.height = `${height}px`;
    this.stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
    window.dispatchEvent(new CustomEvent('deck:scale', { detail: scale }));
  }

  go(delta) {
    this.show(this.index + delta);
  }

  show(index) {
    index = Math.min(Math.max(index, 0), this.pages.length - 1);
    if (index === this.index) return;
    this.cleanup?.();
    this.cleanup = null;
    this.index = index;
    if (location.hash !== `#${index + 1}`) history.replaceState(null, '', `#${index + 1}`);

    const { section, slide } = this.pages[index];
    try {
      this.stage.innerHTML = this.template(section, slide, index);
      renderMath(this.stage);
      const body = this.stage.querySelector('.slide__body');
      const dispose = slide.mount?.(body, { scale: () => this.scale });
      this.cleanup = typeof dispose === 'function' ? dispose : dispose?.dispose?.bind(dispose);
    } catch (error) {
      // One broken slide must not blank the whole talk: show the error in place.
      console.error(error);
      this.stage.innerHTML = `<article class="slide"><section class="slide__body">
        <p class="label">Slide ${index + 1} failed to load</p><pre class="small">${escapeHtml(error.stack || error)}</pre></section></article>`;
    }
    this.markOutline();
  }

  /** Titles of the parents of `number`; a slide may set `crumbsOf` (shorter trail) or `crumbs` (literal text). */
  crumbs(number) {
    const parts = number.split('.');
    const parents = parts.slice(0, -1).map((_, i) => parts.slice(0, i + 1).join('.'));
    return parents.map((n) => this.titles.get(n)).filter(Boolean).join('  ·  ');
  }

  template(section, slide, index) {
    const body = typeof slide.body === 'function' ? slide.body() : slide.body;
    const progress = ((index + 1) / this.pages.length) * 100;
    if (slide.layout === 'cover') {
      return `<article class="slide slide--cover">${BRAND}<section class="slide__body">${body}</section>
        ${this.foot(index, false)}<div class="progress" style="width:${progress}%"></div></article>`;
    }
    const title = slide.title ?? section.title;
    const subtitle = slide.subtitle ? `<small>${slide.subtitle}</small>` : '';
    return `<article class="slide slide--${slide.layout || 'text'}">${BRAND}
      <header class="slide__head">
        <div class="slide__num">${section.number}</div>
        <div class="slide__crumbs">${escapeHtml(slide.crumbs ?? this.crumbs(slide.crumbsOf ?? section.number)) || '&nbsp;'}</div>
        <h1 class="slide__title">${title}${subtitle}</h1>
      </header>
      <section class="slide__body">${body}</section>
      ${this.foot(index)}
      <div class="progress" style="width:${progress}%"></div>
    </article>`;
  }

  /** Footer: university motto above a rule (not on the cover-style slides) and the page number. */
  foot(index, motto = true) {
    return `<footer class="slide__foot${motto ? '' : ' slide__foot--plain'}"><span></span>
      <span class="motto">${motto ? 'Merakyat, Mandiri, Berkelanjutan | Inclusive, Self-Reliant, Sustainable' : ''}</span>
      <span class="page">${index + 1} / ${this.pages.length}</span></footer>`;
  }

  onKey(e) {
    if (e.target.closest?.('input, select, textarea')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const key = e.key;
    if (this.outlineEl.classList.contains('is-open') && key === 'Escape') return this.toggleOutline(false);
    if (['ArrowRight', 'PageDown', ' '].includes(key)) { e.preventDefault(); this.go(1); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(key)) { e.preventDefault(); this.go(-1); }
    else if (key === 'Home') this.show(0);
    else if (key === 'End') this.show(this.pages.length - 1);
    else if (key === 'o' || key === 'O') this.toggleOutline();
    else if (key === 'f' || key === 'F') {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen?.();
    }
  }

  /**
   * Phones and tablets: swipe left/right to change slide, plus on-screen buttons (shown only on touch screens).
   * A swipe that starts on an interactive control (slider, 3D view, button, menu) is left to that control.
   */
  bindTouch() {
    const IGNORE = 'input, select, textarea, button, canvas, a, .outline, .player, [data-noswipe]';
    let start = null;
    window.addEventListener('touchstart', (e) => {
      start = null;
      if (e.touches.length !== 1 || e.target.closest?.(IGNORE)) return;
      if (window.visualViewport && window.visualViewport.scale > 1.05) return; // zoomed in: let the user pan
      const t = e.touches[0];
      start = { x: t.clientX, y: t.clientY, time: Date.now() };
    }, { passive: true });
    window.addEventListener('touchend', (e) => {
      if (!start) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      const quick = Date.now() - start.time < 800;
      start = null;
      if (quick && Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) this.go(dx < 0 ? 1 : -1);
    }, { passive: true });

    const nav = document.createElement('div');
    nav.className = 'touch-nav';
    nav.innerHTML = `<button type="button" data-go="-1" aria-label="Previous slide">‹</button>
      <button type="button" data-menu aria-label="Contents">☰</button>
      <button type="button" data-go="1" aria-label="Next slide">›</button>`;
    nav.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-menu')) this.toggleOutline();
      else this.go(Number(b.dataset.go));
    });
    document.body.append(nav);
  }

  buildOutline(sections) {
    const first = new Map();
    this.pages.forEach(({ section }, i) => { if (!first.has(section.number)) first.set(section.number, i); });
    const rows = [...first].map(([number, page]) => {
      const depth = number.split('.').length;
      return `<li class="depth-${depth}" data-number="${number}"><button data-page="${page}">
        <span class="o-num">${number}</span><span class="o-title">${this.titles.get(number)}</span>
        <span class="o-page">${page + 1}</span></button></li>`;
    });
    this.outlineEl.innerHTML = `<div class="outline__inner"><h2>Contents</h2>
      <p>Click (or tap) to jump. Press <kbd>O</kbd> or <kbd>Esc</kbd> to close.</p><ol>${rows.join('')}</ol></div>`;
    this.outlineEl.addEventListener('click', (e) => {
      const button = e.target.closest('button[data-page]');
      if (button) { this.show(Number(button.dataset.page)); this.toggleOutline(false); }
      else if (e.target === this.outlineEl) this.toggleOutline(false);
    });
  }

  markOutline() {
    const current = this.pages[this.index].section.number;
    for (const li of this.outlineEl.querySelectorAll('li')) {
      li.classList.toggle('is-current', li.dataset.number === current);
    }
  }

  toggleOutline(open = !this.outlineEl.classList.contains('is-open')) {
    this.outlineEl.classList.toggle('is-open', open);
  }
}
