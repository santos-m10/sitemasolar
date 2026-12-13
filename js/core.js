/* Núcleo compartilhado: namespace SS e níveis de qualidade adaptativa. */
window.SS = { cena: null };
document.documentElement.classList.add('js');

SS.q = (() => {
  let nivel = null;
  try { nivel = new URLSearchParams(location.search).get('q') || localStorage.getItem('ss-q'); } catch (e) { /* storage bloqueado */ }
  const forcado = ['alto', 'medio', 'baixo'].includes(nivel);
  if (!forcado) {
    const nucleos = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
    const eco = navigator.connection && navigator.connection.saveData;
    const pequeno = matchMedia('(max-width: 760px)').matches;
    nivel = (eco || nucleos <= 2 || mem <= 2) ? 'baixo' : (nucleos <= 4 || pequeno) ? 'medio' : 'alto';
  }
  const tabela = {
    alto:  { pr: 2,   seg: 48, estrelas: 1600, ast: 900, sombras: true,  nuvens: true,  atmos: true,  corona: true,  tex: '' },
    medio: { pr: 1.5, seg: 32, estrelas: 900,  ast: 400, sombras: false, nuvens: false, atmos: true,  corona: false, tex: 'lo/' },
    baixo: { pr: 1,   seg: 20, estrelas: 450,  ast: 0,   sombras: false, nuvens: false, atmos: false, corona: false, tex: 'lo/' }
  };
  return Object.assign({ nivel, forcado, reduzido: matchMedia('(prefers-reduced-motion: reduce)').matches }, tabela[nivel]);
})();
