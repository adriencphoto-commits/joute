/* ============================================================
   LE DUEL À DEUX : chacun galope chez soi, le départ est donné à la
   même seconde. Ma lance est jugée sur mon appareil, celle de mon
   ami sur le sien, et la perte est annoncée à l'autre.
   Paquet rapide : [1] passe, [2] avancée, [3] vitesse, [4..6] tête,
   [7..9] regard, [10..12] poignée, [13..15] direction, [16] brisée,
   [17..19] mon écu : c'est là que mon ami le voit et qu'il le touche.
   ============================================================ */
const ligne = new Net('ludaro-joute-v1-', 'joute-duel'), LIGNE_OK = !!window.RTCPeerConnection && !/claude/.test(location.hostname) && window.origin !== 'null';
const TENUE = 1.5, MANCHES = 2, HEURES = ['jour', 'rasant', 'nuit', 'orage'], plaqueAmi = Id.plaque(scene, face, TEXTE, 3.4), mVoix = mat('vue de l’ami', { c: '#0c0a09', r: 1, env: 0.1 }); plaqueAmi.m.renderingGroupId = 1;
const duel = {
  n: 0, score: [0, 0], pret: false, amiPret: false, amiLa: false, chute: false, ecu: 0, attend: null, dit: false, fini: false, depart: 0,
  get on() { return mode === 'duel' && etat === 'jeu'; }, get nom() { return ligne.nom; }, get nomB() { return ligne.autre.nom || 'ton ami'; },
  chevalier() { // l'ami, à ses couleurs, son couvre-chef posé sur le heaume
    const q = ligne.autre, A = { ...blason(q), nom: ligne.nom }; ligne.vu = q.nom + q.c + q.h; const r = appeler('ami' + q.c + q.h, A); r.A.nom = ligne.nom; r.max = r.tenue = TENUE; r.ch.vue.material = mVoix; plaqueAmi.ecrire(q); return r;
  },
  /* ---------- entrer en lice, se dire prêt, partir ensemble ---------- */
  entrer() {
    son.init(); pleinEcran(true); fondu(() => { film.ranger(); if (aTerre) remonter(); mode = 'duel'; etat = 'jeu'; passe = 0; dernier = null; this.fini = false; this.chute = false; this.ecu = 0; this.pret = false; this.attend = null; maTenue.v = MATENUE; mien.racine.setEnabled(true); lance.racine.setEnabled(true); quint.racine.setEnabled(false); ambiancer(this.heure()); this.chevalier(); placer(); ligne.tell({ k: 'la', v: true }); drawRang(); });
  },
  heure() { return HEURES[(this.score[0] + this.score[1]) % HEURES.length]; },
  dire(v) { if (this.pret === v) return; this.pret = v; ligne.tell({ k: 'pret', v }); this.redire(); this.partir(); },
  partir() { // l'hôte donne le départ, avec l'état exact des deux cavaliers
    if (!ligne.host || !this.on || !this.pret || !this.amiPret || phase !== 'arme' || this.depart) return; this.n++; if (this.fini) { this.score = [0, 0]; this.fini = false; }
    ligne.tell({ k: 'sonne', n: this.n, s: [this.score[1], this.score[0]], t: [riv.tenue / riv.max, maTenue.v / MATENUE], e: [riv.ch.perdu.ecu, this.ecu] }); this.compter(0.55);
  },
  compter(d) { clearTimeout(this.depart); this.depart = setTimeout(() => { this.depart = 0; if (!this.on || phase !== 'arme' || ligne.cut) return; this.pret = this.amiPret = false; this.dit = false; this.chute = false; this.attend = null; reprendre(); sonner(); }, Math.max(60, d * 1000)); },
  carte() { // entre deux passes
    const d = dernier, k = this.ecu, S = this.score, note = S[0] || S[1] ? `Manches gagnées, toi ${S[0]}, ${this.nom} ${S[1]}. ` : `Le premier à ${MANCHES} manches l’emporte. `;
    const geste = xrOn ? 'Serre la lance pour te dire prêt. L’écu est à ton autre bras, porte-le sur la forme rouge.' : TACTILE ? 'Glisse pour viser, touche « Frappe » quand le cercle se referme. À gauche, porte l’écu là où il vise.' : 'La souris vise, un clic frappe. Les flèches haut et bas portent l’écu là où il vise.';
    const etatAmi = ligne.cut ? 'Liaison coupée, elle revient toute seule.' : !this.amiLa ? `${this.nom} n’est pas encore en lice.` : this.amiPret ? (this.pret ? 'En selle !' : `${this.nom} est en selle et t’attend.`) : this.pret ? `On attend ${this.nomB}.` : '';
    carte({ frais: 1, t: d ? d.t : 'Contre ' + this.nomB, x: (d ? d.x + ' ' : note) + (d && !this.fini && (S[0] || S[1]) ? note : '') + (k === 2 ? 'Tu n’as plus d’écu. ' : k === 1 ? 'Ton écu est fendu. ' : '') + (d ? '' : geste + ' ') + etatAmi, a: riv.A, j: [['Toi', maTenue.v / MATENUE], [this.nom, riv.tenue / riv.max]], b: [[this.pret ? 'Prêt, on attend' : this.fini ? (tri.on ? 'Voir le résultat' : 'Revanche') : passe ? 'Charger encore' : 'Charger', () => tri.on && this.fini ? tri.fini(this.score[0] > this.score[1], false, `${this.score[0]} manche${this.score[0] > 1 ? 's' : ''} à ${this.score[1]}.`) : this.dire(true), 1], this.micro(), ['Quitter', () => this.quitter()]], lance: tri.on && this.fini ? 0 : 1 });
  },
  micro() { return [ligne.voix.mic ? 'Micro ouvert' : 'Micro coupé', () => ligne.voix.toggle()]; },
  redire() { if (!courante || !courante.frais) return; if (etat === 'accueil') { if (xrOn) this.carteXR(); } else if (aPied()) { if (phase === 'arme') tri.carteLigne(); } else if (phase === 'arme') this.carte(); else if (courante.t === 'Duel en ligne') this.pause(); },
  pause() { carte({ frais: 1, t: 'Duel en ligne', x: `${this.nom} ne peut pas s’arrêter en plein galop, la passe continue.`, b: [['Reprendre', () => { carte(null); if (phase === 'arme') this.carte(); }, 1], this.micro(), ['Quitter', () => this.quitter()]] }); },
  quitter() { ligne.tell({ k: 'la', v: false }); this.dire(false); quitter(); },
  /* ---------- les coups ---------- */
  porter() { // ma lance vient de toucher : je l'annonce
    if (this.dit || !L.touche || !L.coup) return; this.dit = true; ligne.tell({ k: 'touche', n: this.n, z: L.coup[0], f: L.coup[1], t: riv.tenue / riv.max, e: riv.ch.perdu.ecu, v: riv.vaincu });
  },
  encaisser(m) { // sa lance m'a touché, chez lui
    if (!this.on || m.n !== this.n || this.recu === m.n) return; this.recu = m.n; const z = ['ecu', 'heaume', 'torse', 'bras', 'jambe', 'cheval', 'glisse'].includes(m.z) ? m.z : 'ecu', f = clamp(+m.f || 0, 0, 2); maTenue.v = clamp(+m.t || 0) * MATENUE; const avant = this.ecu; this.ecu = clamp(m.e | 0, 0, 2); monEcu(); maTouche = { z, f }; menacer(null, 0); const pare = z === 'ecu' && !m.v;
    if (z === 'glisse') { son.fer(null, 0.8); vibrerTout(0.4, 60); return; } if (z === 'ecu' && xrOn) pc.copyFrom(targe.position); else pc.set(z === 'heaume' ? tete.p.x : tete.p.x * 0.6 - 0.10, z === 'heaume' ? tete.p.y : tete.p.y - 0.47, -0.3); if (riv) { riv.l.briser(); volerBout(riv.l, 1); } if (z === 'cheval') { dire('Coup bas', `${this.nom} a touché ton cheval`); son.choc(pc, 0.6); return; }
    eclater(pc, V(0, 0, 1), 3); son.choc(pc, 1, z === 'heaume'); if (this.ecu > avant) son.choc(null, 0.6); if (pare && xrOn) vibrer(monBras(), 1, 220); else vibrerTout(1, 200); if (!pare) noir.eclair = 0.34; if (!xrOn) secousse = pare ? 0.7 : 1.3; foule.but = 0.8; if (L.touche) { L.w.x += hasard(1, 2); L.w.y += hasard(0.6, 1.8); }
    if (m.v) { this.chute = true; this.attend = 1; } else if (!L.touche) dire(pare ? 'Paré !' : z === 'heaume' ? 'Pris au heaume' : 'Pris de face', pare ? (this.ecu > avant ? (this.ecu === 2 ? 'ton écu vole en éclats' : 'ton écu se fend') : '') : 'tu restes en selle');
  },
  tomber() { // une fois croisés : ma propre lance a eu sa chance
    this.attend = null; terre(); carte({ t: 'Désarçonné', x: riv.vaincu ? 'Vous roulez tous les deux dans le sable.' : `${this.nom} t’envoie au sol.`, a: riv.A, b: [] });
  },
  finir() { // la passe est finie, des deux côtés
    if (noir.fn) return; const moi = this.chute, lui = !!riv.vaincu; passe++; if (dernier && maTouche && !moi && !lui && maTouche.z !== 'glisse') dernier.x += maTouche.z === 'cheval' ? ` ${this.nom} a touché ton cheval.` : maTouche.z === 'ecu' ? ' Ton écu a arrêté sa lance.' : ` ${this.nom} t’a touché aussi.`;
    if (moi || lui) { passe = 0; if (moi && lui) dernier = { t: 'Tous les deux au sol', x: 'Personne ne gagne la manche, on recommence.' }; else { this.score[moi ? 1 : 0]++; const fin = Math.max(...this.score) >= MANCHES; dernier = fin ? { t: moi ? `${this.nom} l’emporte` : 'Tu l’emportes', x: `${this.score[0]} manche${this.score[0] > 1 ? 's' : ''} à ${this.score[1]}.` } : { t: moi ? 'Manche perdue' : 'Manche gagnée', x: '' }; this.fini = fin; if (fin && !moi) son.victoire(); } }
    fondu(() => { if (!this.on) return; if (moi || lui) { maTenue.v = MATENUE; this.ecu = 0; ambiancer(this.heure()); mien.racine.setEnabled(true); ramasser(); this.chevalier(); } this.chute = false; placer(); });
  },
  /* ---------- montrer ce que je fais ---------- */
  envoyer() { const n = performance.now(); if (!ligne.on || etat !== 'jeu' || mode !== 'duel' || n - (this.te || 0) < 24) return; this.te = n; const _g3 = ecuCorps(); ligne.montrer([this.n, s, v, tete.p.x, tete.p.y, tete.p.z, tete.f.x, tete.f.y, tete.f.z, L.p.x, L.p.y, L.p.z, L.dir.x, L.dir.y, L.dir.z, +lance.brisee, _g3.x, _g3.y, _g3.z]); },
  /* le cavalier d'en face */
  vivre(dt) {
    const r = riv, c = r.ch, D = -(monde.position.z + face.position.z), g = ligne.frais ? ligne.geste : null; r.v = phase === 'charge' ? Math.min(V1, r.v + 3.4 * dt) : phase === 'passe' || phase === 'terre' ? (r.s < ECART - 10 ? Math.max(3.2, r.v - 1.6 * dt) : Math.max(0, r.v - 5 * dt)) : 0; r.s += r.v * dt;
    if (g && phase === 'charge' && g[1] === this.n && D > 6) { const q = g[2] + g[3] * ((performance.now() - ligne.gesteT) / 1000 + ligne.lat); if (Math.abs(q - r.s) < 12) r.s += (q - r.s) * (1 - Math.exp(-dt * 5)); }
    r.c.vivre(dt, r.v); if (phase === 'terre') face.position.z = -ECART + r.s; const v0 = Id.lueur.suivre(ligne.voix.niveau(), dt); Id.lueur.teindre(mVoix, ligne.autre); if (v0 > 0.05) mVoix.emissiveColor.scaleInPlace(2.2); plaqueAmi.placer(phase !== 'charge' || D > 16, 0, 3.55, 0); { const k = clamp(Math.abs(D) / 14, 1, 3); plaqueAmi.m.scaling.set(k, k, k); }
    if (c.libre) { c.choir(dt, (p, e) => { _c.copyFrom(p); _c.z += monde.position.z; son.chute(_c, e); souffler(p); }); return; }
    const k = 1 - Math.exp(-dt * 20); if (g) { c.pench += (clamp(Math.atan2(g[4], Math.max(0.4, g[5] - 1.72)), -0.6, 0.6) - c.pench) * k; _w.set(-g[7], -g[8], -g[9]); if (_w.lengthSquared() > 0.5) { c.regard = c.regard || V(0, 0, 1); B.Vector3.LerpToRef(c.regard, _w, k, c.regard); } _u.set(g[13], g[14], g[15]); if (_u.lengthSquared() < 0.5) _u.copyFrom(DEBOUT); _r.set(clamp(g[10], -0.7, 0.9), clamp(g[11], 1.2, 2.5), clamp(g[12], -0.8, 0.4)); } else { c.pench += (0 - c.pench) * k; _u.copyFrom(DEBOUT); _r.copyFrom(FOURREAU); }
    B.Vector3.LerpToRef(r.dir, _u, k, r.dir); r.dir.normalize(); if (g && g.length > 19) { _w.set(clamp(g[17], -0.3, 0.5), clamp(g[18], -0.4, 0.45), clamp(g[19], -0.35, 0.15)); B.Vector3.LerpToRef(r.gd, _w, k, r.gd); } r.pg = r.pg || V(0.31, 1.95, -0.24); B.Vector3.LerpToRef(r.pg, _r, k, r.pg); c.asseoir(dt, { t: T, w: r.c.ph * TAU, g: r.c.g, poing: _r.copyFrom(r.pg), dir: r.dir, garde: r.gd }); r.l.poser(c.q.WR, r.dir);
    if (phase !== 'charge' || r.vaincu || r.l.brisee || this.recu === this.n) { menacer(null, D); return; } r.l.pointe(pa); B.Vector3.TransformCoordinatesToRef(pa, r.c.selle.computeWorldMatrix(true), pa); rig.computeWorldMatrix(true).invertToRef(_i); B.Vector3.TransformCoordinatesToRef(pa, _i, pa); r.touche = false; const x = r.dev.x, y = r.dev.y, p = r.pare; menacer(D < 20 ? pa : null, D); parer(r, pa, D); if (r.pare === 1 && p !== 1) ligne.tell({ k: 'pare', n: this.n, x: r.dev.x - x, y: r.dev.y - y });
  },
  /* ---------- la carte dans le casque, avant d'entrer en lice ---------- */
  carteXR() {
    const st = ligne.status, r = ['Retour', menuXR]; if (ligne.on) return carte({ frais: 1, t: 'Contre ' + this.nomB, x: this.amiLa ? `${this.nom} est déjà en lice.` : `${this.nom} est relié à toi.`, b: [['Entrer', () => tri.entrerLigne(), 1], [NOMEP[tri.quoi], () => { const K = Object.keys(NOMEP); tri.changer(K[(K.indexOf(tri.quoi) + 1) % K.length]); }], this.micro(), r] });
    if (st === 'attente') return carte({ frais: 1, t: ligne.code.replace(/(...)/, '$1 '), x: 'Donne ce code à ton ami. Il ouvre la joute, choisit « À deux » et le tape.', b: [['Fermer', () => { ligne.close(); }], r] });
    if (this.saisie !== null && this.saisie !== undefined) return carte({ frais: 1, t: this.saisie.padEnd(6, '·').replace(/(...)/, '$1 '), pave: 1, b: [['Rejoindre', () => this.rejoindre(this.saisie), 1], ['Effacer', () => { this.saisie = this.saisie.slice(0, -1); this.carteXR(); }], ['Retour', () => { this.saisie = null; this.carteXR(); }]] });
    carte({ frais: 1, t: 'À deux', x: ligne.err || { ouverture: 'Ouverture de la lice…', recherche: 'Recherche de ton ami…', parti: 'Ton ami est parti.' }[st] || 'Ouvre une lice et donne le code, ou tape celui de ton ami.', b: [['Ouvrir une lice', () => ligne.create(), 1], ['J’ai un code', () => { this.saisie = ''; this.carteXR(); }], r] });
  },
  rejoindre(c) { if (!/^\d{6}$/.test(c)) { ligne.err = 'Le code a six chiffres.'; this.saisie = null; return ligne.change(); } this.saisie = null; ligne.join(c); },
};
ligne.sauve = () => ({ s: duel.score });
ligne.dit = m => {
  if (aPied() && tri.enLigne && EPREUVES[mode].recevoir(m)) return; if (m.k === 'go') { tri.go(m.e); return; } if (m.k === 'quoi') { if (etat === 'accueil') tri.changer(m.e, false); return; }
  if (m.k === '_connecte') { duel.score = [0, 0]; duel.n = 0; duel.recu = -1; duel.fini = duel.amiPret = duel.amiLa = false; son.clic(); if (etat === 'accueil') vueDuel = true; }
  else if (m.k === '_identite') { if (duel.on && phase === 'arme' && ligne.vu !== ligne.autre.nom + ligne.autre.c + ligne.autre.h) { const t = riv.tenue; duel.chevalier(); riv.tenue = t; face.position.set(COULOIR, 0, -ECART); } }
  else if (m.k === '_coupe') { duel.amiPret = duel.pret = false; if (duel.on || aPied()) dire('Liaison coupée', 'elle revient toute seule', 2.6); }
  else if (m.k === '_retour') { duel.amiPret = duel.pret = false; if (duel.on) { ligne.tell({ k: 'la', v: true }); dire('Liaison revenue'); } else if (aPied() && tri.enLigne) { ligne.tell({ k: 'la', v: true }); if (phase !== 'arme') EPREUVES[mode].reprise(); dire('Liaison revenue'); } }
  else if (m.k === '_parti') { if (tri.enLigne && aPied()) { dire('Ton ami est parti', '', 2.4); quitter(); } if (duel.on) { dire('Ton ami est parti', '', 2.4); quitter(); } duel.amiLa = false; }
  else if (m.k === 'la') { const v2 = !!m.v; if (v2 && (duel.on || (aPied() && tri.enLigne)) && !m.r) ligne.tell({ k: 'la', v: true, r: 1 }); duel.amiLa = v2; if (!v2) { duel.amiPret = false; if (duel.on && phase === 'arme') dire(duel.nom + ' quitte la lice'); } else if (duel.on && duel.pret) ligne.tell({ k: 'pret', v: true }); }
  else if (m.k === 'pret') { duel.amiPret = !!m.v; duel.partir(); tri.partir(); }
  else if (m.k === 'sonne' && !ligne.host && duel.on) { const q = (L, i, a, b) => clamp(+(L && L[i]) || 0, a, b); duel.n = m.n | 0; duel.score = [q(m.s, 0, 0, 99) | 0, q(m.s, 1, 0, 99) | 0]; duel.fini = false; maTenue.v = q(m.t, 0, 0.02, 1) * MATENUE; riv.tenue = q(m.t, 1, 0.02, 1) * riv.max; duel.ecu = q(m.e, 0, 0, 2) | 0; const e = q(m.e, 1, 0, 2) | 0; if (riv.ch.perdu.ecu !== e) riv.ch.voirEcu(e); monEcu(); duel.compter(0.55 - ligne.lat); }
  else if (m.k === 'touche') duel.encaisser(m);
  else if (m.k === 'pare' && duel.on && phase === 'charge') { L.w.x += clamp(+m.x || 0, -1, 1) * 7; L.w.y += clamp(+m.y || 0, -1, 1) * 7; vibrerTout(0.8, 60); son.fer(L.tip, 1.4); dire('Paré !', `${duel.nom} écarte ta lance`); }
  duel.redire(); drawRang();
};
ligne.change = () => { duel.redire(); drawRang(); };

