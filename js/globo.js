/* Retratos dos planetas: esfera iluminada desenhada a partir da textura local.
 * Se a textura falhar, desenha um gradiente com as cores do planeta. */
(() => {
  'use strict';
  const cache = {};
  const carregar = (url) => cache[url] || (cache[url] = new Promise((ok, erro) => {
    const img = new Image(); img.onload = () => ok(img); img.onerror = erro; img.src = url;
  }));

  function amostras(img) {
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    return g.getImageData(0, 0, img.width, img.height);
  }

  function aneis(g, N, R, parte) {                    // parte: 'tras' ou 'frente'
    g.save(); g.translate(N / 2, N / 2); g.rotate(-0.28);
    const [a0, a1] = parte === 'tras' ? [Math.PI, 2 * Math.PI] : [0, Math.PI];
    [[1.35, .55], [1.55, .8], [1.75, .65], [1.95, .85], [2.2, .5]].forEach(([k, al]) => {
      g.strokeStyle = `rgba(222,200,150,${al})`; g.lineWidth = R * 0.11;
      g.beginPath(); g.ellipse(0, 0, R * k, R * k * 0.3, 0, a0, a1); g.stroke();
    });
    g.restore();
  }

  SS.globo = async function (cv, p, { luz = true } = {}) {
    const N = cv.width, g = cv.getContext('2d');
    const R = N * (p.id === 'saturno' ? 0.27 : 0.43);
    g.clearRect(0, 0, N, N);
    const tom = p.id === 'sol' ? [1.08, 0.7, 0.36] : [1, 1, 1];   // o mapa solar é quase branco: aquece a cor
    let tex;
    try { tex = amostras(await carregar(`assets/textures/${p.id === 'sol' ? '' : SS.q.tex}${p.id}.jpg`)); } catch (e) { tex = null; }
    if (p.id === 'saturno') aneis(g, N, R, 'tras');
    if (!tex) {                                       // alternativa sem imagem
      const gr = g.createRadialGradient(N * .4, N * .38, R * .1, N / 2, N / 2, R);
      gr.addColorStop(0, p.cor[0]); gr.addColorStop(1, p.cor[1]);
      g.fillStyle = gr; g.beginPath(); g.arc(N / 2, N / 2, R, 0, 6.2832); g.fill();
    } else {
      const esf = document.createElement('canvas'); esf.width = esf.height = N;
      const sg = esf.getContext('2d'), out = sg.createImageData(N, N), o = out.data, W = tex.width, H = tex.height;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const dx = (x - N / 2) / R, dy = (y - N / 2) / R, r2 = dx * dx + dy * dy;
        if (r2 > 1) continue;
        const dz = Math.sqrt(1 - r2);
        const u = ((Math.atan2(dx, dz) / 6.2832 + 0.5) % 1 + 1) % 1, v = 0.5 - Math.asin(-dy) / Math.PI;
        const t = ((Math.min(H - 1, Math.floor((v) * H))) * W + Math.min(W - 1, Math.floor(u * W))) * 4;
        const luzF = luz ? Math.max(0.07, -dx * 0.55 - dy * 0.35 + dz * 0.75) : 0.55 + 0.45 * dz;
        const i = (y * N + x) * 4, a = Math.min(1, (1 - Math.sqrt(r2)) * R * 0.7);
        o[i] = tex.data[t] * luzF * tom[0]; o[i + 1] = tex.data[t + 1] * luzF * tom[1]; o[i + 2] = tex.data[t + 2] * luzF * tom[2]; o[i + 3] = 255 * a;
      }
      sg.putImageData(out, 0, 0); g.drawImage(esf, 0, 0);
    }
    if (p.id === 'saturno') aneis(g, N, R, 'frente');
  };
})();
