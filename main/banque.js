/* Banque (BoursoBank) : lecture du solde et des opérations, en LECTURE SEULE.
   Même principe que Sarool : tu te connectes toi-même dans une fenêtre BoursoBank (identifiant, mot de passe,
   validation sur ton téléphone). L'appli ne voit et ne garde jamais ton mot de passe : seule la session du site
   reste sur ce PC (partition persist:boursobank), et « Se déconnecter » l'efface.
   Pendant une lecture, toute requête qui n'est pas une simple lecture (POST, PUT…) et toute page sensible
   (virements, carte, profil…) sont bloquées : l'appli ne peut rien modifier sur ton compte. */
const { BrowserWindow, session, app } = require('electron');
const path = require('path');
const fs = require('fs');

const PART = 'persist:boursobank';
const HOST = 'clients.boursobank.com';
const BASE = 'https://' + HOST;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let queue = Promise.resolve();
function enqueue(fn) { const p = queue.then(fn, fn); queue = p.catch(() => {}); return p; }

/* Journal de dépannage : jamais de montant, de libellé ni de donnée de connexion */
const logFile = () => path.join(app.getPath('userData'), 'banque-journal.log');
function log(...a) {
  try {
    const f = logFile();
    if (fs.existsSync(f) && fs.statSync(f).size > 200000) fs.renameSync(f, f + '.old');
    fs.appendFileSync(f, new Date().toISOString() + ' ' + a.map(String).join(' ') + '\n');
  } catch (e) { /* le journal ne doit jamais bloquer */ }
}

/* ---------- Garde-fous de la lecture ---------- */
let reading = 0;
let guarded = false;
const SAFE_PATH = /^\/($|compte\/?$|compte\/cav\/[0-9a-f]{32}\/(mouvements)?\/?$|dashboard\/|header|produits\/mes-produits|accounts-skeleton|aide\/messages|administrable|visite-guidee|streaming|bundles\/|build\/|static\/|connexion)/;
function guard() {
  if (guarded) return;
  guarded = true;
  const ses = session.fromPartition(PART);
  ses.webRequest.onBeforeRequest((d, cb) => {
    if (!reading) return cb({});
    let u; try { u = new URL(d.url); } catch (e) { return cb({ cancel: true }); }
    const write = !/^(GET|HEAD|OPTIONS)$/i.test(d.method || 'GET');
    /* Les requêtes en écriture (formulaires, virements…) sont toutes bloquées pendant la lecture */
    if (write) return cb({ cancel: true });
    /* Pages du site client : seulement l'accueil et le détail des comptes */
    if (u.hostname === HOST && d.resourceType === 'mainFrame' && !SAFE_PATH.test(u.pathname)) { log('page bloquée', u.pathname.replace(/[0-9a-f]{32}/g, '…')); return cb({ cancel: true }); }
    cb({});
  });
  ses.setPermissionRequestHandler((_wc, _perm, cb) => cb(false));
}

function makeWin() {
  guard();
  const w = new BrowserWindow({
    show: false, width: 1280, height: 900, title: 'BoursoBank (Carnet)',
    webPreferences: { partition: PART, sandbox: true, contextIsolation: true, nodeIntegration: false, backgroundThrottling: false, javascript: true }
  });
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  w.webContents.on('will-download', (e) => e.preventDefault());
  w.webContents.on('dom-ready', () => {
    /* aucune boîte de dialogue ne doit bloquer ni valider quoi que ce soit */
    w.webContents.executeJavaScript('window.alert=function(){};window.confirm=function(){return false;};window.prompt=function(){return null;};1', true).catch(() => {});
  });
  return w;
}
async function js(w, code) { return w.webContents.executeJavaScript(code, true); }
async function waitFor(w, code, timeout = 20000, step = 300) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    if (w.isDestroyed()) throw new Error('closed');
    try { const v = await js(w, code); if (v) return v; } catch (e) { /* chargement */ }
    await sleep(step);
  }
  return null;
}
const isLoginUrl = (url) => { try { const u = new URL(url); return u.hostname !== HOST || /connexion|authentification|securisation|x-domain/i.test(u.pathname); } catch (e) { return true; } };