/* ---------- la page ---------- */
let vueDuel = false;
function drawDuel() {
  const st = ligne.status, att = st === 'attente', on = ligne.on, v = ligne.voix; $('moncode').hidden = !att; $('lecode').textContent = ligne.code; $('creer').hidden = $('rejoindre').hidden = on || att || !LIGNE_OK; $('creer').disabled = st === 'ouverture' || st === 'recherche'; $('b-lice').hidden = $('quoi').hidden = !on; for (const b of $('quoi').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.e === tri.quoi); $('b-vr2').hidden = !on || $('b-vr').hidden; $('b-micro').hidden = !on; $('b-micro').textContent = v.err || (v.mic ? 'Micro ouvert, couper' : 'Micro coupé, ouvrir'); $('b-micro').setAttribute('aria-pressed', v.mic); $('b-lice').className = $('b-vr').hidden ? 'fort' : ''; $('b-lice').textContent = $('b-vr').hidden ? 'Entrer' : 'Jouer sur cet écran';
  $('sous').textContent = !LIGNE_OK ? 'Le duel en ligne marche depuis la page publiée du jeu, pas depuis cet aperçu.' : ligne.err || (on ? (ligne.cut ? 'Liaison coupée, elle revient toute seule.' : duel.nom + (duel.amiLa ? ' est en lice et t’attend.' : ' est connecté.')) : { ouverture: 'Ouverture de la lice…', recherche: 'Recherche de ton ami…', attente: 'Le duel commencera quand il aura rejoint.', parti: 'Ton ami est parti.' }[st] || 'Le triathlon ou une seule épreuve, face à un ami. En VR ou à l’écran, chacun chez soi.');
}
$('b-duel').onclick = () => { vueDuel = true; drawRang(); };
$('creer').onclick = () => { son.init(); ligne.create(); }; $('rejoindre').onsubmit = e => { e.preventDefault(); son.init(); duel.rejoindre($('code').value.replace(/\D/g, '')); }; $('b-lice').onclick = () => tri.entrerLigne(); $('b-vr2').onclick = () => entrerVR(); $('b-micro').onclick = () => { son.init(); ligne.voix.toggle(); };
$('copier').onclick = async () => { const u = location.href.split('#')[0] + '#' + ligne.code; try { await navigator.clipboard.writeText(u); $('copier').textContent = 'Lien copié'; } catch (e) { $('copier').textContent = 'Copie refusée, donne le code'; } setTimeout(() => { $('copier').textContent = 'Copier le lien'; }, 2200); };
Id.champs($('identite'), () => { ligne.presenter(); });
if (LIGNE_OK) { const g = ligne.restore(); if (g) { vueDuel = true; if (g.p && Array.isArray(g.p.s)) duel.score = g.p.s.map(x => clamp(x | 0, 0, 99)); } else if (/^#\d{6}$/.test(location.hash)) { vueDuel = true; $('code').value = location.hash.slice(1); } }
