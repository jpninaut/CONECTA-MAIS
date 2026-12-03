/* =========================================================
   Conecta+ | common.js
   Recursos compartilhados por todas as páginas:
   preferências (tema, fonte, contraste...), painel de acessibilidade,
   cursor personalizado e efeitos de rolagem.
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Armazenamento seguro (pode falhar em modo privado) ---------- */
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
      catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); return true; }
      catch (e) { return false; }
    }
  };

  /* ---------- Preferências ---------- */
  const PREFS_KEY = 'conecta:prefs';
  const FONT_LABELS = ['100%', '112%', '125%', '150%'];
  const defaults = { theme: 'auto', font: 0, contrast: false, links: false, motion: 'auto', spacing: false, easyfont: false, cursor: true };
  const root = document.documentElement;
  const mqDark = matchMedia('(prefers-color-scheme: dark)');
  const mqMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const mqFine = matchMedia('(hover: hover) and (pointer: fine)');
  let prefs = Object.assign({}, defaults, store.get(PREFS_KEY, {}));

  const reducedMotion = () => prefs.motion === 'reduce' || mqMotion.matches;
  const effectiveTheme = () => (prefs.theme === 'auto' ? (mqDark.matches ? 'dark' : 'light') : prefs.theme);

  function setPref(key, value) {
    prefs[key] = value;
    store.set(PREFS_KEY, prefs);
    apply();
  }

  function apply() {
    const theme = effectiveTheme();
    root.setAttribute('data-bs-theme', theme);
    root.dataset.font = String(prefs.font);
    root.dataset.contrast = prefs.contrast ? 'high' : 'normal';
    root.dataset.links = prefs.links ? 'on' : 'off';
    root.dataset.spacing = prefs.spacing ? 'on' : 'off';
    root.dataset.easyfont = prefs.easyfont ? 'on' : 'off';
    root.dataset.motion = reducedMotion() ? 'reduce' : 'full';
    root.dataset.cursor = prefs.cursor && mqFine.matches && !reducedMotion() ? 'on' : 'off';

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0F1913' : '#236B4A');

    document.querySelectorAll('[data-theme-toggle]').forEach(btn => btn.setAttribute('aria-pressed', String(theme === 'dark')));
    syncPanel();
    document.dispatchEvent(new CustomEvent('conecta:prefschange', { detail: { prefs, reducedMotion: reducedMotion() } }));
  }

  /* ---------- Painel de acessibilidade (gerado por JavaScript) ---------- */
  function buildPanel() {
    if (document.getElementById('a11yPanel')) return;
    const panel = document.createElement('div');
    panel.className = 'offcanvas offcanvas-end';
    panel.id = 'a11yPanel';
    panel.tabIndex = -1;
    panel.setAttribute('aria-labelledby', 'a11yTitle');
    panel.innerHTML = `
      <div class="offcanvas-header">
        <h2 class="h5 mb-0" id="a11yTitle">Acessibilidade</h2>
        <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Fechar painel de acessibilidade"></button>
      </div>
      <div class="offcanvas-body">
        <p class="small text-secondary">Suas escolhas ficam salvas somente neste navegador.</p>
        <fieldset class="a11y-group border-0">
          <legend class="h3 fs-6 fw-bold">Tema</legend>
          <div class="d-flex flex-wrap gap-2" role="group" aria-label="Tema da página">
            <input class="btn-check" type="radio" name="a11yTheme" id="themeAuto" value="auto"><label class="btn btn-outline-conecta" for="themeAuto">Automático</label>
            <input class="btn-check" type="radio" name="a11yTheme" id="themeLight" value="light"><label class="btn btn-outline-conecta" for="themeLight">Claro</label>
            <input class="btn-check" type="radio" name="a11yTheme" id="themeDark" value="dark"><label class="btn btn-outline-conecta" for="themeDark">Escuro</label>
          </div>
        </fieldset>
        <div class="a11y-group">
          <h3>Tamanho da fonte</h3>
          <div class="d-flex align-items-center gap-2 flex-wrap">
            <button class="btn btn-outline-conecta" type="button" id="fontDown" aria-label="Diminuir fonte">A−</button>
            <button class="btn btn-outline-conecta" type="button" id="fontReset" aria-label="Fonte padrão">A</button>
            <button class="btn btn-outline-conecta" type="button" id="fontUp" aria-label="Aumentar fonte">A+</button>
            <span class="a11y-status" id="fontStatus" role="status" aria-live="polite"></span>
          </div>
        </div>
        <div class="a11y-group">
          <h3>Leitura e contraste</h3>
          <div class="form-check form-switch mb-2"><input class="form-check-input" type="checkbox" role="switch" id="optContrast"><label class="form-check-label" for="optContrast">Alto contraste</label></div>
          <div class="form-check form-switch mb-2"><input class="form-check-input" type="checkbox" role="switch" id="optLinks"><label class="form-check-label" for="optLinks">Sublinhar todos os links</label></div>
          <div class="form-check form-switch mb-2"><input class="form-check-input" type="checkbox" role="switch" id="optSpacing"><label class="form-check-label" for="optSpacing">Aumentar espaçamento do texto</label></div>
          <div class="form-check form-switch"><input class="form-check-input" type="checkbox" role="switch" id="optEasyFont"><label class="form-check-label" for="optEasyFont">Fonte de leitura fácil (Verdana)</label></div>
        </div>
        <div class="a11y-group">
          <h3>Movimento e cursor</h3>
          <div class="form-check form-switch mb-2"><input class="form-check-input" type="checkbox" role="switch" id="optMotion"><label class="form-check-label" for="optMotion">Reduzir animações</label></div>
          <div class="form-check form-switch"><input class="form-check-input" type="checkbox" role="switch" id="optCursor"><label class="form-check-label" for="optCursor">Cursor personalizado (apenas com mouse)</label></div>
        </div>
        <button type="button" class="btn btn-conecta w-100 mt-3" id="a11yReset">Restaurar padrão</button>
      </div>`;
    document.body.appendChild(panel);

    panel.querySelectorAll('input[name="a11yTheme"]').forEach(r => r.addEventListener('change', () => setPref('theme', r.value)));
    panel.querySelector('#fontDown').addEventListener('click', () => setPref('font', Math.max(0, prefs.font - 1)));
    panel.querySelector('#fontUp').addEventListener('click', () => setPref('font', Math.min(FONT_LABELS.length - 1, prefs.font + 1)));
    panel.querySelector('#fontReset').addEventListener('click', () => setPref('font', 0));
    panel.querySelector('#optContrast').addEventListener('change', e => setPref('contrast', e.target.checked));
    panel.querySelector('#optLinks').addEventListener('change', e => setPref('links', e.target.checked));
    panel.querySelector('#optSpacing').addEventListener('change', e => setPref('spacing', e.target.checked));
    panel.querySelector('#optEasyFont').addEventListener('change', e => setPref('easyfont', e.target.checked));
    panel.querySelector('#optMotion').addEventListener('change', e => setPref('motion', e.target.checked ? 'reduce' : 'auto'));
    panel.querySelector('#optCursor').addEventListener('change', e => setPref('cursor', e.target.checked));
    panel.querySelector('#a11yReset').addEventListener('click', () => { prefs = Object.assign({}, defaults); store.set(PREFS_KEY, prefs); apply(); });
  }

  function syncPanel() {
    const panel = document.getElementById('a11yPanel');
    if (!panel) return;
    panel.querySelectorAll('input[name="a11yTheme"]').forEach(r => { r.checked = r.value === prefs.theme; });
    panel.querySelector('#optContrast').checked = prefs.contrast;
    panel.querySelector('#optLinks').checked = prefs.links;
    panel.querySelector('#optSpacing').checked = prefs.spacing;
    panel.querySelector('#optEasyFont').checked = prefs.easyfont;
    panel.querySelector('#optMotion').checked = reducedMotion();
    panel.querySelector('#optMotion').disabled = mqMotion.matches; // o sistema já pede menos movimento
    panel.querySelector('#optCursor').checked = prefs.cursor;
    panel.querySelector('#optCursor').disabled = !mqFine.matches;
    panel.querySelector('#fontDown').disabled = prefs.font === 0;
    panel.querySelector('#fontUp').disabled = prefs.font === FONT_LABELS.length - 1;
    panel.querySelector('#fontStatus').textContent = 'Tamanho atual: ' + FONT_LABELS[prefs.font];
  }

  /* ---------- Cursor personalizado ---------- */
  let dot, ring, mx = 0, my = 0, rx = 0, ry = 0, rafId = 0;
  const INTERACTIVE = 'a, button, [role="button"], select, summary, label[for], .form-check-input, .project-card';
  const TEXTFIELD = 'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea';

  function buildCursor() {
    dot = document.createElement('div'); dot.className = 'cursor-dot'; dot.setAttribute('aria-hidden', 'true');
    ring = document.createElement('div'); ring.className = 'cursor-ring'; ring.setAttribute('aria-hidden', 'true');
    document.body.append(ring, dot);
    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      document.body.classList.remove('cursor-away');
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      const t = e.target instanceof Element ? e.target : null;
      ring.classList.toggle('is-text', !!(t && t.closest(TEXTFIELD)));
      ring.classList.toggle('is-active', !!(t && t.closest(INTERACTIVE)));
      if (!rafId && root.dataset.cursor === 'on') rafId = requestAnimationFrame(followCursor);
    }, { passive: true });
    document.addEventListener('mousedown', () => ring.classList.add('is-down'));
    document.addEventListener('mouseup', () => ring.classList.remove('is-down'));
    document.documentElement.addEventListener('mouseleave', () => document.body.classList.add('cursor-away'));
  }

  function followCursor() {
    rx += (mx - rx) * 0.2;
    ry += (my - ry) * 0.2;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    if (root.dataset.cursor === 'on' && (Math.abs(mx - rx) > 0.1 || Math.abs(my - ry) > 0.1)) {
      rafId = requestAnimationFrame(followCursor);
    } else {
      rafId = 0;
    }
  }

  /* ---------- Efeitos de rolagem ---------- */
  function setupScroll() {
    const bar = document.getElementById('scrollProgress');
    const header = document.getElementById('siteHeader');
    const top = document.createElement('button');
    top.type = 'button'; top.className = 'to-top'; top.setAttribute('aria-label', 'Voltar ao topo da página');
    top.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-up"/></svg>';
    document.body.appendChild(top);
    top.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
      const main = document.getElementById('main');
      if (main) main.focus({ preventScroll: true });
    });

    let ticking = false;
    function update() {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0).toFixed(4) + ')';
      if (header) header.classList.toggle('is-scrolled', y > 8);
      top.classList.toggle('is-visible', y > 600);
      root.style.setProperty('--parallax', reducedMotion() ? '0px' : (Math.min(y, 900) * 0.12).toFixed(1) + 'px');
      ticking = false;
    }
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();

    // Aparição dos blocos ao entrar na tela
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { items.forEach(el => el.classList.add('is-visible')); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(el => io.observe(el));
  }

  /* ---------- Inicialização ---------- */
  function init() {
    buildPanel();
    buildCursor();
    document.querySelectorAll('[data-theme-toggle]').forEach(btn =>
      btn.addEventListener('click', () => setPref('theme', effectiveTheme() === 'dark' ? 'light' : 'dark')));
    const year = document.getElementById('currentYear');
    if (year) year.textContent = new Date().getFullYear();
    apply();
    setupScroll();
    [mqDark, mqMotion, mqFine].forEach(mq => (mq.addEventListener ? mq.addEventListener('change', apply) : mq.addListener(apply)));
  }

  window.Conecta = { store, getPrefs: () => Object.assign({}, prefs), reducedMotion };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
