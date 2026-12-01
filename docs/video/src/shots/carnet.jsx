// Mon Carnet — plans du film (DIRECTION.md §8). Chaque plan = une vue + un builder GSAP + des drivers
// qui rejouent les vraies interactions dans la vraie appli (iframe public/app, carnet de démo fictif).
import React from 'react';
import {Split, reveal} from '../kit/text.jsx';
import {Cursor, paintCursor} from '../kit/cursor.jsx';
import {shot, onDrive, onRender} from '../engine.js';

const sec = id => document.querySelector(`section[data-shot="${id}"]`);
const q = (id, sel) => sec(id).querySelector(sel);
const win = id => q(id, 'iframe').contentWindow;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = x => 1 - Math.pow(1 - clamp(x), 3);
const inOut = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
/** centre d'un élément de l'appli, en px de la fenêtre (= coordonnées du curseur et de la caméra) */
const box = (id, sel, i = 0) => { const els = win(id).document.querySelectorAll(sel); const e = els[i] || els[0]; if (!e) throw new Error(`${id}: ${sel} introuvable`); const r = e.getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2, r}; };

// ---------- éléments communs ----------
export function Logo({cls}) {
  return <svg className={cls} viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <linearGradient id={cls + '-bg'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4f8bff" /><stop offset=".55" stopColor="#6d5cff" /><stop offset="1" stopColor="#b35cf2" /></linearGradient>
      <radialGradient id={cls + '-hi'} cx=".22" cy=".12" r=".75"><stop offset="0" stopColor="#fff" stopOpacity=".5" /><stop offset=".55" stopColor="#fff" stopOpacity=".06" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      <linearGradient id={cls + '-top'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e6ecff" /><stop offset="1" stopColor="#d4ddff" /></linearGradient>
      <linearGradient id={cls + '-chk'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3b7bff" /><stop offset="1" stopColor="#9b4dff" /></linearGradient>
    </defs>
    <g className="lg-tile"><rect x="2" y="2" width="60" height="60" rx="18" fill={`url(#${cls}-bg)`} /><rect x="2" y="2" width="60" height="60" rx="18" fill={`url(#${cls}-hi)`} /><rect x="2.5" y="2.5" width="59" height="59" rx="17.5" fill="none" stroke="#fff" strokeOpacity=".24" /></g>
    <g className="lg-page"><rect x="14.5" y="17.5" width="35" height="33" rx="8" fill="#0a1a4a" fillOpacity=".22" transform="translate(0 1.6)" /><rect x="14.5" y="17.5" width="35" height="33" rx="8" fill="#fff" /><path d="M14.5 25.5a8 8 0 0 1 8-8h19a8 8 0 0 1 8 8V27h-35z" fill={`url(#${cls}-top)`} /><rect x="22" y="12.5" width="4.2" height="9.5" rx="2.1" fill="#fff" /><rect x="37.8" y="12.5" width="4.2" height="9.5" rx="2.1" fill="#fff" /></g>
    <path className="lg-check" d="M23.5 38l5.6 5.2 11.6-12.4" fill="none" stroke={`url(#${cls}-chk)`} strokeWidth="4.8" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" />
    <path className="lg-spark" d="M51.5 6.5l1.7 4.6 4.6 1.7-4.6 1.7-1.7 4.6-1.7-4.6-4.6-1.7 4.6-1.7z" fill="#fff" />
  </svg>;
}
export function Backdrop() { return <div id="bg"><i className="b1" /><i className="b2" /><i className="b3" /><div className="grain" /></div>; }
function Copy({s, kicker}) {
  return <div className="copy"><div className="kicker">{kicker}</div><h2 className="h"><Split text={s.headline} by="word" /></h2><p className="d">{s.description}</p></div>;
}
function AppPanel({view, w = 1200, h = 760}) {
  return <div className="stage"><div className="cam" style={{width: w, height: h}}><div className="tilt" style={{width: w, height: h}}>
    <div className="panel" style={{width: w, height: h}}>
      <iframe src={`app/index.html?view=${view}`} width={w} height={h} scrolling="no" title={view} />
      <div className="glare" /><Cursor id="c" color="#ffffff" stroke="#0b1020" />
    </div></div></div></div>;
}
/** entrée et sortie d'un plan (fondu + flou), variées d'un plan à l'autre */
function frameShot(tl, id, {inDur = .45, outDur = .4, out = {opacity: 0, filter: 'blur(14px)'}} = {}) {
  const s = shot(id), el = sec(id);
  tl.fromTo(el, {opacity: 0}, {opacity: 1, duration: inDur, ease: 'power2.out'}, s.start);
  tl.to(el, {...out, duration: outDur, ease: 'power2.in'}, s.end - outDur + .15);
}
function copyIn(tl, id, at) {
  tl.fromTo(q(id, '.kicker'), {opacity: 0, x: -24}, {opacity: 1, x: 0, duration: .5, ease: 'expo.out'}, at);
  reveal(tl, q(id, '.h'), at + .12, {stagger: .06, dur: .8});
  tl.fromTo(q(id, '.d'), {opacity: 0, y: 18}, {opacity: 1, y: 0, duration: .7, ease: 'expo.out'}, at + .5);
}

// ---------- 1. ouverture : le logo se construit, comme une coche dans une page d'agenda ----------
export function IntroView() {
  return <><div className="horizon" /><div className="logo-tile"><Logo cls="lgi" /></div>
    <div className="wordmark"><Split text="Mon Carnet" /></div>
    <div className="tagline">Tes cours, tes notes, ton permis et ton budget. <b>Au même endroit.</b></div></>;
}
export const buildIntro = tl => {
  const id = 'intro', s = shot(id), el = sec(id);
  tl.set(el, {opacity: 1}, 0);
  tl.fromTo(q(id, '.horizon'), {y: 160, opacity: 0}, {y: 0, opacity: 1, duration: 1.6, ease: 'expo.out'}, .05);
  tl.fromTo(q(id, '.lg-tile'), {scale: .4, opacity: 0, transformOrigin: '32px 32px'}, {scale: 1, opacity: 1, duration: .8, ease: 'back.out(1.6)'}, .15);
  tl.fromTo(q(id, '.lg-page'), {y: 10, opacity: 0}, {y: 0, opacity: 1, duration: .5, ease: 'expo.out'}, .45);
  tl.fromTo(q(id, '.lg-check'), {strokeDashoffset: 1}, {strokeDashoffset: 0, duration: .45, ease: 'power2.inOut'}, .78);
  tl.fromTo(q(id, '.lg-spark'), {scale: 0, rotation: -90, transformOrigin: '51.5px 12.8px'}, {scale: 1, rotation: 0, duration: .55, ease: 'back.out(3)'}, 1.12);
  reveal(tl, q(id, '.wordmark'), 1.0, {stagger: .04, dur: .9});
  tl.fromTo(q(id, '.tagline'), {opacity: 0, y: 16}, {opacity: 1, y: 0, duration: .8, ease: 'expo.out'}, 1.75);
  // sortie : on traverse le logo
  tl.to(q(id, '.logo-tile'), {scale: 7, opacity: 0, duration: .55, ease: 'power3.in'}, s.end - .5);
  tl.to([q(id, '.wordmark'), q(id, '.tagline')], {opacity: 0, filter: 'blur(16px)', y: -20, duration: .4, ease: 'power2.in'}, s.end - .5);
  tl.to(q(id, '.horizon'), {opacity: 0, y: 120, duration: .5}, s.end - .5);
  tl.set(el, {opacity: 0}, s.end + .05);
  tl.fromTo('#poster', {opacity: 1}, {opacity: 0, duration: .3, ease: 'none'}, .3);
};

// ---------- 2. accroche : un mot par demi-temps ----------
const WORDS = ['Cours.', 'Notes.', 'Permis.', 'Budget.'];
export function HookView() {
  return <><div className="slot">{WORDS.map((w, i) => <div key={i} className={'w' + (i % 2 ? ' grad' : '')}>{w}</div>)}</div>
    <div className="hook-line"><Split text="Tout au même endroit." by="word" /></div></>;
}
export const buildHook = tl => {
  const id = 'hook', s = shot(id), el = sec(id), half = 30 / 116;
  tl.set(el, {opacity: 1}, s.start);
  const ws = sec(id).querySelectorAll('.slot .w');
  ws.forEach((w, i) => {
    const at = s.start + .05 + i * half;
    tl.fromTo(w, {opacity: 0, scale: 1.12, filter: 'blur(10px)'}, {opacity: 1, scale: 1, filter: 'blur(0px)', duration: .12, ease: 'power2.out'}, at);
    tl.set(w, {opacity: 0}, at + half);
  });
  reveal(tl, q(id, '.hook-line'), s.start + .05 + 4 * half, {stagger: .07, dur: .55, from: {opacity: 0, y: 40, filter: 'blur(14px)'}});
  tl.to(q(id, '.hook-line'), {scale: .92, opacity: 0, filter: 'blur(12px)', duration: .35, ease: 'power2.in'}, s.end - .3);
  tl.set(el, {opacity: 0}, s.end + .05);
};

// ---------- 3. Aujourd'hui : la journée d'un coup d'œil, puis clic sur Agenda ----------
export function TodayView({shot: s}) { return <div className="lay-a"><Copy s={s} kicker="Ta journée" /><AppPanel view="jour" /></div>; }
export const buildToday = tl => {
  const id = 'today', s = shot(id), T = s.start;
  frameShot(tl, id, {out: {opacity: 0, x: -120, filter: 'blur(16px)'}});
  copyIn(tl, id, T + .25);
  const tilt = q(id, '.tilt'), cam = q(id, '.cam');
  tl.fromTo(tilt, {rotationY: -24, rotationX: 6, x: 260, opacity: 0, filter: 'blur(12px)'}, {rotationY: -9, rotationX: 3, x: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, ease: 'expo.out'}, T + .1);
  const tk = box(id, '.ticket'), nav = box(id, '#nav button[title="Agenda"]'), vj = box(id, '.ticket .btn');
  tl.set(cam, {transformOrigin: `${tk.x}px ${tk.y}px`}, T);
  tl.to(cam, {scale: 1.1, duration: 2.4, ease: 'power2.inOut'}, T + 1.3);
  tl.to(cam, {scale: 1, duration: 1.0, ease: 'power2.inOut'}, T + 3.9);
  tl.to(tilt, {rotationY: -5, duration: 5, ease: 'none'}, T + 1.2);
  const keys = [{at: 1.6, x: 920, y: 720}, {at: 2.6, x: vj.x, y: vj.y}, {at: 4.0, x: vj.x + 40, y: vj.y - 60}, {at: 4.8, x: nav.x - 30, y: nav.y}];
  onDrive(id, l => {
    const w = win(id), want = l >= 5.0 ? 'agenda' : 'jour';
    if (w.S.ui.view !== want) w.go(want);
    paintCursor(q(id, '[data-cursor]'), l, keys, [5.0], [1.6, 6.3]);
  });
};

// ---------- 4. Agenda : la semaine se remplit ----------
export function AgendaView({shot: s}) { return <div className="lay-b"><Copy s={s} kicker="Ta semaine" /><AppPanel view="agenda" w={1440} h={900} /></div>; }
export const buildAgenda = tl => {
  const id = 'agenda', s = shot(id), T = s.start;
  frameShot(tl, id, {out: {opacity: 0, y: -60, filter: 'blur(14px)'}});
  copyIn(tl, id, T + .15);
  const tilt = q(id, '.tilt'), cam = q(id, '.cam');
  tl.fromTo(tilt, {rotationX: 34, y: 220, opacity: 0, transformOrigin: '720px 900px'}, {rotationX: 10, y: 0, opacity: 1, duration: 1.3, ease: 'expo.out'}, T + .1);
  tl.to(tilt, {rotationX: 4, duration: 4.6, ease: 'none'}, T + 1.4);
  tl.set(cam, {transformOrigin: '720px 300px'}, T);
  tl.fromTo(cam, {scale: .98}, {scale: 1.06, duration: 6, ease: 'none'}, T);
  onDrive(id, l => {
    const w = win(id);
    if (!w.__evs) w.__evs = Array.from(w.document.querySelectorAll('.tg-ev')).map(e => ({e, r: e.getBoundingClientRect()})).sort((a, b) => a.r.left - b.r.left || a.r.top - b.r.top).map(o => o.e);
    const k = (l - 1.0) / .17;
    w.__evs.forEach((e, i) => { const p = clamp(k - i); e.style.opacity = String(p > 0 ? Math.min(1, p * 2) : 0); e.style.transform = p > 0 && p < 1 ? `scale(${.86 + .14 * ease(p)})` : ''; e.style.transformOrigin = 'center'; });
  });
};
export const AGENDA_POPS = n => Array.from({length: n}, (_, i) => 1.0 + i * .17);

// ---------- 5. Notes : les chiffres montent, la courbe se dessine ----------
export function NotesView({shot: s}) { return <div className="lay-r"><Copy s={s} kicker="Tes notes" /><AppPanel view="notes" /></div>; }
export const buildNotes = tl => {
  const id = 'notes', s = shot(id), T = s.start;
  frameShot(tl, id, {out: {opacity: 0, scale: .94, filter: 'blur(16px)'}});
  copyIn(tl, id, T + .3);
  const tilt = q(id, '.tilt'), cam = q(id, '.cam');
  tl.fromTo(tilt, {rotationY: 22, rotationX: 5, x: -240, opacity: 0, filter: 'blur(12px)'}, {rotationY: 8, rotationX: 2, x: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, ease: 'expo.out'}, T + .1);
  tl.to(tilt, {rotationY: 4, duration: 7, ease: 'none'}, T + 1.2);
  const k = box(id, '.nt-kpis');
  tl.set(cam, {transformOrigin: `${k.x}px ${k.y}px`}, T);
  tl.to(cam, {scale: 1.14, duration: 1.8, ease: 'power2.inOut'}, T + .8);
  tl.to(cam, {scale: 1, duration: .9, ease: 'power2.inOut'}, T + 2.8);
  tl.set(cam, {transformOrigin: '600px 480px'}, T + 3.71);
  tl.to(cam, {scale: 1.16, duration: 4.4, ease: 'power1.inOut'}, T + 3.8);
  onDrive(id, l => {
    const w = win(id), d = w.document;
    if (!w.__n) {
      const m = d.getElementById('main'), card = d.querySelector('.nt-chart-card');
      w.__n = {m, top: card.getBoundingClientRect().top + m.scrollTop - 30,
        nums: Array.from(d.querySelectorAll('.nt-kpi .big b')).map(b => ({b, v: parseFloat(b.textContent.replace(',', '.')), dec: (b.textContent.split(',')[1] || '').length})),
        paths: Array.from(d.querySelectorAll('#notes-chart .ln-note, #notes-chart .ln-avg')).map(p => ({p, len: p.getTotalLength()})),
        dots: Array.from(d.querySelectorAll('#notes-chart .dt-note')), area: d.querySelector('#notes-chart path[fill^="url"]'),
        lbs: Array.from(d.querySelectorAll('#notes-chart .lb, #notes-chart .dt-avg'))};
    }
    const n = w.__n, pc = ease((l - .7) / 1.2);
    n.nums.forEach(o => { o.b.textContent = (o.v * pc).toFixed(o.dec).replace('.', ','); });
    n.m.scrollTop = Math.round(n.top * inOut((l - 3.0) / .9));
    const pd = clamp((l - 3.9) / 1.7);
    n.paths.forEach(o => { o.p.style.strokeDasharray = o.len; o.p.style.strokeDashoffset = String(o.len * (1 - pd)); });
    if (n.area) n.area.style.opacity = String(pd);
    const xs = n.dots.map(c => +c.getAttribute('cx')), x0 = Math.min(...xs), x1 = Math.max(...xs);
    n.dots.forEach((c, i) => { c.style.opacity = xs[i] <= x0 + (x1 - x0) * pd + .5 ? '1' : '0'; });
    n.lbs.forEach(e => { e.style.opacity = pd >= .99 ? '1' : '0'; });
    const svg = d.querySelector('#notes-chart svg');
    const tipOn = l >= 6.0;
    if (tipOn !== !!w.__tip && svg) {
      w.__tip = tipOn; const r = svg.getBoundingClientRect();
      svg.dispatchEvent(new w.PointerEvent(tipOn ? 'pointermove' : 'pointerleave', {clientX: r.left + r.width * .84, clientY: r.top + r.height / 2, bubbles: true}));
    }
  });
};

// ---------- 6. Conduite : l'interrupteur de réservation automatique ----------
export function ConduiteView({shot: s}) {
  return <div className="lay-a"><Copy s={s} kicker="Ton permis" /><AppPanel view="conduite" />
    <div className="toast" style={{left: 1330, top: 830}}><span className="ic"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg></span><div><b>Leçon réservée</b><small>Mardi 17 h · Karim B. · Agence du Centre</small></div></div></div>;
}
export const buildConduite = tl => {
  const id = 'conduite', s = shot(id), T = s.start;
  frameShot(tl, id, {out: {opacity: 0, x: 140, filter: 'blur(16px)'}});
  copyIn(tl, id, T + .2);
  const tilt = q(id, '.tilt'), cam = q(id, '.cam');
  tl.fromTo(tilt, {rotationY: -20, x: 220, opacity: 0}, {rotationY: -8, x: 0, opacity: 1, duration: 1.0, ease: 'expo.out'}, T + .05);
  const sw = box(id, '.auto-card input.switch'), card = box(id, '.auto-card');
  tl.set(cam, {transformOrigin: `${card.x}px ${card.y}px`}, T);
  tl.to(cam, {scale: 1.15, duration: 1.6, ease: 'power2.inOut'}, T + .6);
  tl.fromTo(q(id, '.toast'), {opacity: 0, y: 40, scale: .96}, {opacity: 1, y: 0, scale: 1, duration: .55, ease: 'back.out(1.6)'}, T + 2.35);
  const keys = [{at: .5, x: 860, y: 660}, {at: 1.4, x: sw.x, y: sw.y}];
  onDrive(id, l => {
    const w = win(id), want = l >= 1.55;
    if (w.S.settings.autoOn !== want) { w.S.settings.autoOn = want; w.render(); }
    paintCursor(q(id, '[data-cursor]'), l, keys, [1.55], [.5, 3.6]);
  });
};

// ---------- 7. Titan : on tape une demande, il répond ----------
const ASK = 'Ajoute une révision jeudi à 18 h';
const ANSWER = 'C’est fait : « Révisions » jeudi de 18 h à 19 h 30. Tu sors de cours à 17 h, donc ça tient.';
export function TitanView({shot: s}) { return <div className="lay-r"><Copy s={s} kicker="Ton assistant" /><AppPanel view="titan" /></div>; }
export const buildTitan = tl => {
  const id = 'titan', s = shot(id), T = s.start;
  frameShot(tl, id, {out: {opacity: 0, y: 70, filter: 'blur(16px)'}});
  copyIn(tl, id, T + .25);
  const tilt = q(id, '.tilt'), cam = q(id, '.cam');
  tl.fromTo(tilt, {rotationY: 20, x: -220, opacity: 0}, {rotationY: 7, x: 0, opacity: 1, duration: 1.0, ease: 'expo.out'}, T + .05);
  tl.to(tilt, {rotationY: 3, duration: 5, ease: 'none'}, T + 1.1);
  tl.set(cam, {transformOrigin: '700px 520px'}, T);
  tl.to(cam, {scale: 1.12, duration: 4.5, ease: 'power1.inOut'}, T + 1.0);
  onDrive(id, l => {
    const w = win(id);
    const typed = l < 2.9 ? ASK.slice(0, Math.max(0, Math.floor((l - .9) * 17))) : '';
    const sent = l >= 2.9, busy = l >= 2.9 && l < 3.6, ans = l >= 3.6 ? ANSWER.slice(0, Math.floor((l - 3.6) * 62)) : '';
    const key = [typed, sent, busy, ans].join('|');
    if (w.__tk === key) return; w.__tk = key;
    const msgs = [];
    if (sent) msgs.push({role: 'user', content: ASK, at: w.Date.now() - 60000});
    if (ans) msgs.push({role: 'assistant', content: ans, at: w.Date.now() - 50000});
    w.S.titan.msgs = msgs; w.S.titan.busy = busy; w.S.titan.step = 'Je réfléchis…'; w.S.titan.draft = typed;
    w.titanRefresh();
    const inp = w.document.getElementById('titan-in'); if (inp) { inp.value = typed; inp.blur(); }
  });
};
export const TITAN_KEYS = () => Array.from({length: ASK.length}, (_, i) => .9 + i / 17);

// ---------- 8. Activité : l'Urssaf ----------
export function ProView({shot: s}) { return <div className="lay-a"><Copy s={s} kicker="Ton activité" /><AppPanel view="finances" /></div>; }
export const buildPro = tl => {
  const id = 'pro', s = shot(id), T = s.start;
  frameShot(tl, id, {out: {opacity: 0, scale: 1.08, filter: 'blur(18px)'}});
  copyIn(tl, id, T + .2);
  const tilt = q(id, '.tilt'), cam = q(id, '.cam');
  tl.fromTo(tilt, {rotationX: 22, rotationY: -6, y: 160, opacity: 0}, {rotationX: 4, rotationY: -7, y: 0, opacity: 1, duration: 1.1, ease: 'expo.out'}, T + .05);
  const u = box(id, '.urssaf');
  tl.set(cam, {transformOrigin: `${u.x}px ${u.y}px`}, T);
  tl.to(cam, {scale: 1.13, duration: 2.6, ease: 'power2.inOut'}, T + .8);
  onDrive(id, l => {
    const w = win(id);
    if (!w.__amt) { const el = Array.from(w.document.querySelectorAll('.urssaf *')).find(e => e.children.length === 0 && /^\s*80\s*€\s*$/.test(e.textContent)); w.__amt = el || null; }
    if (w.__amt) w.__amt.textContent = Math.round(80 * ease((l - .9) / 1.1)) + ' €';
  });
};

// ---------- 8 bis. Banque : le solde, ce qu'on peut dépenser, puis le coach Titan ----------
const COACH = "### En bref\nFin de mois sereine : **412 €** sur le compte, **318 €** de marge d'ici le 30. Santé du budget : **7/10**.\n### Tu peux encore dépenser\n- Courses : **140 €**\n- Restos : **80 €** (≈ 4 Uber Eats)\n- Loisirs : **25 €**";
export function BanqueView({shot: s}) { return <div className="lay-r"><Copy s={s} kicker="Ton budget" /><AppPanel view="banque" /></div>; }
export const buildBanque = tl => {
  const id = 'banque', s = shot(id), T = s.start;
  frameShot(tl, id, {out: {opacity: 0, x: 140, filter: 'blur(16px)'}});
  copyIn(tl, id, T + .25);
  const tilt = q(id, '.tilt'), cam = q(id, '.cam');
  // entrée : la fenêtre descend du haut et se pose
  tl.fromTo(tilt, {rotationX: -20, rotationY: 8, y: -180, opacity: 0, filter: 'blur(12px)'}, {rotationX: -3, rotationY: 7, y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, ease: 'expo.out'}, T + .05);
  tl.to(tilt, {rotationY: 4, duration: 5, ease: 'none'}, T + 1.2);
  const kpi = box(id, '.bk-free'), btn = box(id, '.bk-ai .sec-head button');
  tl.set(cam, {transformOrigin: `${kpi.x}px ${kpi.y}px`}, T);
  tl.to(cam, {scale: 1.12, duration: 1.5, ease: 'power2.inOut'}, T + .8);
  tl.to(cam, {scale: 1, duration: .8, ease: 'power2.inOut'}, T + 2.2);
  tl.set(cam, {transformOrigin: `600px 560px`}, T + 3.0);
  tl.to(cam, {scale: 1.1, duration: 2.6, ease: 'power1.inOut'}, T + 3.05);
  const keys = [{at: 1.4, x: 760, y: 620}, {at: 2.4, x: btn.x, y: btn.y}, {at: 3.4, x: btn.x - 80, y: btn.y + 140}];
  onDrive(id, l => {
    const w = win(id), d = w.document;
    // le montant « par jour » se calcule
    const big = d.querySelector('.bk-free .big');
    if (big) { if (w.__perDay == null) { w.__perDay = parseFloat(big.firstChild.textContent.replace(/[^0-9,]/g, '').replace(',', '.')) || 0; } const v = w.__perDay * ease((l - .9) / 1.1); big.firstChild.textContent = v.toFixed(2).replace('.', ',') + ' €'; }
    // clic sur « Analyser tout mon budget », puis la réponse s'écrit
    const card = d.querySelector('.bk-ai'), head = card && card.querySelector('.sec-head'), b = head && head.querySelector('button');
    const busy = l >= 2.6 && l < 3.2, n = l >= 3.2 ? Math.floor((l - 3.2) * 150) : 0, key = busy + '|' + n;
    if (card && w.__bk !== key) {
      w.__bk = key;
      if (b) b.innerHTML = busy ? '<span class="spin"></span>Analyse…' : w.icon('sparkle') + (n ? "Refaire l'analyse" : 'Analyser tout mon budget');
      let txt = card.querySelector('.bk-ai-txt'), hint = head.nextElementSibling;
      if (n) { if (!txt) { txt = d.createElement('div'); txt.className = 'md bk-ai-txt'; head.after(txt); } if (hint && hint.classList.contains('hint')) hint.style.display = 'none'; txt.innerHTML = w.md(COACH.slice(0, n)); }
      else { if (txt) txt.remove(); if (hint && hint.classList.contains('hint')) hint.style.display = ''; }
    }
    paintCursor(q(id, '[data-cursor]'), l, keys, [2.6], [1.3, 3.8]);
  });
};

// ---------- 9. Ctrl K : les deux touches, puis la recherche ----------
export function CtrlkView({shot: s}) {
  return <div className="lay-b"><Copy s={s} kicker="Tout retrouver" />
    <div className="keys"><div className="key">Ctrl</div><div className="plus">+</div><div className="key k">K</div></div>
    <AppPanel view="jour" w={1440} h={900} /></div>;
}
export const buildCtrlk = tl => {
  const id = 'ctrlk', s = shot(id), T = s.start;
  frameShot(tl, id, {out: {opacity: 0, filter: 'blur(18px)'}});
  const keys = sec(id).querySelectorAll('.key'), plus = q(id, '.plus');
  tl.fromTo(keys[0], {opacity: 0, y: 60, scale: .8}, {opacity: 1, y: 0, scale: 1, duration: .45, ease: 'back.out(2)'}, T + .15);
  tl.fromTo(plus, {opacity: 0}, {opacity: 1, duration: .3}, T + .4);
  tl.fromTo(keys[1], {opacity: 0, y: 60, scale: .8}, {opacity: 1, y: 0, scale: 1, duration: .45, ease: 'back.out(2)'}, T + .67);
  tl.to(keys, {y: 14, duration: .08, ease: 'power1.in'}, T + 1.18);
  tl.to(keys, {y: 0, duration: .12, ease: 'power1.out'}, T + 1.26);
  tl.to([...keys, plus], {opacity: 0, y: -220, scale: .7, filter: 'blur(10px)', duration: .5, ease: 'power3.in'}, T + 1.5);
  copyIn(tl, id, T + 1.75);
  const tilt = q(id, '.tilt'), cam = q(id, '.cam');
  tl.fromTo(tilt, {rotationX: 30, y: 260, opacity: 0, transformOrigin: '720px 900px'}, {rotationX: 8, y: 0, opacity: 1, duration: 1.1, ease: 'expo.out'}, T + 1.6);
  tl.set(cam, {transformOrigin: '720px 260px'}, T);
  tl.fromTo(cam, {scale: 1}, {scale: 1.1, duration: 3.5, ease: 'power1.inOut'}, T + 2.4);
  onDrive(id, l => {
    const w = win(id), open = l >= 2.2;
    if (!!w.document.querySelector('#palette-root .palette') !== open) { if (open) w.openPalette(); else w.closePalette(); }
    if (open) {
      const inp = w.document.getElementById('pal-q'), v = 'notes'.slice(0, Math.max(0, Math.floor((l - 2.7) * 7)));
      if (inp && inp.value !== v) { inp.value = v; inp.dispatchEvent(new w.Event('input', {bubbles: true})); }
      if (inp) inp.blur();
    }
  });
};
export const CTRLK_TYPES = () => Array.from({length: 5}, (_, i) => 2.7 + i / 7);

// ---------- 10. fin ----------
export function OutroView() {
  return <><div className="horizon" /><div className="end-logo"><Logo cls="lgo" /></div>
    <div className="end-word"><Split text="Mon Carnet" /></div>
    <div className="end-line">Gratuit. Tes données restent sur ton PC.</div>
    <div className="end-url">github.com/Titangp1/mon-carnet</div><div className="fade-black" /></>;
}
export const buildOutro = tl => {
  const id = 'outro', s = shot(id), T = s.start, el = sec(id);
  tl.fromTo(el, {opacity: 0}, {opacity: 1, duration: .5}, T);
  tl.fromTo(q(id, '.horizon'), {y: 200, opacity: 0}, {y: 0, opacity: 1, duration: 1.8, ease: 'expo.out'}, T);
  tl.fromTo(q(id, '.end-logo'), {scale: .5, opacity: 0, y: 30}, {scale: 1, opacity: 1, y: 0, duration: .8, ease: 'back.out(1.7)'}, T + .3);
  tl.fromTo(q(id, '.lg-check'), {strokeDashoffset: 1}, {strokeDashoffset: 0, duration: .4, ease: 'power2.inOut'}, T + .7);
  reveal(tl, q(id, '.end-word'), T + .6, {stagger: .04, dur: .9});
  tl.fromTo(q(id, '.end-line'), {opacity: 0, y: 14}, {opacity: 1, y: 0, duration: .8, ease: 'expo.out'}, T + 1.3);
  tl.fromTo(q(id, '.end-url'), {opacity: 0, y: 14}, {opacity: 1, y: 0, duration: .8, ease: 'expo.out'}, T + 1.8);
  tl.fromTo(q(id, '.fade-black'), {opacity: 0}, {opacity: 1, duration: .9, ease: 'power1.in'}, s.end - 1.0);
};

// ---------- fond commun ----------
export const buildBackdrop = tl => {
  const D = 56;
  tl.fromTo('#bg .b1', {x: -60, y: 0}, {x: 260, y: 140, duration: D, ease: 'sine.inOut'}, 0);
  tl.fromTo('#bg .b2', {x: 0, y: 0}, {x: -320, y: 120, duration: D, ease: 'sine.inOut'}, 0);
  tl.fromTo('#bg .b3', {x: 0}, {x: -380, duration: D, ease: 'sine.inOut'}, 0);
};
