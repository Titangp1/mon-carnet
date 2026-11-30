/* Démarrage du carnet de démo (tournage) : remplit le stockage au premier chargement, saute l'écran de chargement. */
(function () {
  if (!localStorage.getItem('mon-carnet-v1')) {
    var d = DEMO_STORE();
    localStorage.setItem('mon-carnet-v1', JSON.stringify(d.data));
    localStorage.setItem('carnet-permis', JSON.stringify(d.permis));
    localStorage.setItem('carnet-permis-at', String(Date.now() - 400000));
    localStorage.setItem('carnet-titan', JSON.stringify(d.titan));
    localStorage.setItem('carnet-notes-scan', '1');
  }
  window.addEventListener('load', function () {
    (function run() {
      if (typeof S === 'undefined' || !S.ready || !document.getElementById('nav').children.length) return setTimeout(run, 100);
      var sp = document.getElementById('splash'); if (sp) sp.remove();
      document.body.classList.remove('booting'); document.body.classList.add('app-in');
      DEMO_LIVE(); document.body.setAttribute('data-demo', 'ready');
    })();
  });
})();
