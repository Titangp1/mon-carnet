// Mon Carnet en 90 secondes : une journée avec le carnet (carnet de démonstration fictif).
// Direction (DIRECTION.md) : l'appli réelle, dans sa propre nuit bleu-violet ; chaque scène = un moment de la journée,
// un seul sujet à l'écran, le pointeur fait ce que dit la voix.

// Une scène d'appli : l'enregistrement dans un cadre de fenêtre, et une étiquette discrète « moment de la journée ».
function app(s, name, moment) {
  return s.recording(name, { frame: 'window', url: 'Mon Carnet', at: 0 });
}

export default {
  intro(s) {
    s.camera([]);
    const { top, h, w } = s.safe;
    const u = Math.min(w, h) / 100;
    s.image('assets/logo.png', { x: s.cx, y: top + h * 0.28, w: u * 22, shadow: false, at: -1 });
    s.title('*Mon Carnet*', { y: top + h * 0.56, size: u * 13, at: -1 });
    const xs = [0, 1, 2, 3].map((i) => s.cx + (i - 1.5) * u * 19);
    ['Agenda', 'Notes', 'Conduite', 'Titan AI'].forEach((t, i) => s.text(t, { x: xs[i], y: top + h * 0.78, size: u * 3.6, color: 'muted', bg: 'surface', padding: u * 1.4, radius: u * 3, at: s.cue('activité') + i * 0.15 }));
  },

  matin(s) { app(s, 'matin', 'Le matin'); },
  agenda(s) { app(s, 'agenda', 'Ta semaine'); },
  mails(s) { app(s, 'mails', 'Un message du prof'); },
  notes(s) { app(s, 'notes', 'Une note tombe'); },
  conduite(s) { app(s, 'conduite', 'Le permis'); },
  titan(s) { app(s, 'titan', 'Ton assistant'); },
  pro(s) { app(s, 'pro', 'Ton activité'); },
  recherche(s) { app(s, 'recherche', 'Ctrl K'); },

  outro(s) {
    s.camera([]);
    const { top, h, w } = s.safe;
    const u = Math.min(w, h) / 100;
    s.image('assets/logo.png', { x: s.cx, y: top + h * 0.12, w: u * 14, shadow: false, at: 0 });
    const xs = [0, 1, 2].map((i) => s.cx + (i - 1) * u * 40);
    [['download', 'Télécharge le zip', 'Télécharge-le'], ['folder-open', 'Extrais-le', 'extrais'], ['rocket', 'Lance Mon Carnet', 'lance']].forEach(([ic, label, cue], i) =>
      s.icon(ic, { x: xs[i], y: top + h * 0.42, size: u * 11, bg: 'circle', color: 'accent', label, labelSize: u * 3.6, at: cue }));
    s.text('github.com/Titangp1/mon-carnet', { y: top + h * 0.72, size: u * 4.4, font: 'mono', at: 'GitHub' });
    s.icon('sparkles', { x: s.cx, y: top + h * 0.86, size: u * 6, color: 'purple', label: 'Visite guidée', labelSize: u * 3.2, at: '#visite' });
  },
};