/* Lecture d'une page « Mes comptes > mouvements » (structure du site BoursoBank, décembre 2026) */
const READ = `(function(){
  var MOIS={janvier:0,fevrier:1,mars:2,avril:3,mai:4,juin:5,juillet:6,aout:7,septembre:8,octobre:9,novembre:10,decembre:11};
  function n(s){return String(s||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().trim();}
  function amt(s){s=String(s||'').replace(/\\s|\\u00a0|\\u202f|€/g,'').replace('\\u2212','-').replace('−','-').replace(',','.');var v=parseFloat(s);return isFinite(v)?v:null;}
  function pad(x){return (x<10?'0':'')+x;}
  function dline(t){var m=/(\\d{1,2})\\s+([a-z]+)\\s+(\\d{4})/.exec(n(t));if(!m||MOIS[m[2]]==null)return null;return m[3]+'-'+pad(MOIS[m[2]]+1)+'-'+pad(+m[1]);}
  var list=document.querySelector('ul.list__movement[data-operations-list]')||document.querySelector('ul.list__movement');
  if(!list)return null;
  var solde=null,el=document.getElementById('card-personal-amount-value');if(el)solde=amt(el.childNodes[0]?el.childNodes[0].textContent:el.textContent);
  var avenir=null;Array.prototype.forEach.call(document.querySelectorAll('.c-info-box__product'),function(li){if(/solde a venir/.test(n(li.textContent))){var b=li.querySelector('.c-info-box__product-balance');if(b)avenir=amt(b.textContent);}});
  var lab=document.querySelector('[data-account-label]'),num=document.querySelector('.c-product-title__sublabel');
  var date=null,ops=[];
  Array.prototype.forEach.call(list.children,function(li){
    if(li.classList.contains('list-operation-date-line')){date=dline(li.textContent);return;}
    if(!li.classList.contains('list-operation-item'))return;
    var a=li.querySelector('.list-operation-item__amount');if(!a)return;var v=amt(a.textContent);if(v==null)return;
    var user=li.querySelector('.list__movement--label-user'),init=li.querySelector('.list__movement--label-initial'),cat=li.querySelector('.list-operation-item__category');
    var raw=(init&&init.textContent||user&&user.textContent||'').trim(),lbl=(user&&user.textContent||raw).trim();
    var cd=/(\\d{2})\\/(\\d{2})\\/(\\d{2})\\s+/.exec(raw),opDate=cd?('20'+cd[3]+'-'+cd[2]+'-'+cd[1]):date;
    ops.push({id:li.getAttribute('data-id')||'',date:opDate||date,book:date,label:lbl.replace(/\\s+/g,' '),raw:raw.replace(/\\s+/g,' '),cat:cat?(cat.getAttribute('title')||cat.textContent).trim():'',amount:v,pending:li.getAttribute('data-is-auth')==='true'});
  });
  return {label:lab?lab.textContent.trim():'Compte',num:num?num.textContent.replace(/\\D/g,'').slice(-4):'',solde:solde,avenir:avenir,ops:ops,
    more:!!document.querySelector('.list__movement__range-summary--loading-trigger [data-operations-next-pagination-trigger]')};
})()`;
const MORE = `(function(){var a=document.querySelector('.list__movement__range-summary--loading-trigger [data-operations-next-pagination-trigger]');if(!a)return false;a.click();return true;})()`;
const COUNT = `document.querySelectorAll('ul.list__movement .list-operation-item').length`;

/* Clés des comptes courants, lues sur la page d'accueil du site client */
const KEYS = `(function(){var s={};Array.prototype.forEach.call(document.querySelectorAll('a[href*="/compte/cav/"]'),function(a){var m=/\\/compte\\/cav\\/([0-9a-f]{32})/.exec(a.getAttribute('href'));if(m)s[m[1]]=1;});return Object.keys(s);})()`;

