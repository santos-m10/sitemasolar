/* Ponto de entrada. Os scripts são carregados em ordem: core, data, globo, scene, ui. */
if (typeof PLANETAS === 'undefined') {
  document.body.insertAdjacentHTML('afterbegin', '<p style="padding:1rem">Não foi possível carregar os dados dos planetas.</p>');
} else {
  SS.iniciarSite();
}
