/* Notifications Windows soignées : nom « Mon Carnet » et logo (raccourci du menu Démarrer lié à l'identifiant de l'appli),
   en-tête par rubrique, deux niveaux d'importance :
   - urgent : reste à l'écran jusqu'à ce que tu réagisses, son de rappel, boutons Ouvrir / Ignorer ;
   - normal : notification classique qui file dans le centre de notifications. */
const { app, Notification, shell } = require('electron');
const path = require('path');
const fs = require('fs');

const AUMID = 'fr.moncarnet.app';
const CATS = { cours: 'Cours', mail: 'Mails', permis: 'Conduite', note: 'Notes', agenda: 'Agenda', banque: 'Banque', rappel: 'Rappels', carnet: 'Mon Carnet' };

/* Sans raccourci portant l'identifiant de l'appli, Windows affiche « fr.moncarnet.app » au lieu du nom et du logo. */
function ensureShortcut() {
  if (process.platform !== 'win32' || !app.isPackaged) return;
  try {
    const lnk = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Mon Carnet.lnk');
    const want = { target: process.execPath, appUserModelId: AUMID, icon: process.execPath, iconIndex: 0, description: 'Mon Carnet', cwd: path.dirname(process.execPath) };
    let cur = null;
    try { if (fs.existsSync(lnk)) cur = shell.readShortcutLink(lnk); } catch (e) { cur = null; }
    if (cur && cur.target === want.target && cur.appUserModelId === AUMID) return;
    shell.writeShortcutLink(lnk, cur ? 'replace' : 'create', want);
  } catch (e) { /* sans raccourci, les notifications restent possibles */ }
}

/* Le logo doit être un vrai fichier (Windows ne lit pas dans app.asar) */
let logo = null;
function logoPath() {
  if (logo && fs.existsSync(logo)) return logo;
  try {
    const dst = path.join(app.getPath('userData'), 'notif-logo.png');
    if (!fs.existsSync(dst)) fs.writeFileSync(dst, fs.readFileSync(path.join(__dirname, '..', 'build', 'icon.png')));
    logo = dst;
  } catch (e) { logo = null; }
  return logo;
}
const x = (s) => String(s == null ? '' : s).replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));

function toastXml(o) {
  const cat = CATS[o.cat] ? o.cat : 'carnet';
  const img = logoPath();
  const urgent = !!o.urgent;
  return '<toast launch="open" activationType="foreground"' + (urgent ? ' scenario="reminder"' : '') + '>' +
    '<header id="' + cat + '" title="' + x(CATS[cat]) + '" arguments="cat=' + cat + '"/>' +
    '<visual><binding template="ToastGeneric">' +
    '<text hint-maxLines="2">' + x((urgent ? '⚠ ' : '') + o.title) + '</text>' +
    (o.body ? '<text>' + x(o.body) + '</text>' : '') +
    '<text placement="attribution">' + (urgent ? 'Urgent' : 'Pour info') + '</text>' +
    (img ? '<image placement="appLogoOverride" hint-crop="circle" src="' + x('file:///' + img.replace(/\\/g, '/')) + '"/>' : '') +
    '</binding></visual>' +
    (urgent ? '<actions><action content="Ouvrir" arguments="open" activationType="foreground"/><action content="Ignorer" arguments="dismiss" activationType="system"/></actions>' : '') +
    '<audio src="ms-winsoundevent:Notification.' + (urgent ? 'Reminder' : 'Default') + '"' + (o.silent ? ' silent="true"' : '') + '/>' +
    '</toast>';
}

const live = new Set(); /* garde une référence, sinon le clic peut être perdu */
function show(o, onClick) {
  if (!Notification.isSupported()) return false;
  try {
    const opts = process.platform === 'win32' ? { toastXml: toastXml(o) } : { title: o.title, body: o.body || '', silent: !!o.silent, urgency: o.urgent ? 'critical' : 'normal' };
    const n = new Notification(opts);
    live.add(n);
    const done = () => live.delete(n);
    n.on('click', () => { done(); if (onClick) onClick(); });
    n.on('close', done);
    n.on('failed', done);
    n.show();
    return true;
  } catch (e) { return false; }
}

module.exports = { ensureShortcut, show, toastXml };