function fetchAll(opts) {
  return enqueue(async () => {
    const pages = Math.max(0, Math.min(12, Number(opts && opts.pages) || 3));
    const w = makeWin();
    reading++;
    try {
      await w.loadURL(BASE + '/').catch(() => {});
      if (isLoginUrl(w.webContents.getURL())) return { ok: false, error: 'login' };
      let keys = await waitFor(w, `(function(){var k=${KEYS};return k.length?k:null;})()`, 20000);
      if (!keys) {
        if (isLoginUrl(w.webContents.getURL())) return { ok: false, error: 'login' };
        /* « Mes comptes » redirige vers le compte principal */
        await w.loadURL(BASE + '/compte/').catch(() => {});
        const m = /\/compte\/cav\/([0-9a-f]{32})/.exec(w.webContents.getURL());
        keys = m ? [m[1]] : [];
      }
      if (!keys.length) { log('aucun compte courant trouvé'); return { ok: false, error: 'format' }; }
      const accounts = [];
      for (const key of keys.slice(0, 4)) {
        await w.loadURL(BASE + '/compte/cav/' + key + '/mouvements').catch(() => {});
        if (isLoginUrl(w.webContents.getURL())) return { ok: false, error: 'login' };
        if (!(await waitFor(w, `!!document.querySelector('ul.list__movement')`, 20000))) continue;
        await sleep(600);
        for (let i = 0; i < pages; i++) {
          const before = await js(w, COUNT).catch(() => 0);
          if (!(await js(w, MORE).catch(() => false))) break;
          const grown = await waitFor(w, `(${COUNT})>${before}||!document.querySelector('[data-operations-next-pagination-trigger]')`, 15000);
          if (!grown) break;
          await sleep(500);
        }
        const r = await js(w, READ).catch(() => null);
        if (r) { r.key = key.slice(0, 8); accounts.push(r); }
      }
      log('lecture', accounts.length + ' compte(s)', accounts.map((a) => a.ops.length + ' op.').join(' '));
      if (!accounts.length) return { ok: false, error: 'format' };
      return { ok: true, accounts, at: Date.now() };
    } catch (e) { log('erreur', String(e && e.message)); return { ok: false, error: 'network' }; }
    finally { reading--; if (!w.isDestroyed()) w.destroy(); }
  });
}

/* Connexion : la vraie page BoursoBank, dans une fenêtre à part. L'appli ne lit pas ce que tu tapes. */
function login(parent) {
  guard();
  return new Promise((resolve) => {
    const w = new BrowserWindow({ width: 1060, height: 820, parent, modal: true, title: 'Connexion à BoursoBank', autoHideMenuBar: true,
      webPreferences: { partition: PART, sandbox: true, contextIsolation: true, nodeIntegration: false } });
    let done = false;
    const check = async (url) => {
      if (done || isLoginUrl(url)) return;
      const ok = await waitFor(w, `!!document.querySelector('a[href="/se-deconnecter"],[role=logout]')`, 8000).catch(() => null);
      if (ok && !done) { done = true; log('connexion réussie'); resolve(true); setTimeout(() => { if (!w.isDestroyed()) w.close(); }, 600); }
    };
    w.webContents.on('did-navigate', (_e, url) => check(url));
    w.webContents.on('did-navigate-in-page', (_e, url) => check(url));
    w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    w.on('closed', () => { if (!done) resolve(false); });
    w.loadURL(BASE + '/connexion/');
  });
}
async function logout() {
  const ses = session.fromPartition(PART);
  await ses.clearStorageData();
  await ses.clearCache().catch(() => {});
  log('déconnexion : session effacée');
  return true;
}
async function status() {
  const c = await session.fromPartition(PART).cookies.get({ domain: 'boursobank.com' }).catch(() => []);
  return { linked: c.length > 0 };
}

module.exports = { fetchAll, login, logout, status, logFile };
