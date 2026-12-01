/* Carnet de démonstration (personnes et école fictives), injecté dans la page pour le tournage. */
window.DEMO_STORE = function () {
  const T = new Date(); T.setHours(12, 0, 0, 0);
  const k = (n) => { const d = new Date(T); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const dow = (T.getDay() + 6) % 7; const wk = (i) => k(i - dow); // i = 0 lundi de cette semaine
  let n = 0; const id = () => 'demo-' + (++n);
  const ev = (titre, date, heure, duree, cat, lieu, allDay) => ({ id: id(), titre, date, heure: allDay ? '' : heure, duree: allDay ? 0 : duree, allDay: !!allDay, lieu: lieu || '', note: '', cat, serie: null, source: 'manuel', created: 1 });
  const events = [
    ev('Révisions cryptographie', wk(2), '18:00', 90, 'revision', 'Bibliothèque'),
    ev('Salle de sport', wk(3), '19:00', 60, 'sport', 'Fitness Park'),
    ev('Dentiste', wk(4), '16:30', 45, 'sante', 'Cabinet Dr Roux'),
    ev('Anniversaire de Léa', wk(5), '', 0, 'perso', '', true),
    ev('Révisions réseaux', wk(6), '10:00', 120, 'revision', ''),
    ev('Cinéma avec Hugo', wk(5), '20:30', 150, 'sortie', 'Pathé'),
  ];
  const taches = [
    { id: id(), titre: 'Rendre le rapport du projet réseau', echeance: wk(4), fait: false, created: 1 },
    { id: id(), titre: 'Réviser le partiel de cryptographie', echeance: wk(3), fait: false, created: 2 },
    { id: id(), titre: 'Envoyer la facture à Mme Bernard', echeance: wk(1), fait: false, created: 3 },
    { id: id(), titre: 'Imprimer le support Python', echeance: '', fait: true, created: 4 },
    { id: id(), titre: 'Réserver la salle pour le groupe', echeance: wk(7), fait: false, created: 5 },
  ];
  const c1 = { id: id(), nom: 'Mme Bernard', adresse: '8 rue des Tilleuls, Lyon', tel: '06 00 00 00 01', email: '', note: 'Ordinateur portable lent', created: 1, materiel: [] };
  const c2 = { id: id(), nom: 'M. Petit', adresse: '21 avenue Foch, Lyon', tel: '06 00 00 00 02', email: '', note: '', created: 2, materiel: [] };
  const c3 = { id: id(), nom: 'Famille Moreau', adresse: '3 place Bellecour, Lyon', tel: '06 00 00 00 03', email: '', note: 'Box internet', created: 3, materiel: [] };
  const rdv = (c, date, heure, f, prix, statut, payeLe) => ({ id: id(), clientId: c.id, date, heure, duree: 60, forfaitId: 'x', forfaitNom: f, prix, statut, payeLe: payeLe || '', payMode: payeLe ? 'virement' : '', adresse: '', note: '', created: 1 });
  const rdvs = [
    rdv(c1, wk(2), '17:00', 'Dépannage express', 45, 'prevu'),
    rdv(c2, wk(5), '14:00', 'Nouvel appareil prêt à l\'emploi', 80, 'prevu'),
    rdv(c3, k(-6), '17:30', 'Check-up sécurité', 60, 'fait'),
    rdv(c1, k(-12), '18:00', 'Cours à domicile', 40, 'paye', k(-12)),
    rdv(c2, k(-20), '14:00', 'Dépannage express', 45, 'paye', k(-19)),
    rdv(c3, k(-33), '10:00', 'Nouvel appareil prêt à l\'emploi', 80, 'paye', k(-33)),
  ];
  const note = (titre, date, val, det, src) => ({ id: id(), titre, type: 'projet', date, note: val, sur: 20, coef: 1, details: det || [], source: src || 'mail', prof: 'Mme Durand', seen: true, hidden: false, edited: false, created: Date.parse(date) });
  const notes = [
    note('Réseaux et protocoles', k(-300), 11.5, [{ label: 'QCM', poids: 30, note: 10, sur: 20 }, { label: 'Soutenance', poids: 70, note: 12, sur: 20 }]),
    note('Linux : administration système', k(-250), 12),
    note('Python pour la sécurité', k(-200), 14, [], 'manuel'),
    note('Cryptographie appliquée', k(-150), 13.5),
    note('Sécurité des applications web', k(-40), 16.4, [{ label: 'QCM travaux préparatoires', poids: 10, note: 19, sur: 20 }, { label: 'Analyse de la menace', poids: 30, note: 16, sur: 20 }, { label: 'Rapport technique', poids: 30, note: 16, sur: 20 }, { label: 'Soutenance', poids: 30, note: 15, sur: 20 }]),
    note('Supervision et administration', k(-4), 15.5, [{ label: 'QCM', poids: 20, note: 17, sur: 20 }, { label: 'Livrable', poids: 40, note: 15, sur: 20 }, { label: 'Soutenance', poids: 40, note: 15.5, sur: 20 }]),
  ];
  const settings = {
    onboarded: true, tourDone: true, prenom: 'Camille', proNom: 'Camille Martin', ecole: 'École du Numérique', autoEcole: 'du Centre', modEcole: true, modConduite: true, modPro: true,
    theme: 'dark', effets: 'complet', icalUrl: 'https://edt.ecole-numerique.example/camille.ics', saroolOn: true, moniteurPref: 'Karim', autoOn: true, autoMode: 'auto', heuresSemaine: 3, heuresAvant: 12,
    mailUser: 'camille.martin@ecole-numerique.example', mailSenders: 'durand@ecole-numerique.example', mailDomains: 'ecole-numerique.example', notesObjectif: 14,
    proAdresse: '5 rue des Lilas, 69003 Lyon', siret: '000 000 000 00000', proDebut: k(-120), setupHidden: true, briefOn: false, notifMail: false, notifCours: false, notifPermis: false, rappel: 0,
  };
  const permis = [-9, -5, -2, 1, 5, 8].map((d, i) => { const date = k(d); return { uid: 'permis-' + date, kind: 'permis', simu: i === 0, titre: i === 0 ? 'Leçon sur simulateur' : 'Leçon de conduite', lieu: 'Moniteur : Karim B.', desc: 'Auto-école (Sarool)', date, heure: i % 2 ? '18:00' : '10:00', duree: 60, allDay: false }; });
  const titan = [
    { role: 'user', content: 'Ajoute une séance de révisions jeudi à 18 h', at: Date.now() - 600000 },
    { role: 'assistant', content: 'C\'est fait : « Révisions cryptographie » jeudi de 18 h à 19 h 30. Tu as cours jusqu\'à 17 h ce jour-là, donc ça tient sans rien chevaucher.', at: Date.now() - 590000 },
    { role: 'user', content: 'Quelle est ma moyenne et qu\'est-ce que je dois travailler ?', at: Date.now() - 300000 },
    { role: 'assistant', content: 'Ta moyenne est de 13,82/20, en hausse sur tes trois dernières notes (15,3 contre 12,3 avant). Ton point le plus faible est la soutenance : entraîne-toi à présenter ton prochain projet à voix haute, en 10 minutes chrono.', at: Date.now() - 290000 },
  ];
  return { data: { version: 3, clients: [c1, c2, c3], rdv: rdvs, taches, factures: [], events, notes, settings, notifs: [], permisLog: [
    { id: id(), type: 'booked', text: 'Leçon réservée ' + k(5) + ' à 18:00 avec Karim B.', auto: true, at: Date.now() - 3600000 },
    { id: id(), type: 'info', text: 'Aucun créneau compatible vendredi', auto: true, at: Date.now() - 7200000 } ], banque: DEMO_BANK(k) }, permis, titan };
};
/* Compte en banque fictif de Camille (3 mois d'opérations, tirage déterministe) */
window.DEMO_BANK = function (k) {
  let seed = 7, n = 0;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const ops = [], add = (d, label, raw, cat, amount) => ops.push({ id: 'bk-' + (++n), acct: 'demo0001', date: k(d), label, raw: raw || label.toUpperCase(), cat: cat || '', amount: Math.round(amount * 100) / 100, pending: false });
  const day = (d) => Number(k(d).slice(8));
  for (let d = -85; d <= 0; d++) {
    const dm = day(d);
    if (dm === 1) add(d, 'Virement Parents', 'VIR SEPA PARENTS', 'Virements reçus', 300);
    if (dm === 5) add(d, 'CAF', 'VIR CAF APL', 'Allocations', 180);
    if (dm === 8) add(d, 'Free Mobile', 'PRLV FREE MOBILE', 'Abonnements & téléphonie', -9.99);
    if (dm === 12) add(d, 'Netflix', 'CARTE NETFLIX.COM', '', -8.99);
    if (dm === 20) add(d, 'Spotify', 'CARTE SPOTIFY', '', -5.99);
    const x = rnd();
    if (x < .17) add(d, 'Lidl', 'CARTE LIDL', 'Alimentation', -(12 + rnd() * 28));
    else if (x < .29) add(d, 'Uber Eats', 'CARTE UBER *EATS', 'Restaurants, bars, discothèques…', -(9 + rnd() * 13));
    else if (x < .37) add(d, "McDonald's", 'CARTE MCDONALDS', '', -(6 + rnd() * 6));
    else if (x < .45) add(d, 'SNCF', 'CARTE SNCF-VOYAGEURS', 'Transports longue distance (avions, trains…)', -10.8);
    else if (x < .51) add(d, 'Amazon', 'CARTE AMAZON PAYMENTS', 'Livres, cd/dvd, bijoux, jouets…', -(8 + rnd() * 22));
    else if (x < .56) add(d, 'Cinéma Pathé', 'CARTE PATHE', '', -11.5);
    else if (x < .74) add(d, 'Cup Service', 'CARTE CUP SERVICE', 'Alimentation', -(rnd() < .5 ? .5 : 1.2));
  }
  return { accounts: [{ key: 'demo0001', label: 'Compte courant', num: '4821', solde: 412.3, avenir: 409.9, at: Date.now() - 120000 }], ops, rules: {}, over: {}, budgets: {}, reserve: 50, at: Date.now() - 120000, ai: null };
};
/* État vivant (emploi du temps, mails, créneaux Sarool) : impossible à charger en mode navigateur, on l'injecte */
window.DEMO_LIVE = function () {
  const T = new Date(); T.setHours(12, 0, 0, 0);
  const k = (n) => { const d = new Date(T); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const dow = (T.getDay() + 6) % 7; const wk = (i) => k(i - dow);
  const c = (i, titre, heure, duree, lieu) => ({ uid: 'c' + i + heure, titre, lieu, desc: '', date: wk(i), heure, duree, allDay: false });
  S.cours = [c(0, 'Réseaux et protocoles', '09:00', 180, 'Salle B204'), c(0, 'Python pour la sécurité', '13:30', 180, 'Salle C101'), c(1, 'Cryptographie', '09:00', 180, 'Amphi A'),
    c(2, 'Linux administration', '09:00', 180, 'Salle B204'), c(3, 'Projet tutoré', '13:30', 210, 'Salle D002'), c(4, 'Anglais technique', '09:00', 120, 'Salle C105'),
    c(7, 'Réseaux et protocoles', '09:00', 180, 'Salle B204'), c(8, 'Partiel de cryptographie', '09:00', 120, 'Amphi A')];
  S.coursAt = Date.now() - 120000;
  const m = (i, name, addr, subj, text, days, seen, att) => ({ id: 'm' + i, uid: i, from: { name, address: addr }, to: [{ name: 'Camille Martin', address: 'camille.martin@ecole-numerique.example' }], subject: subj, date: new Date(Date.now() - days * 86400000).toISOString(), seen, flagged: false, att: att || [], parts: {}, text, snippet: text.replace(/\s+/g, ' ').slice(0, 200) });
  S.mail.account = 'camille.martin@ecole-numerique.example'; S.mail.checked = true; S.mail.at = Date.now() - 60000;
  S.mail.list = [
    m(1, 'Mme Durand', 'durand@ecole-numerique.example', 'Notes projet : « Supervision et administration »', 'Bonjour Camille,\n\nTu trouveras ci-dessous ta note pour le projet Supervision et administration.\n\nQCM (20%) : 17/20\nLivrable (40%) : 15/20\nSoutenance (40%) : 15,5/20\n\nNote finale : 15,5/20\n\nBonne journée à toi,\nMme Durand\nCoordinatrice pédagogique', 0.2, false),
    m(2, 'M. Lefèvre', 'lefevre@ecole-numerique.example', 'Rappel : partiel de cryptographie mardi prochain', 'Bonjour à tous,\n\nPetit rappel : le partiel de cryptographie aura lieu mardi prochain à 9 h en amphi A. Durée 2 h, calculatrice autorisée.\n\nBon courage dans vos révisions !\nM. Lefèvre', 0.8, false),
    m(3, 'Scolarité', 'scolarite@ecole-numerique.example', 'Changement de salle demain', 'Bonjour,\n\nLe cours de cryptographie de demain matin aura lieu en Amphi A au lieu de la salle B204.\n\nLa scolarité', 1.2, true),
    m(4, 'Mme Nguyen', 'nguyen@ecole-numerique.example', 'Support du cours Python (séance 6)', 'Bonjour,\n\nVous trouverez en pièce jointe le support de la séance 6 et les exercices à faire pour la semaine prochaine.\n\nMme Nguyen', 2.5, true, [{ name: 'Python-seance-6.pdf', size: 482000, type: 'application/pdf', part: '2' }]),
    m(5, 'M. Lefèvre', 'lefevre@ecole-numerique.example', 'Groupes de projet : constitution avant vendredi', 'Bonjour à toutes et à tous,\n\nMerci de constituer vos groupes de 4 avant vendredi et de m\'envoyer la liste.\n\nM. Lefèvre', 4, true),
    m(6, 'Mme Durand', 'durand@ecole-numerique.example', 'Notes projet : « Sécurité des applications web »', 'Bonjour Camille,\n\nTu trouveras ci-dessous ta note pour le projet Sécurité des applications web.\n\nNote finale : 16,4/20\n\nBonne journée,\nMme Durand', 40, true),
  ];
  const slot = (d, h, f, mon, i) => ({ id: 's' + i, kind: 'dispo', start: wk(d) + 'T' + h, end: wk(d) + 'T' + f, moniteur: mon, lieu: 'Agence du Centre', rdv: '' });
  S.sarool.at = Date.now() - 300000;
  S.sarool.weeks = [{ start: wk(0), events: [slot(1, '17:00', '18:00', 'Karim B.', 1), slot(2, '12:00', '13:00', 'Karim B.', 2), slot(2, '18:00', '19:00', 'Sophie L.', 3), slot(3, '07:00', '08:00', 'Karim B.', 4), slot(4, '17:30', '18:30', 'Karim B.', 5), slot(5, '11:00', '12:00', 'Sophie L.', 6)] },
    { start: wk(7), events: [slot(8, '18:00', '19:00', 'Karim B.', 7), slot(9, '17:00', '18:00', 'Karim B.', 8)] }];
  if (typeof CMEMO !== 'undefined') { CMEMO.all = null; CMEMO.p = null; }
  window.syncInfo = function () { return ['ok', 'Enregistré sur ce PC']; };
  render(); renderChrome();
};
