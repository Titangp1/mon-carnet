/* Mon Carnet dans le film : carnet de démo fictif, aucune animation propre (l'horloge du film décide de tout). */
/* Date fixe du tournage (mardi 24 novembre 2026, midi) : le film ne dépend pas du jour où on le rend. */
(function () {
  var R = Date, OFF = new R(2026, 10, 24, 12, 0, 0).getTime() - R.now();
  function D() { if (!(this instanceof D)) return new R(R.now() + OFF).toString(); var a = Array.prototype.slice.call(arguments); return a.length ? new (Function.prototype.bind.apply(R, [null].concat(a)))() : new R(R.now() + OFF); }
  D.prototype = R.prototype; D.now = function () { return R.now() + OFF; }; D.UTC = R.UTC; D.parse = R.parse;
  window.Date = D;
})();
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
      if (window.S && S.bk) S.bk.linked = true;   /* compte de démo « relié » */
      window.syncInfo = function () { return ['ok', 'Enregistré sur ce PC']; };
      setInterval = function () { return 0; };            /* plus de minuteries : l'image ne dépend que du temps du film */
      var v = P.get('view'); if (v) go(v);
      setTimeout(function () { window.__filmReady = true; }, 400);
    })();
  });
})();
