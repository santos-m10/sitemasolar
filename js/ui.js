/* Interface: seções dos planetas, integração com a simulação, rolagem, parallax e controles. */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const todos = (s) => document.querySelectorAll(s);
  const reduz = SS.q.reduzido;
  let travado = 0;                       // evita que a rolagem automática dispare foco em planetas do caminho

  SS.porId = (id) => PLANETAS.find((p) => p.id === id);

  function marcar(id) {
    todos('.chip').forEach((c) => c.setAttribute('aria-selected', String(c.dataset.id === id)));
  }

  // Origens: 'scroll' (seção visível), 'cena' (clique no 3D) e 'chip' (botões). Só 'scroll' não rola a página.
  SS.selecionar = (id, origem = 'chip') => {
    const p = SS.porId(id);
    if (!p || (origem === 'scroll' && performance.now() < travado)) return;
    marcar(id);
    if (SS.cena) SS.cena.focar(id);
    if (origem !== 'scroll') {
      travado = performance.now() + 1300;
      $('#p-' + id).scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'center' });
    }
  };
  SS.limpar = () => { marcar(null); if (SS.cena) SS.cena.focar(null); };

  function dados(p) {
    return [['Distância do Sol', p.dist, 1], ['Diâmetro', p.diametro, 1], ['Temperatura média', p.temp, 1],
      ['Faixa de temperatura', p.faixa], ['Massa', p.massa], ['Rotação', p.rot], ['Período orbital', p.ano],
      ['Luas conhecidas', p.luas + (p.luas === '0' ? '' : ' (o número muda com novas descobertas)')]];
  }

  function montarRoteiro() {
    const raiz = $('#roteiro'), chips = $('#chips');
    PLANETAS.forEach((p, i) => {
      const s = document.createElement('article');
      s.id = 'p-' + p.id; s.className = 'planeta v' + (i % 4); s.dataset.foco = p.id;
      s.style.setProperty('--acento', p.cor[0]); s.style.setProperty('--acento2', p.cor[1]);
      const tam = SS.q.nivel === 'alto' ? 480 : 300;
      s.innerHTML = `
        <span class="marca-agua" aria-hidden="true">${p.nome}</span>
        <div class="foto reveal" data-par><canvas class="retrato" data-id="${p.id}" width="${tam}" height="${tam}" role="img" aria-label="Imagem de ${p.nome}"></canvas><span class="credito"></span></div>
        <div class="texto">
          <h2 class="reveal">${p.nome}</h2>
          <p class="resumo reveal" style="--i:1">${p.resumo}</p>
          <dl class="dados reveal" style="--i:2">${dados(p).map(([k, v, d]) => `<div class="dado${d ? ' destaque' : ''}"><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
          <h3 class="reveal">Atmosfera e composição</h3>
          <p class="reveal">${p.comp}. ${p.atm}</p>
          <h3 class="reveal">Curiosidades</h3>
          <ul class="reveal">${p.curiosidades.map((c) => `<li>${c}</li>`).join('')}</ul>
          <button class="ver reveal" type="button" data-id="${p.id}">Encontrar na simulação</button>
        </div>`;
      raiz.append(s);

      const ch = document.createElement('button');
      ch.type = 'button'; ch.className = 'chip'; ch.dataset.id = p.id; ch.textContent = p.nome;
      ch.setAttribute('role', 'tab'); ch.setAttribute('aria-selected', 'false');
      ch.style.setProperty('--acento', p.cor[0]);
      ch.addEventListener('click', () => SS.selecionar(p.id, 'chip'));
      chips.append(ch);
    });
    raiz.addEventListener('click', (e) => {
      const b = e.target.closest('.ver'); if (!b || !SS.cena) return;
      SS.cena.focar(b.dataset.id);
      const pal = $('#palco'); pal.classList.remove('pulsa'); void pal.offsetWidth; pal.classList.add('pulsa');
    });
  }

  // Retrato: foto real (se informada em data.js) ou globo gerado da textura local
  function retrato(cv) {
    const p = SS.porId(cv.dataset.id);
    SS.globo(cv, p);
    if (!p.foto) return;
    const img = new Image();
    img.className = 'retrato'; img.alt = 'Imagem de ' + p.nome;
    img.onload = () => { cv.replaceWith(img); const c = img.parentNode.querySelector('.credito'); if (c) c.textContent = p.credito; };
    img.src = p.foto;                    // se falhar, o globo permanece
  }

  function observadores() {
    const rev = new IntersectionObserver((l) => l.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('vis'); rev.unobserve(e.target); }
    }), { threshold: 0.15 });
    todos('.reveal').forEach((el) => reduz ? el.classList.add('vis') : rev.observe(el));

    const ret = new IntersectionObserver((l) => l.forEach((e) => {
      if (e.isIntersecting) { retrato(e.target); ret.unobserve(e.target); }
    }), { rootMargin: '400px' });
    todos('.retrato').forEach((cv) => ret.observe(cv));

    // A seção no meio da tela dirige a câmera da simulação
    const foco = new IntersectionObserver((l) => l.forEach((e) => {
      if (!e.isIntersecting) return;
      const id = e.target.dataset.foco;
      if (id) SS.selecionar(id, 'scroll'); else if (performance.now() >= travado) SS.limpar();
    }), { rootMargin: '-45% 0px -45% 0px' });
    todos('[data-foco]').forEach((el) => foco.observe(el));
  }

  function rolagem() {                   // parallax leve, só quando há capacidade e o usuário aceita movimento
    if (reduz || SS.q.nivel === 'baixo') return;
    const par = new Set();
    const io = new IntersectionObserver((l) => l.forEach((e) => (e.isIntersecting ? par.add(e.target) : par.delete(e.target))));
    todos('[data-par]').forEach((el) => io.observe(el));
    let pendente = false;
    const atualizar = () => {
      pendente = false;
      document.documentElement.style.setProperty('--rolagem', Math.min(scrollY, 1600));
      par.forEach((el) => { const r = el.getBoundingClientRect(); el.style.setProperty('--py', ((r.top + r.height / 2 - innerHeight / 2) * -0.07).toFixed(1) + 'px'); });
    };
    addEventListener('scroll', () => { if (!pendente) { pendente = true; requestAnimationFrame(atualizar); } }, { passive: true });
    atualizar();
  }

  SS.iniciarSite = () => {
    montarRoteiro();
    const sel = $('#qualidade');
    sel.value = SS.q.forcado ? SS.q.nivel : 'auto';
    sel.addEventListener('change', () => {
      try { sel.value === 'auto' ? localStorage.removeItem('ss-q') : localStorage.setItem('ss-q', sel.value); } catch (e) { /* ignora */ }
      location.href = location.pathname;
    });
    SS.globo($('#sol-hero'), { id: 'sol', cor: ['#ffb547', '#ff6a00'] }, { luz: false });
    try {
      SS.cena = SS.iniciar3D();
    } catch (err) {
      console.warn('Simulação 3D desativada:', err.message);
      $('#viagem').classList.add('sem3d');
    }
    observadores();
    rolagem();
  };
})();
