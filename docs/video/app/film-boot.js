/* Mon Carnet dans le film : carnet de démo fictif, aucune animation propre (l'horloge du film décide de tout). */
(function () {
  var P = new URLSearchParams(location.search);
  if (!localStorage.getItem('mon-carnet-v1')) {
    var d = DEMO_STORE();
    localStorage.setItem('mon-carnet-v1', JSON.stringify(d.data));
    localStorage.setItem('carnet-permis', JSON.stringify(d.permis));
    localStorage.setItem('carnet-permis-at', String(Date.now() - 400000));
    localStorage.setItem('carnet-titan', JSON.stringify(d.titan));
    localStorage.setItem('carnet-notes-scan', '1');
  }
  var st = document.createElement('style');
  st.textContent = '*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}' +
    'html,body{overflow:hidden!important}::-webkit-scrollbar{display:none}#toast-root{display:none!important}';
  document.head.appendChild(st);
  window.addEventListener('load', function () {
    (function run() {
      if (typeof S === 'undefined' || !S.ready || !document.getElementById('nav').children.length) return setTimeout(run, 60);
      var sp = document.getElementById('splash'); if (sp) sp.remove();
      document.body.classList.remove('booting'); document.body.classList.add('app-in');
      DEMO_LIVE();
      window.syncInfo = function () { return ['ok', 'Enregistré sur ce PC']; };
      setInterval = function () { return 0; };            /* plus de minuteries : l'image ne dépend que du temps du film */
      var v = P.get('view'); if (v) go(v);
      setTimeout(function () { window.__filmReady = true; }, 400);
    })();
  });
})();
