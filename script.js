/* =========================================================
   Conecta+ | script.js (página inicial)
   Projetos, filtros, favoritos, modal, carrossel, formulário,
   contadores e menu ativo. Depende de common.js e do Bootstrap.
   ========================================================= */
(function () {
  'use strict';

  const projects = [
    { id: 'leitura', name: 'Leitura para Todos', category: 'Educação', location: 'Ceilândia', availability: 'Fins de semana', hours: '3 h por semana', icon: '📚', description: 'Rodas de leitura e apoio escolar para crianças da comunidade.', organization: 'Instituto Caminhos da Leitura (fictício)', requirements: 'Gostar de leitura e trabalhar em equipe; experiência não obrigatória.', objectives: 'Realizar encontros de leitura, apoiar atividades educativas e incentivar a aprendizagem.', volunteers: 24 },
    { id: 'horta', name: 'Horta Viva', category: 'Meio ambiente', location: 'Asa Norte', availability: 'Fins de semana', hours: '4 h por semana', icon: '🌱', description: 'Cuide de uma horta comunitária e aprenda sobre cultivo sustentável.', organization: 'Coletivo Verde do Bairro (fictício)', requirements: 'Roupas confortáveis e disposição para seguir orientações; não é necessário saber plantar.', objectives: 'Cuidar dos canteiros, apoiar oficinas ambientais e estimular práticas sustentáveis.', volunteers: 18 },
    { id: 'patinhas', name: 'Patinhas Acolhidas', category: 'Proteção animal', location: 'Taguatinga', availability: 'Flexível', hours: '2 h por semana', icon: '🐾', description: 'Ajude no cuidado, na divulgação e na busca por lares responsáveis.', organization: 'Rede Patas Felizes (fictícia)', requirements: 'Responsabilidade, respeito aos animais e cumprimento das orientações da equipe.', objectives: 'Apoiar campanhas, organizar doações e divulgar adoção responsável.', volunteers: 31 },
    { id: 'acolhimento', name: 'Rede de Acolhimento', category: 'Inclusão social', location: 'Asa Sul', availability: 'Dias úteis', hours: '3 h por semana', icon: '🤝', description: 'Organize doações e fortaleça a rede de apoio a famílias.', organization: 'Associação Laços de Apoio (fictícia)', requirements: 'Empatia, discrição e respeito à privacidade das famílias atendidas.', objectives: 'Separar doações, apoiar campanhas solidárias e colaborar com ações comunitárias.', volunteers: 16 },
    { id: 'digital', name: 'Conexão Digital', category: 'Tecnologia', location: 'Online', availability: 'Online', hours: '2 h por semana', icon: '💻', description: 'Ensine habilidades digitais básicas e ajude pessoas a navegar com segurança.', organization: 'Laboratório Comunidade Conectada (fictício)', requirements: 'Conhecimentos básicos de tecnologia, paciência e acesso à internet.', objectives: 'Preparar orientações simples e ensinar práticas seguras de uso da tecnologia.', volunteers: 42 },
    { id: 'bairro', name: 'Bairro em Movimento', category: 'Comunidade', location: 'Asa Norte', availability: 'Flexível', hours: '4 h por mês', icon: '🏡', description: 'Organize mutirões para revitalizar praças e aproximar vizinhos.', organization: 'Movimento Vizinhança Viva (fictício)', requirements: 'Disposição para colaborar e seguir orientações de segurança.', objectives: 'Planejar mutirões, apoiar atividades culturais e divulgar ações locais.', volunteers: 12 }
  ];

  const byId = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = value => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const place = p => (p.location === 'Online' ? 'Online' : p.location + ', DF');
  const motionBehavior = () => (Conecta.reducedMotion() ? 'auto' : 'smooth');

  let selectedProject = null;
  let counterStarted = false;
  let favorites = new Set(Conecta.store.get('conecta:favs', []));

  /* ---------- Cards de projeto ---------- */
  function renderProjects() {
    const grid = byId('projectGrid');
    grid.innerHTML = '';
    projects.forEach((p, i) => {
      const article = document.createElement('article');
      article.className = 'col-sm-6 col-lg-4 project-item reveal';
      article.style.setProperty('--i', i % 3);
      article.dataset.id = p.id;
      article.innerHTML = `
        <div class="project-card">
          <div class="project-art art-${i}" role="img" aria-label="Ilustração de ${esc(p.category)}"><span aria-hidden="true">${p.icon}</span><small>${esc(p.category)}</small></div>
          <div class="card-body">
            <div class="d-flex flex-wrap justify-content-between gap-2 mb-2"><span class="badge badge-soft">${esc(p.category)}</span><span class="project-meta">${esc(p.availability)}</span></div>
            <h3>${esc(p.name)}</h3>
            <p>${esc(p.description)}</p>
            <div class="project-meta mb-3">${esc(place(p))} · ${p.volunteers} voluntários</div>
            <div class="project-footer">
              <button class="fav-btn" type="button" data-fav="${p.id}" aria-pressed="false" aria-label="Favoritar ${esc(p.name)}"><svg class="icon" aria-hidden="true"><use href="#i-heart"/></svg></button>
              <button class="btn btn-conecta detail-btn" type="button" data-id="${p.id}">Ver detalhes</button>
            </div>
          </div>
        </div>`;
      grid.appendChild(article);
    });

    const select = byId('chosenProject');
    projects.forEach(p => { const o = document.createElement('option'); o.value = p.name; o.textContent = p.name; select.appendChild(o); });

    grid.addEventListener('click', e => {
      const fav = e.target.closest('[data-fav]');
      if (fav) return toggleFavorite(fav.dataset.fav, fav);
      const btn = e.target.closest('.detail-btn');
      if (btn) openDetails(btn.dataset.id);
    });
    syncFavorites();
    observeReveal(grid.querySelectorAll('.reveal'));
  }

  function observeReveal(nodes) {
    if (!('IntersectionObserver' in window)) { nodes.forEach(n => n.classList.add('is-visible')); return; }
    const io = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } }), { threshold: 0.12 });
    nodes.forEach(n => io.observe(n));
  }

  /* ---------- Favoritos (somente os ids, salvos neste navegador) ---------- */
  function toggleFavorite(id, button) {
    if (favorites.has(id)) favorites.delete(id); else favorites.add(id);
    Conecta.store.set('conecta:favs', [...favorites]);
    button.classList.remove('pop'); void button.offsetWidth; button.classList.add('pop');
    syncFavorites();
    if (byId('onlyFavorites').checked) applyFilters();
  }
  function syncFavorites() {
    document.querySelectorAll('[data-fav]').forEach(btn => {
      const on = favorites.has(btn.dataset.fav);
      const p = projects.find(x => x.id === btn.dataset.fav);
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', (on ? 'Remover dos favoritos: ' : 'Favoritar ') + p.name);
    });
    byId('favCount').textContent = favorites.size;
  }

  /* ---------- Filtros e ordenação ---------- */
  function applyFilters(e) {
    if (e) e.preventDefault();
    const q = norm(byId('searchInput').value);
    const cat = byId('categoryFilter').value;
    const loc = byId('locationFilter').value;
    const av = byId('availabilityFilter').value;
    const sort = byId('sortSelect').value;
    const onlyFav = byId('onlyFavorites').checked;
    let count = 0;

    const order = projects.map(p => p.id);
    if (sort === 'name') order.sort((a, b) => projects.find(p => p.id === a).name.localeCompare(projects.find(p => p.id === b).name, 'pt-BR'));
    if (sort === 'volunteers') order.sort((a, b) => projects.find(p => p.id === b).volunteers - projects.find(p => p.id === a).volunteers);

    document.querySelectorAll('.project-item').forEach(card => {
      const p = projects.find(x => x.id === card.dataset.id);
      const show = (!q || norm(`${p.name} ${p.description} ${p.category} ${p.location}`).includes(q))
        && (!cat || p.category === cat) && (!loc || p.location === loc) && (!av || p.availability === av)
        && (!onlyFav || favorites.has(p.id));
      card.hidden = !show;
      card.style.order = order.indexOf(p.id);
      if (show) count++;
    });
    byId('resultCount').textContent = `${count} ${count === 1 ? 'projeto' : 'projetos'}`;
    byId('emptyState').hidden = count !== 0;
  }

  function clearFilters() {
    byId('filterForm').reset();
    applyFilters();
    byId('searchInput').focus();
  }

  /* ---------- Modal de detalhes ---------- */
  function openDetails(id) {
    const p = projects.find(x => x.id === id);
    if (!p) return;
    selectedProject = p;
    byId('modalIcon').textContent = p.icon;
    byId('modalCategory').textContent = p.category;
    byId('modalTitle').textContent = p.name;
    byId('modalDescription').textContent = p.description;
    byId('modalOrganization').textContent = p.organization;
    byId('modalLocation').textContent = place(p);
    byId('modalAvailability').textContent = p.availability;
    byId('modalHours').textContent = p.hours;
    byId('modalRequirements').textContent = p.requirements;
    byId('modalObjectives').textContent = p.objectives;
    bootstrap.Modal.getOrCreateInstance(byId('projectModal')).show();
  }

  function chooseProject() {
    if (!selectedProject) return;
    byId('chosenProject').value = selectedProject.name;
    byId('interestArea').value = selectedProject.category;
    ['chosenProject', 'interestArea'].forEach(id => validate(rules.find(r => r.id === id)));
    const modalEl = byId('projectModal');
    modalEl.addEventListener('hidden.bs.modal', function goToForm() {
      modalEl.removeEventListener('hidden.bs.modal', goToForm);
      byId('participar').scrollIntoView({ behavior: motionBehavior() });
      setTimeout(() => byId('fullName').focus({ preventScroll: true }), Conecta.reducedMotion() ? 0 : 500);
    });
    bootstrap.Modal.getOrCreateInstance(modalEl).hide();
    showFeedback(`Projeto "${selectedProject.name}" selecionado. Complete os campos para testar a demonstração.`, false);
  }

  /* ---------- Formulário ---------- */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_RE = /^\(?\d{2}\)?\s?9?\d{4}-?\d{4}$/;
  const rules = [
    { id: 'fullName', error: 'nameError', label: 'Nome completo', message: 'Informe nome e sobrenome.', valid: v => v.trim().split(/\s+/).filter(w => w.length > 1).length >= 2 },
    { id: 'email', error: 'emailError', label: 'E-mail', message: 'Informe um e-mail válido, como nome@exemplo.com.', valid: v => EMAIL_RE.test(v.trim()) },
    { id: 'phone', error: 'phoneError', label: 'Telefone', message: 'Use o formato (61) 91234-5678.', valid: v => v.trim() === '' || PHONE_RE.test(v.trim()) },
    { id: 'chosenProject', error: 'projectError', label: 'Projeto escolhido', message: 'Selecione um projeto.', valid: v => v !== '' },
    { id: 'interestArea', error: 'areaError', label: 'Área de interesse', message: 'Selecione uma área de interesse.', valid: v => v !== '' },
    { id: 'availability', error: 'availabilityError', label: 'Disponibilidade', message: 'Selecione sua disponibilidade.', valid: v => v !== '' },
    { id: 'consent', error: 'consentError', label: 'Confirmação', message: 'Marque a confirmação para continuar.', valid: (v, el) => el.checked }
  ];

  function validate(rule) {
    const field = byId(rule.id);
    const valid = rule.valid(field.value, field);
    field.setAttribute('aria-invalid', String(!valid));
    byId(rule.error).textContent = valid ? '' : rule.message;
    return valid;
  }

  function showFeedback(message, isError) {
    const box = byId('formFeedback');
    box.textContent = message;
    box.classList.toggle('error', !!isError);
    box.hidden = false;
  }

  function showErrorSummary(invalid) {
    const box = byId('errorSummary');
    box.innerHTML = `<strong>Revise ${invalid.length === 1 ? '1 campo' : invalid.length + ' campos'} antes de continuar:</strong><ul>${invalid.map(r => `<li><a href="#${r.id}">${esc(r.label)}: ${esc(r.message)}</a></li>`).join('')}</ul>`;
    box.hidden = false;
    box.focus();
  }

  function submitForm(e) {
    e.preventDefault();
    byId('formFeedback').hidden = true;
    const invalid = rules.filter(r => !validate(r));
    if (invalid.length) { showErrorSummary(invalid); return; }
    byId('errorSummary').hidden = true;
    const first = byId('fullName').value.trim().split(/\s+/)[0];
    showFeedback(`Tudo certo, ${first}! A demonstração foi validada para "${byId('chosenProject').value}". Nenhuma inscrição foi enviada ou salva.`, false);
    byId('formFeedback').focus();
  }

  function maskPhone(e) {
    const d = e.target.value.replace(/\D/g, '').slice(0, 11);
    let out = d;
    if (d.length > 2) {
      const cut = d.length > 10 ? 7 : 6; // celular (11 dígitos) ou fixo (10 dígitos)
      out = `(${d.slice(0, 2)}) ${d.slice(2, cut)}` + (d.length > cut ? `-${d.slice(cut)}` : '');
    }
    e.target.value = out;
  }

  /* ---------- Contadores animados ---------- */
  function startCounters() {
    if (counterStarted) return;
    counterStarted = true;
    document.querySelectorAll('[data-target]').forEach(el => {
      const target = Number(el.dataset.target);
      if (Conecta.reducedMotion()) { el.textContent = target.toLocaleString('pt-BR'); return; }
      const start = performance.now(), duration = 1200;
      (function tick(now) {
        const p = Math.min((now - start) / duration, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString('pt-BR');
        if (p < 1) requestAnimationFrame(tick);
      })(start);
    });
  }

  /* ---------- Carrossel ---------- */
  function setupCarousel() {
    const el = byId('storyCarousel');
    const toggle = byId('carouselToggle');
    const carousel = bootstrap.Carousel.getOrCreateInstance(el, { interval: 6500, ride: false, pause: 'hover', touch: true, keyboard: true, wrap: true });
    let playing = false;

    function setPlaying(on, announce) {
      playing = on;
      if (on) carousel.cycle(); else carousel.pause();
      el.setAttribute('aria-live', on ? 'off' : 'polite');
      toggle.setAttribute('aria-pressed', String(!on));
      toggle.querySelector('span').textContent = on ? 'Pausar' : 'Reproduzir';
      toggle.querySelector('use').setAttribute('href', on ? '#i-pause' : '#i-play');
    }
    toggle.addEventListener('click', () => setPlaying(!playing));
    // Pausa quando o foco está dentro do carrossel (WCAG 2.2.2)
    el.addEventListener('focusin', () => { if (playing) carousel.pause(); });
    el.addEventListener('focusout', () => { if (playing) carousel.cycle(); });
    document.addEventListener('conecta:prefschange', ev => { if (ev.detail.reducedMotion && playing) setPlaying(false); });
    setPlaying(!Conecta.reducedMotion());

    document.querySelectorAll('[data-open-project]').forEach(btn => btn.addEventListener('click', () => openDetails(btn.dataset.openProject)));
  }

  /* ---------- Política e termos (modal) ---------- */
  const LEGAL = {
    privacy: { title: 'Política de privacidade', html: '<p>Esta é uma demonstração acadêmica. O Conecta+ não coleta, envia nem armazena dados pessoais em servidores.</p><p>Neste navegador são guardadas apenas suas preferências de acessibilidade e os projetos que você marcou como favoritos. Esses dados ficam no seu aparelho e podem ser apagados limpando os dados do site.</p><p>Esta página não substitui uma política de privacidade real.</p>' },
    terms: { title: 'Termos de uso', html: '<p>O conteúdo deste site (projetos, organizações, depoimentos e números) é fictício e serve apenas para fins educacionais.</p><p>Nenhuma inscrição é feita por meio do formulário. Para participar de um projeto real, procure os canais oficiais da organização.</p><p>Esta página não possui termos de serviço operacionais.</p>' }
  };
  function setupLegal() {
    document.querySelectorAll('[data-legal]').forEach(a => a.addEventListener('click', () => {
      const d = LEGAL[a.dataset.legal];
      byId('legalTitle').textContent = d.title;
      byId('legalBody').innerHTML = d.html;
    }));
  }

  /* ---------- Inicialização ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    renderProjects();
    byId('filterForm').addEventListener('submit', applyFilters);
    ['categoryFilter', 'locationFilter', 'availabilityFilter', 'sortSelect', 'onlyFavorites'].forEach(id => byId(id).addEventListener('change', applyFilters));
    byId('searchInput').addEventListener('input', applyFilters);
    byId('clearFilters').addEventListener('click', clearFilters);
    byId('emptyClear').addEventListener('click', clearFilters);
    byId('modalInterest').addEventListener('click', chooseProject);

    // Validação: ao sair do campo e, depois do primeiro erro, a cada digitação
    rules.forEach(r => {
      const f = byId(r.id);
      f.addEventListener('blur', () => { if (f.value !== '' || f.getAttribute('aria-invalid') === 'true') validate(r); });
      const recheck = () => { if (f.getAttribute('aria-invalid') === 'true') validate(r); };
      f.addEventListener('input', recheck);
      f.addEventListener('change', recheck);
    });
    byId('phone').addEventListener('input', maskPhone);
    byId('message').addEventListener('input', e => { byId('messageCount').textContent = `${e.target.value.length} de 300 caracteres`; });
    byId('participationForm').addEventListener('submit', submitForm);
    byId('errorSummary').addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (a) { e.preventDefault(); byId(a.getAttribute('href').slice(1)).focus(); }
    });

    setupCarousel();
    setupLegal();

    const impact = byId('impacto');
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(entries => { if (entries.some(en => en.isIntersecting)) { startCounters(); obs.disconnect(); } }, { threshold: 0.25 });
      obs.observe(impact);
    } else startCounters();

    // Menu: destaca a seção visível
    new bootstrap.ScrollSpy(document.body, { target: '#navMenu', rootMargin: '-90px 0px -55% 0px', smoothScroll: false });
    // Fecha o menu recolhido ao escolher um link (celular)
    document.querySelectorAll('#navMenu a[href^="#"]').forEach(a => a.addEventListener('click', () => {
      const c = byId('navbarContent');
      if (c.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(c).hide();
    }));
  });
})();
