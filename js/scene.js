/* Cena 3D (Three.js): Sol, planetas, órbitas, atmosferas, cinturão de asteroides e câmera.
 * Expõe SS.iniciar3D(), que retorna { focar(id|null) }. A qualidade vem de SS.q (core.js). */
(() => {
  'use strict';
  const $ = (sel) => document.querySelector(sel);

  SS.iniciar3D = function () {
    const T = window.THREE;
    const host = $('#palco'), canvas = $('#cena');
    if (!T) throw new Error('Three.js indisponível');

    // Qualidade (pixels, antialias, sombras...) definida por SS.q
        const renderer = new T.WebGLRenderer({ canvas, antialias: SS.q.nivel === 'alto', alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, SS.q.pr));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.shadowMap.enabled = SS.q.sombras;

    const cena = new T.Scene();
    const camera = new T.PerspectiveCamera(45, 1, 0.1, 1000);

    // ---------- Texturas: arquivos locais com alternativa procedural ----------
    const pasta = 'assets/textures/' + SS.q.tex;
    const aniso = SS.q.nivel === 'alto' ? Math.min(4, renderer.capabilities.getMaxAnisotropy()) : 1;
    const carregador = new T.TextureLoader();
    function carregar(arquivo, aplicar, cor = true) {
      carregador.load(pasta + arquivo, (t) => {
        if (cor) t.encoding = T.sRGBEncoding;
        t.anisotropy = aniso;
        aplicar(t);
      }, undefined, () => console.warn('Textura indisponível, usando alternativa:', arquivo));
    }
    // Alternativa: textura desenhada em canvas (listras para gigantes gasosos, manchas para rochosos)
    function proceduralTex(c1, c2, bandas) {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
      const g = cv.getContext('2d');
      const grad = g.createLinearGradient(0, 0, 0, 128);
      grad.addColorStop(0, c2); grad.addColorStop(0.5, c1); grad.addColorStop(1, c2);
      g.fillStyle = bandas ? grad : c1; g.fillRect(0, 0, 256, 128);
      for (let i = 0; i < (bandas ? 40 : 260); i++) {
        g.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,.14)' : 'rgba(255,255,255,.1)';
        const y = Math.random() * 128, h = 2 + Math.random() * (bandas ? 7 : 9);
        if (bandas) g.fillRect(0, y, 256, h); else { g.beginPath(); g.arc(Math.random() * 256, y, h, 0, 6.283); g.fill(); }
      }
      const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return t;
    }
    function proceduralAneis() {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 4;
      const g = cv.getContext('2d');
      for (let x = 0; x < 256; x++) { const v = 90 + Math.random() * 165; g.fillStyle = `rgb(${v},${v * 0.9},${v * 0.7})`; g.fillRect(x, 0, 1, 4); }
      return new T.CanvasTexture(cv);
    }
    function texturaBrilho() {
      const cv = document.createElement('canvas'); cv.width = cv.height = 128;
      const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,220,140,1)'); gr.addColorStop(0.25, 'rgba(255,170,60,.55)'); gr.addColorStop(1, 'rgba(255,120,20,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      return new T.CanvasTexture(cv);
    }

    // ---------- Rótulos HTML projetados sobre os corpos (identificação) ----------
    let larg = 1, alt = 1;
    const rotulos = [], v3 = new T.Vector3();
    function criarRotulo(nome, obj) {
      const el = document.createElement('span');
      el.className = 'rotulo'; el.textContent = nome;
      host.append(el); rotulos.push({ el, obj });
    }

    // ---------- Sol: textura, brilho e luz ----------
    const matSol = new T.MeshBasicMaterial({ map: proceduralTex('#ffb547', '#ff6a00', false) });
    const sol = new T.Mesh(new T.SphereGeometry(6, 48, 48), matSol);
    carregar('sol.jpg', (t) => { if (fluxo) { fluxo.material.map = t; fluxo.material.needsUpdate = true; } matSol.map.dispose(); matSol.map = t; matSol.needsUpdate = true; });
    const brilho = new T.Sprite(new T.SpriteMaterial({ map: texturaBrilho(), blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
    brilho.scale.set(36, 36, 1);
    const luz = new T.PointLight(0xfff2dc, 2.1, 0, 0);
    if (SS.q.sombras) {                   // sombras só em dispositivos capazes
      luz.castShadow = true;
      luz.shadow.mapSize.set(1024, 1024);
      luz.shadow.camera.near = 4; luz.shadow.camera.far = 230;
      luz.shadow.bias = -0.0004; luz.shadow.normalBias = 0.05;
    }
    cena.add(sol, brilho, luz, new T.AmbientLight(0x3a4670, 0.45));
    let fluxo = null;                     // camada extra que gira ao contrário: sensação de superfície em movimento
    if (SS.q.corona) {
      fluxo = new T.Mesh(new T.SphereGeometry(6.15, 40, 40), new T.MeshBasicMaterial({ map: matSol.map, transparent: true, opacity: 0.35, blending: T.AdditiveBlending, depthWrite: false }));
      cena.add(fluxo);
    }
    criarRotulo('Sol', sol);

    // Estrelas (um único objeto Points: barato de desenhar)
    const n = SS.q.estrelas, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = 300 + Math.random() * 300, a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1);
      pos.set([r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a)], i * 3);
    }
    const geoEstrelas = new T.BufferGeometry();
    geoEstrelas.setAttribute('position', new T.BufferAttribute(pos, 3));
    cena.add(new T.Points(geoEstrelas, new T.PointsMaterial({ color: 0xffffff, size: 1.1, sizeAttenuation: false })));

    // ---------- Planetas ----------
    const alvos = [], mapa = {};
    let nuvens = null;
    const seg = SS.q.seg;
    const INCL = { mercurio: 0.03, venus: 3.1, terra: 0.41, marte: 0.44, jupiter: 0.05, saturno: 0.47, urano: 1.71, netuno: 0.49 };
    const GASOSOS = ['jupiter', 'saturno', 'urano', 'netuno'];
    // Atmosferas: brilho nas bordas (efeito Fresnel) em esfera maior, desenhada por dentro
    const ATM = { venus: [0xffc86a, 1.0], terra: [0x5fa8ff, 1.1], marte: [0xff9d6a, 0.35], urano: [0x8fe8ee, 0.7], netuno: [0x5f7dff, 0.9] };
    function atmosfera(raio, cor, k) {
      return new T.Mesh(new T.SphereGeometry(raio * 1.14, 32, 32), new T.ShaderMaterial({
        uniforms: { cor: { value: new T.Color(cor) }, k: { value: k } },
        vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform vec3 cor; uniform float k; varying vec3 vN; void main(){ float i = pow(max(0.0, 0.75 - dot(vN, vec3(0.0, 0.0, 1.0))), 3.0); gl_FragColor = vec4(cor, 1.0) * i * k * 2.0; }',
        side: T.BackSide, blending: T.AdditiveBlending, transparent: true, depthWrite: false }));
    }
    PLANETAS.forEach((p, i) => {
      const mat = new T.MeshStandardMaterial({ map: proceduralTex(p.cor[0], p.cor[1], GASOSOS.includes(p.id)), roughness: 1, metalness: 0 });
      const corpo = new T.Mesh(new T.SphereGeometry(p.raio, seg, seg), mat);
      corpo.castShadow = corpo.receiveShadow = SS.q.sombras;
      carregar(p.id + '.jpg', (t) => { mat.map.dispose(); mat.map = t; mat.needsUpdate = true; });

      const malha = new T.Group();                 // posição na órbita + inclinação do eixo
      malha.rotation.z = INCL[p.id] || 0;
      malha.add(corpo);
      // esfera invisível maior: facilita o toque em planetas pequenos
      const area = new T.Mesh(new T.SphereGeometry(Math.max(p.raio * 1.8, 2.4), 8, 8),
        new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      area.userData.id = p.id;
      malha.add(area);

      if (SS.q.atmos && ATM[p.id]) malha.add(atmosfera(p.raio, ...ATM[p.id]));
      if (p.id === 'terra' && SS.q.nuvens) {       // camada de nuvens
        const nuv = new T.Mesh(new T.SphereGeometry(p.raio * 1.02, 40, 40),
          new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false, roughness: 1 }));
        nuv.visible = false; malha.add(nuv); nuvens = nuv;
        carregar('nuvens.jpg', (t) => { nuv.material.alphaMap = t; nuv.material.needsUpdate = true; nuv.visible = true; }, false);
      }

      if (p.id === 'saturno') {                    // anéis: geometria com UV radial + textura com transparência
        const ri = p.raio * 1.35, re = p.raio * 2.4;
        const gr = new T.RingGeometry(ri, re, 96, 1);
        const gp = gr.attributes.position, uv = gr.attributes.uv, tmp = new T.Vector3();
        for (let k = 0; k < gp.count; k++) { tmp.fromBufferAttribute(gp, k); uv.setXY(k, (tmp.length() - ri) / (re - ri), 0.5); }
        const fb = proceduralAneis();
        const matAnel = new T.MeshStandardMaterial({ map: fb, alphaMap: fb, side: T.DoubleSide, transparent: true, alphaTest: 0.12, roughness: 1, depthWrite: false });
        const anel = new T.Mesh(gr, matAnel);
        anel.rotation.x = Math.PI / 2;
        anel.castShadow = anel.receiveShadow = SS.q.sombras;
        carregar('aneis.png', (t) => { matAnel.map = matAnel.alphaMap = t; matAnel.needsUpdate = true; });
        malha.add(anel);
      }

      // linha da órbita
      const pts = [];
      for (let k = 0; k <= 128; k++) pts.push(new T.Vector3(Math.cos(k / 128 * 6.2832) * p.distancia, 0, Math.sin(k / 128 * 6.2832) * p.distancia));
      cena.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0x3a4678, transparent: true, opacity: 0.55 })));

      mapa[p.id] = { p, malha, corpo, ang: (i * 2.4) % 6.283, vel: 6 / Math.pow(p.dias, 0.62) };
      alvos.push(area);
      criarRotulo(p.nome, malha);
      cena.add(malha);
    });

    // Cinturão de asteroides entre Marte e Júpiter (um único InstancedMesh)
    const cinturao = new T.Group();
    if (SS.q.ast) {
      const rocha = new T.InstancedMesh(new T.DodecahedronGeometry(0.16, 0), new T.MeshStandardMaterial({ color: 0x8a8378, roughness: 1 }), SS.q.ast);
      const m4 = new T.Matrix4(), qt = new T.Quaternion(), eu = new T.Euler(), ps = new T.Vector3(), es = new T.Vector3();
      for (let i = 0; i < SS.q.ast; i++) {
        const a = Math.random() * 6.283, r = 39 + Math.random() * 7, k = 0.4 + Math.random() * 1.3;
        ps.set(Math.cos(a) * r, (Math.random() - 0.5) * 1.6, Math.sin(a) * r);
        qt.setFromEuler(eu.set(Math.random() * 3, Math.random() * 3, 0)); es.set(k, k * 0.8, k);
        rocha.setMatrixAt(i, m4.compose(ps, qt, es));
      }
      cinturao.add(rocha);
    }
    cena.add(cinturao);

    // Estado da câmera
    let theta = 0.6, phi = 1.05, zoom = 1, pausado = SS.q.reduzido, fator = 1;
    let distancia = 150, distAlvo = 150;
    const mira = new T.Vector3(), miraAlvo = new T.Vector3();
    let focoId = null;

    function aplicarCamera() {
      camera.position.set(
        mira.x + distancia * Math.sin(phi) * Math.sin(theta),
        mira.y + distancia * Math.cos(phi),
        mira.z + distancia * Math.sin(phi) * Math.cos(theta));
      camera.lookAt(mira);
    }

    function redimensionar() {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      larg = w; alt = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    new ResizeObserver(redimensionar).observe(host);
    redimensionar();

    // Interação: arrastar gira; toque rápido seleciona
    const ray = new T.Raycaster(), ponteiro = new T.Vector2();
    let arrastando = false, inicioX = 0, inicioY = 0, moveu = 0, ultimoX = 0;
    function acharPlaneta(ev) {
      const r = canvas.getBoundingClientRect();
      ponteiro.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ponteiro, camera);
      const hit = ray.intersectObjects(alvos, false)[0];
      return hit ? hit.object.userData.id : null;
    }
    canvas.addEventListener('pointerdown', (e) => {
      arrastando = true; inicioX = ultimoX = e.clientX; inicioY = e.clientY; moveu = 0;
      canvas.classList.add('arrastando');
    });
    canvas.addEventListener('pointermove', (e) => {
      if (arrastando) {
        theta -= (e.clientX - ultimoX) * 0.006;
        ultimoX = e.clientX;
        moveu = Math.max(moveu, Math.hypot(e.clientX - inicioX, e.clientY - inicioY));
      } else if (e.pointerType === 'mouse') {
        const id = acharPlaneta(e), tip = $('#tooltip');
        canvas.style.cursor = id ? 'pointer' : '';
        tip.hidden = !id;
        if (id) {
          tip.textContent = SS.porId(id).nome;
          const r = host.getBoundingClientRect();
          tip.style.left = e.clientX - r.left + 'px'; tip.style.top = e.clientY - r.top + 'px';
        }
      }
    });
    const soltar = (e) => {
      if (!arrastando) return;
      arrastando = false; canvas.classList.remove('arrastando');
      if (e.type === 'pointerup' && moveu < 6) {
        const id = acharPlaneta(e);
        if (id) SS.selecionar(id, 'cena');
      }
    };
    canvas.addEventListener('pointerup', soltar);
    canvas.addEventListener('pointercancel', soltar);
    canvas.addEventListener('pointerleave', () => { $('#tooltip').hidden = true; });

    // Controles
    if (pausado) { $('#btn-pausa').textContent = 'Retomar órbitas'; $('#btn-pausa').setAttribute('aria-pressed', 'true'); }
    $('#btn-pausa').addEventListener('click', (e) => {
      pausado = !pausado;
      e.currentTarget.setAttribute('aria-pressed', String(pausado));
      e.currentTarget.textContent = pausado ? 'Retomar órbitas' : 'Pausar órbitas';
    });
    $('#velocidade').addEventListener('input', (e) => { fator = parseFloat(e.target.value); });
    $('#btn-mais').addEventListener('click', () => { zoom = Math.max(0.4, zoom - 0.2); });
    $('#btn-menos').addEventListener('click', () => { zoom = Math.min(1.6, zoom + 0.2); });
    $('#btn-visao').addEventListener('click', () => SS.limpar());

    // Só anima quando o palco está visível e a aba ativa (economiza bateria)
    let visivel = true, ultimo = performance.now();
    new IntersectionObserver(([en]) => { visivel = en.isIntersecting; }).observe(host);

    function quadro(agora) {
      requestAnimationFrame(quadro);
      const dt = Math.min((agora - ultimo) / 1000, 0.1);
      ultimo = agora;
      if (!visivel || document.hidden) return;

      Object.values(mapa).forEach((o) => {
        if (!pausado) o.ang += o.vel * dt * fator;
        o.malha.position.set(Math.cos(o.ang) * o.p.distancia, 0, Math.sin(o.ang) * o.p.distancia);
        o.corpo.rotation.y += dt * 0.6;
      });
      sol.rotation.y += dt * 0.1;
      if (fluxo) fluxo.rotation.y -= dt * 0.05;
      if (!pausado) cinturao.rotation.y += dt * 0.02 * fator;
      if (nuvens) nuvens.rotation.y += dt * 0.08;
      if (!SS.q.reduzido) brilho.scale.setScalar(36 + Math.sin(agora / 800) * 1.2);
      if (!arrastando && !focoId && !SS.q.reduzido) theta += dt * 0.03;   // giro lento no modo geral

      if (focoId) miraAlvo.copy(mapa[focoId].malha.position); else miraAlvo.set(0, 0, 0);
      const f = 1 - Math.pow(SS.q.reduzido ? 1e-9 : 0.001, dt);                 // suavização independente do FPS
      mira.lerp(miraAlvo, f);
      distancia += (distAlvo * zoom - distancia) * f;
      aplicarCamera();
      const foco = focoId ? mapa[focoId].malha : null;   // rótulo do planeta em foco some
      for (const r of rotulos) {                         // posiciona os rótulos
        v3.copy(r.obj.position).project(camera);
        const ok = v3.z < 1 && r.obj !== foco;
        r.el.style.display = ok ? '' : 'none';
        if (ok) r.el.style.transform = `translate(${(v3.x * 0.5 + 0.5) * larg}px, ${(-v3.y * 0.5 + 0.5) * alt}px) translate(-50%, 14px)`;
      }
      renderer.render(cena, camera);
    }
    aplicarCamera();
    requestAnimationFrame(quadro);

    return {
      focar(id) {
        focoId = id;
        distAlvo = id ? mapa[id].p.raio * 5 + 14 : 150;
        phi = id ? 1.0 : 1.05;
      }
    };
  };
})();
