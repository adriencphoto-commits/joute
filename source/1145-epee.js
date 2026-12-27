/* ============================================================
   L'ÉPÉE : le duel aux coups secrets. Chacun trace trois gestes
   sans que l'autre les voie, attaque ou parade, puis les deux
   chevaliers se battent au ralenti, geste contre geste.
   Un geste : 'A' ou 'P' suivi du côté tel que je le vois,
   G gauche, H haut, D droite. L'attaque d'en face m'arrive en miroir.
   ============================================================ */
const MIR = { G: 'D', D: 'G', H: 'H' }, COUPS = ['AG', 'AH', 'AD', 'PG', 'PH', 'PD'], VIES = 5, BAT = 1.15, TOUCHE = 0.60;
const HAUTE = V(0.10, 1.10, -0.36), GDIR = V(-0.10, 0.80, -0.55).normalize();
/* pour chaque geste : [armé : main, lame, buste], [frappé : main, lame, buste, avancée] */
const POSES = {
  AH: [[0.10, 1.70, -0.08, 0, 0.72, 0.69, -0.05, 0], [0.02, 1.40, -0.52, 0, 0.32, -0.95, 0.20, 0]],
  AD: [[0.42, 1.42, -0.06, 0.66, 0.42, 0.62, 0, -0.45], [0.16, 1.32, -0.52, 0.20, 0.10, -0.97, 0.14, 0.30]],
  AG: [[-0.16, 1.42, -0.20, -0.74, 0.42, 0.52, 0, 0.50], [-0.12, 1.32, -0.50, -0.20, 0.10, -0.97, 0.14, -0.30]],
  PH: [[0.34, 1.60, -0.36, -1, 0.14, -0.12, 0, 0], [0.36, 1.66, -0.38, -1, 0.12, -0.12, -0.06, 0]],
  PG: [[-0.26, 1.10, -0.40, -0.10, 1, -0.10, 0, 0.28], [-0.32, 1.10, -0.40, -0.12, 1, -0.06, -0.04, 0.35]],
  PD: [[0.34, 1.10, -0.40, 0.08, 1, -0.10, 0, -0.28], [0.40, 1.10, -0.40, 0.12, 1, -0.06, -0.04, -0.35]],
};
/* ce que chacun va jouer : trois gestes, selon son caractère */
const EPEES = [
  { aide: 'Il montre toujours son premier geste, et il aime frapper deux fois du même côté.', dit: 1, joue: (m, t) => { const a = au(['AG', 'AD', 'AH']); return [a, a, au(['PG', 'PH', 'PD', 'AH', 'AG', 'AD'])]; } },
  { aide: 'Elle pare d’abord, puis elle punit. Ne lui donne pas ta première attaque.', dit: 0.9, joue: (m, t) => [au(['PG', 'PH', 'PD']), au(['AG', 'AD', 'AH']), au(COUPS)] },
  { aide: 'Il ne pare presque jamais, et ses coups tombent souvent d’en haut.', dit: 0.85, fort: 1, joue: (m, t) => [au(['AH', 'AH', 'AG', 'AD']), au(['AH', 'AH', 'AG', 'AD']), au(['AH', 'AG', 'AD', 'PH'])] },
  { aide: 'Il n’oublie rien. Il pare là où tu as frappé au tour d’avant.', dit: 0.75, joue: (m, t) => { const v2 = t && t.filter(g => g[0] === 'A').map(g => 'P' + MIR[g[1]]); return [0, 1, 2].map(i => v2 && v2.length && Math.random() < 0.5 ? au(v2) : au(COUPS)); } },
  { aide: 'Son attitude ment une fois sur deux, et il répond à ce que tu viens de jouer.', dit: 0.5, joue: (m, t) => t && Math.random() < 0.55 ? t.map(g => g[0] === 'A' ? 'P' + MIR[g[1]] : 'A' + MIR[au(['G', 'H', 'D'].filter(x => x !== g[1]))]) : [au(COUPS), au(COUPS), au(COUPS)] },
];
const au = L2 => L2[Math.floor(Math.random() * L2.length)];
/* l'échange, sans hasard : les deux appareils trouvent le même résultat */
function regler(a, b) {
  let oA = false, oB = false; const R = []; for (let i = 0; i < 3; i++) {
    const x = a[i], y = b[i], ax = x && x[0] === 'A', by = y && y[0] === 'A', r = { x, y, a: 0, b: 0, f: '' }; // a : ce que je perds, b : ce qu'il perd
    const rA = oA, rB = oB; oA = oB = false; const forceA = ax && rB, forceB = by && rA; // l'autre vient d'être paré : mon coup passe quoi qu'il fasse
    if (ax && by && !forceA && !forceB) { if (x[1] === MIR[y[1]]) r.f = 'fer'; else { r.a = r.b = 1; r.f = 'deux'; } }
    else if (forceA) { r.b = 1; r.f = 'riposte'; } else if (forceB) { r.a = 1; r.f = 'subie'; }
    else if (ax) { if (y && y[1] === MIR[x[1]]) { r.a = 1; r.f = 'pare'; oA = true; } else { r.b = 1; r.f = 'touche'; } }
    else if (by) { if (x && x[1] === MIR[y[1]]) { r.b = 1; r.f = 'jepare'; oB = true; } else { r.a = 1; r.f = 'pris'; } }
    else r.f = 'rien'; R.push(r);
  } return R;
}
const DITS_E = { fer: ['Fer contre fer', ''], deux: ['Vous vous touchez', ''], riposte: ['Riposte !', 'il était ouvert, ton coup passe'], subie: ['Riposte !', 'tu étais ouvert, son coup passe'], pare: ['Il pare et te touche', 'tu es ouvert au geste suivant'], touche: ['Touché !', ''], jepare: ['Paré, touché !', 'il est ouvert au geste suivant'], pris: ['Il te touche', ''], rien: ['Vous vous observez', ''] };
const NOMG = { AG: 'Attaque à gauche', AH: 'Attaque en haut', AD: 'Attaque à droite', PG: 'Parade à gauche', PH: 'Parade en haut', PD: 'Parade à droite' };
const eTout = noeud('duel à pied', rig); eTout.setEnabled(false);
const epee = EPREUVES.epee = {
  nom: 'L’épée', regler, EPEES, fait: false, ligne: false, vies: [VIES, VIES], L: [], tour: 0, abri: 0,
  faire() {
    this.fait = true; this.moi = new Pieton(MOI, eTout); this.lame = new Epee(rig); this.lame.racine.setEnabled(false); this.si = [new Sillage('#fff1cf', rig), new Sillage('#ff6a50', rig)]; this.sc = new Sillage('#ffc633', rig);
    /* les trois places de parade : une lame bleue où glisser la sienne */
    const mB = this.mB = lumT('place de parade', '#7cc6ff', 0.30), mB2 = this.mB2 = lumT('place tenue', '#c4e6ff', 0.85); this.places = ['G', 'H', 'D'].map(k => { const n = noeud('place', rig); n.rotationQuaternion = new B.Quaternion(); const m = [boite('p', 0.030, 0.80, 0.010, 0, 0.50, 0), boite('p', 0.17, 0.018, 0.018, 0, 0.09, 0), cyl('p', 0.22, 0.034, 0.034, null, null, 8)]; m[2].position.y = -0.03; const f = fondre(m, mB, n); f.renderingGroupId = 1; n.f = f; n.k = k; n.t = 0; n.setEnabled(false); return n; });
    /* les trois flèches d'attaque, devant lui */
    const mO = this.mO = lumT('attaque', '#ffc633', 0.62), mO2 = this.mO2 = lumT('attaque tracée', '#fff1c4', 1); this.fl = ['G', 'H', 'D'].map((k, i) => { const p = []; const f = (x, y) => p.push(V(x, y, 0)); const bas = [[-0.17, 0.045], [0.02, 0.045], [0.02, 0.11], [0.17, 0]], P = [], I = []; for (const [x, y] of bas) P.push(x, y, 0, x, -y, 0); for (let q = 0; q < 3; q++) { const a = q * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const m = maille('flèche', P, I, new Array(16).fill(0), { mat: mO, p: rig }); m.renderingGroupId = 1; m.k = k; m.t = 0; m.setEnabled(false); return m; });
    /* les trois cases, et ce qu'il a joué au tour d'avant */
    const pan = (n, w, h, W, H) => { const t = tex(n, W, H, g => g.clearRect(0, 0, W, H)), m = B.MeshBuilder.CreatePlane(n, { width: w, height: h, sideOrientation: B.Mesh.DOUBLESIDE }, scene); m.material = plat(n, t); m.material.disableDepthWrite = true; m.material.depthFunction = B.Constants.ALWAYS; m.parent = rig; m.renderingGroupId = 1; m.isPickable = false; m.setEnabled(false); m.t = t; return m; };
    this.cases = pan('gestes', 1.05, 0.35, 768, 256); this.jauge = pan('vies', 1.30, 0.30, 1024, 236); this.avant = pan('tour d’avant', 0.62, 0.26, 512, 215); this.mots = new Mots([['Trace ton premier geste', C.os], ['Encore deux gestes', C.os], ['Encore un geste', C.os], ['En garde !', '#ffc633'], ['On attend l’autre', C.os], ['Trop tard', '#ff8a70']], 1.9);
    const E = this.et = []; { const m = mat('étincelle', { c: '#ffd27a' }); m.emissiveColor = new B.Color3(1, 0.72, 0.28); m.disableLighting = true; const b = boule('étincelle', 0.018, 0.018, 0.018, m, rig, 4); b.setEnabled(false); for (let i = 0; i < 22; i++) { const e = b.createInstance('é'); e.parent = rig; e.setEnabled(false); E.push({ m: e, v: V(), t: 0 }); } }
  },
  ranger() { if (!this.fait) return; eTout.setEnabled(false); this.moi.montrer(false); this.lame.racine.setEnabled(false); if (this.lui) this.lui.montrer(false); this.mots.dire(-1); for (const m of [this.cases, this.jauge, this.avant, ...this.fl, ...this.places]) m.setEnabled(false); for (const q of [...this.si, this.sc]) q.raz(); for (const e of this.et) { e.t = 0; e.m.setEnabled(false); } $('gestes').hidden = true; },
  entrer(adv, n, ligneOn) {
    if (!this.fait) this.faire(); this.ranger(); descendre('epee', 'soir', 0.85, 39, false, true); eTout.setEnabled(true); this.ligne = !!ligneOn; this.A = adv; this.n = clamp(n | 0, 0, 4); this.car = EPEES[this.n]; this.vies = [VIES, VIES]; this.L = []; this.hist = null; this.mien2 = null; this.tour = 0; this.subite = false; this.dernier = this.garde2 = null; this.fini = null; this.R = null; this.et2 = 'garde'; this.lui = pieton(ligneOn ? 'ami' + adv.nom : n, adv); this.lui.remettre(); this.lui.montrer(true); this.lui.racine.parent = eTout; this.lui.racine.rotation.y = PI; this.lui.epee.racine.setEnabled(true); this.dist = this.dv = 2.35; this.moi.remettre(); this.dessinerVies(); drawRang();
  },
  commencer() { phase = 'epreuve'; tp = 0; carte(null); son.appel(); foule.but = 0.6; this.choix(); drawRang(); },
  hud() { },
  /* ---------- tracer ses gestes ---------- */
  choix() {
    this.et2 = 'choix'; this.tc = 0; this.L = []; this.sien = null; this.envoye = false; this.dv = 2.35; this.recup = 0.6; this.tour++; if (!this.ligne) { this.sien = this.subite ? [au(COUPS), au(COUPS), au(COUPS)] : this.car.joue(this.hist, this.mien2); const g = this.sien[0]; this.signe = Math.random() < this.car.dit * { doux: 1.15, franc: 1, rude: 0.9 }[cfg.force] ? g : au(COUPS.filter(x => x !== g)); } else this.signe = null; this.dessinerCases(); this.dessinerAvant(); $('gestes').hidden = xrOn;
  },
  poser(g) { // un geste de plus
    if (this.et2 !== 'choix' || this.L.length >= 3 || enPause) return; this.L.push(g); const a = g[0] === 'A'; son.c && (a ? son.jouer('estoc', son.sortie, 0.8, hasard(0.92, 1.08)) || son.estoc() : son.fer(null, 0.5)); vibrerTout(0.7, 70); if (a) { const f = this.fl.find(x => x.k === g[1]); f.t = 0.5; } this.recup = 0.45; this.dessinerCases(); if (this.L.length === 3) { this.tc = 0; }
  },
  effacer() { if (this.et2 !== 'choix' || !this.L.length || this.envoye) return; this.L.pop(); this.recup = 0.35; son.clic(); vibrerTout(0.3, 30); this.dessinerCases(); },
  places0(k) { return { G: [[-0.42, 1.08, -0.52], [0, 1, -0.10]], H: [[0.40, 1.76, -0.50], [-1, 0.06, -0.05]], D: [[0.52, 1.08, -0.52], [0, 1, -0.10]] }[k]; },
  lire(dt) { // au casque : un coup sec trace une attaque, une lame tenue dans le bleu trace une parade
    const h = maLance(), J = this.J = this.J || { b: V(), v: V(), d: V(), l: 0, on: false }; if (!h.ok) return; this.lame.racine.setEnabled(true); this.lame.poser(h.p, h.rd, _pl.set(0, 0.4, 1)); this.lame.bout(pa); _c.copyFrom(pa).subtractInPlace(J.b).scaleInPlace(1 / Math.max(dt, 0.004)); if (_c.length() > 60) _c.setAll(0); J.b.copyFrom(pa); B.Vector3.LerpToRef(J.v, _c, 1 - Math.exp(-45 * dt), J.v); const vit = J.v.length(); if (vit > 2) { this.lame.bout(pb, 0.45); this.sc.noter(pb, pa, clamp(vit / 9)); }
    if (this.et2 !== 'choix') return; if (h.trDown) this.effacer(); this.recup = Math.max(0, this.recup - (vit < 1.6 ? dt : dt * 0.15)); const libre = this.recup <= 0 && this.L.length < 3;
    if (!J.on && libre && vit > 3.4) { J.on = true; J.d.setAll(0); J.l = 0; } if (J.on) { J.d.addInPlace(_c.scaleInPlace(dt)); J.l += vit * dt; const x = J.d.x, y = J.d.y; if (Math.hypot(x, y) > 0.72 || (vit < 1.6 && J.l > 0.45)) { J.on = false; const ax = Math.abs(x), ay = Math.abs(y); if (J.d.z > -0.10) { /* la lame recule, il arme son coup */ } else if (Math.hypot(x, y) > 0.42) { if (ax > ay * 1.05) this.poser(x > 0 ? 'AG' : 'AD'); else if (y < 0) this.poser('AH'); else this.recup = 0.3; } else this.recup = 0.2; } else if (vit < 1.6) J.on = false; }
    const gx = cfg.main === 'left' ? -1 : 1; for (const p of this.places) { const [a, d] = this.places0(p.k); pc.set(tete.p.x + a[0] * gx * (p.k === 'H' ? 1 : gx), a[1] + (tete.p.y - AUSOL) * 0.6, tete.p.z + a[2]); _u.set(d[0] * (p.k === 'H' ? gx : 1), d[1], d[2]).normalize(); p.position.copyFrom(pc); _d1.copyFrom(pc).addInPlace(_u); tendre(p, pc, _d1, ARR); const pres = libre && !J.on && B.Vector3.Distance(h.p, pc) < 0.21 && Math.abs(B.Vector3.Dot(h.rd, _u)) > 0.84 && vit < 1.5; p.t = clamp(p.t + (pres ? dt / 0.42 : -dt * 4)); p.f.material = p.t > 0.05 ? this.mB2 : this.mB; p.scaling.setAll(1 + p.t * 0.10); if (pres) h.fond = Math.max(h.fond || 0, 0.15 + 0.4 * p.t); if (p.t >= 1) { p.t = 0; this.poser('P' + p.k); } }
  },
  lancer() { this.et2 = 'combat'; this.R = regler(this.L, this.sien); this.i = 0; this.tb = -0.35; this.fait2 = -1; this.dv = 1.62; $('gestes').hidden = true; this.mots.dire(-1); this.signe = null; for (const p of this.places) p.t = 0; dire('En garde !', '', 0.7); },
  /* ---------- à chaque image ---------- */
  vivre(d, dt) {
    const jeu = phase === 'epreuve', choix = jeu && this.et2 === 'choix', E = this; this.dist = vers(this.dist, this.dv, 5, d || 1e-4); this.lui.racine.position.set(0, 0, -this.dist); this.lui.vivre(d); this.moi.vivre(d); for (const f of this.fl) f.t = Math.max(0, f.t - dt);
    const mains2 = xrOn && this.et2 !== 'combat' && !(this.fini && this.fini.go); if (mains2) this.lire(dt); else this.lame.racine.setEnabled(false); this.sc.vivre(dt);
    if (choix) { this.tc += dt; if (this.L.length === 3 && !this.envoye && this.tc > 0.85) { this.envoye = true; if (this.ligne) { this.dernier = [this.tour, [...this.L]]; this.reprise(); } } if (this.envoye && this.sien) this.lancer(); }
    for (const f of this.fl) { f.setEnabled(choix && xrOn && !!cfg.repere); const x = f.k === 'H' ? 0 : f.k === 'G' ? -0.52 : 0.52; f.position.set(x, f.k === 'H' ? 2.12 : 1.36, -this.dist + 0.55); f.rotation.z = f.k === 'H' ? -PI / 2 : f.k === 'G' ? 0 : PI; f.material = f.t > 0 ? this.mO2 : this.mO; f.scaling.setAll(1 + f.t * 0.8); } for (const p of this.places) p.setEnabled(choix && xrOn && this.L.length < 3 && !!cfg.repere);
    if (this.et2 === 'combat') this.battre(d); else { lentBut = 1; const g = this.signe && choix ? this.signe : null, k = 0.5 + 0.5 * Math.sin(T * 2.2); this.tenir(this.lui, g ? POSES[g][0] : null, g ? 0.86 + 0.05 * k : 0, d); this.tenir(this.moi, null, 0, d); }
    this.lui.poser(T, true); this.moi.poser(T + 1, true); for (const q of [this.lui, this.moi]) if (q.ch.libre) q.ch.choir(d, (p, e) => { _c.copyFrom(p); _c.z += monde.position.z; son.chute(_c, e); souffler(p); }); this.peau();
    for (const s2 of this.si) s2.vivre(d || dt); for (const e of this.et) if (e.t > 0) { e.t -= d; e.v.y -= 6 * d; e.m.position.addInPlace(_w.copyFrom(e.v).scaleInPlace(d)); if (e.t <= 0) e.m.setEnabled(false); }
    { const v2 = jeu && !(this.fini && this.fini.d < 0.5), y = xrOn ? 2.42 : 2.36; this.jauge.setEnabled(v2); if (!xrOn && this.et2 === 'combat') this.jauge.position.set(0, 2.52, -this.dist * 0.5); else this.jauge.position.set(0, y, -this.dist); this.cases.setEnabled(v2 && (choix || this.et2 === 'combat')); if (xrOn) this.cases.position.set(0, 0.98, -1.30); else { this.cases.position.copyFrom(cam.position).addInPlace(_w.copyFrom(camV).scaleInPlace(2.4)); this.cases.position.y -= innerHeight > innerWidth ? 1.18 : 0.72; if (choix) this.cases.setEnabled(false); } for (const m of [this.cases, this.jauge, this.avant]) m.billboardMode = xrOn ? 0 : 7; this.cases.rotation.x = xrOn ? -0.45 : 0; this.cases.scaling.setAll(xrOn ? 0.80 : 0.66); this.avant.setEnabled(v2 && choix && !!this.hist); this.avant.position.set(xrOn ? 0.92 : 0.86, xrOn ? 1.98 : 1.72, -this.dist); }
    const w = !choix || dits.isEnabled() ? -1 : this.envoye ? 4 : this.L.length < 3 ? this.L.length : 3; if (xrOn) { if (w !== this.mots.i) this.mots.dire(w); this.mots.m.position.set(0, 2.78, -this.dist - 0.1); } else if (this.mots.i >= 0) this.mots.dire(-1);
    if (this.fini) { this.fini.d -= dt; if (this.fini.d <= 0 && !this.fini.dit) { this.fini.dit = 1; this.conclure(); } } if (this.ligne) this.dire();
  },
  peau() { // au casque pendant l'échange, je ne vois de moi que les bras et l'épée ; à l'écran, tout
    const c = this.moi.ch, on = !xrOn || this.et2 === 'combat', k = on + '' + xrOn; this.moi.montrer(on); if (k === this.vp) return; this.vp = k; for (const n of ['torse', 'heaume', 'epL', 'epR', 'cuL', 'cuR', 'geL', 'geR', 'grL', 'grR', 'soL', 'soR']) c.m[n].setEnabled(!xrOn);
  },
  tenir(p, P, k, d) { const e = 1 - Math.exp(-9 * (d || 1e-4)); _r.copyFrom(HAUTE); _u.copyFrom(GDIR); let av = 0, tw = 0; if (P) { _r.set(mix(_r.x, P[0], k), mix(_r.y, P[1], k), mix(_r.z, P[2], k)); _u.set(mix(_u.x, P[3], k), mix(_u.y, P[4], k), mix(_u.z, P[5], k)).normalize(); tw = P[7] * k; } B.Vector3.LerpToRef(p.main, _r, e, p.main); B.Vector3.LerpToRef(p.dir, _u, e, p.dir); p.dir.normalize(); p.av = vers(p.av, av, 9, d || 1e-4); p.tw = vers(p.tw, tw, 9, d || 1e-4); },
  /* le geste g au temps t de la mesure ; arret : la lame est bloquée ; passe : elle va au bout */
  jouer(p, g, t, arret, passe) {
    const P = POSES[g], at = g && g[0] === 'A'; if (!P) { this.tenir(p, null, 0, 0.016); return; } const Z = [HAUTE.x, HAUTE.y, HAUTE.z, GDIR.x, GDIR.y, GDIR.z, 0, 0]; let A, D, k; if (t < 0.38) { A = Z; D = P[0]; k = doux(t / 0.38); } else if (t < TOUCHE) { A = P[0]; D = P[1]; k = Math.pow(clamp((t - 0.38) / (TOUCHE - 0.38)), at ? 1.7 : 0.8); } else if (t < 0.80) { A = D = P[1]; k = 1; if (at && arret) { const q = Math.sin((t - TOUCHE) / 0.20 * PI) * 0.30; D = P[0]; k = q; A = P[1]; } else if (at && passe) { const s2 = g === 'AH' ? 0 : g === 'AD' ? -1 : 1, q = doux((t - TOUCHE) / 0.20); A = P[1]; D = [P[1][0] + s2 * 0.22, P[1][1] - (s2 ? 0.05 : 0.30), P[1][2] + 0.05, s2 ? s2 * 0.75 : 0.1, s2 ? 0 : -0.45, -0.70, P[1][6], P[1][7] - s2 * -0.2]; k = q * 0.8; } } else { A = P[1]; D = Z; k = doux((t - 0.80) / (BAT - 0.80)); }
    const v2 = i => mix(A[i], D[i], k); p.main.set(v2(0), v2(1), v2(2)); p.dir.set(v2(3), v2(4), v2(5)).normalize(); p.av = v2(6); p.tw = v2(7);
  },
  battre(d) {
    this.tb += d; const r = this.R[this.i], t = this.tb; lentBut = this.fini && this.fini.go ? 0.35 : t > TOUCHE - 0.13 && t < TOUCHE + 0.10 ? 0.26 : 0.82; if (this.fini && this.fini.go) { this.tenir(this.fini.g ? this.moi : this.lui, null, 0, d); return; } if (t < 0) { this.tenir(this.moi, null, 0, d); this.tenir(this.lui, null, 0, d); return; }
    const bloc = ['fer', 'pare', 'jepare'].includes(r.f); this.jouer(this.moi, r.x, t, bloc, r.b > 0); this.jouer(this.lui, r.y, t, bloc, r.a > 0);
    for (const [q, p, g, s2] of [[0, this.moi, r.x, this.si[0]], [1, this.lui, r.y, this.si[1]]]) if (g && g[0] === 'A' && t > 0.36 && t < 0.80) { p.epee.bout(pa); p.epee.bout(pb, 0.4); if (q) for (const o of [pa, pb]) o.set(-o.x, o.y, -this.dist - o.z); s2.noter(pb, pa, 1); }
    if (t > 0.40 && this.sf !== this.tour * 10 + this.i) { this.sf = this.tour * 10 + this.i; if (son.c && [r.x, r.y].some(g => g && g[0] === 'A')) son.jouer('estoc', son.sortie, 0.7, hasard(0.8, 0.95)) || son.estoc(); }
    if (t >= TOUCHE && this.fait2 < this.i) { this.fait2 = this.i; this.choc(r); }
    if (t >= BAT) { this.i++; this.tb = 0; this.dessinerCases(); if (this.fini) { this.fini.go = 1; return; } if (this.i >= 3) { this.mien2 = this.L; this.hist = this.sien; if (this.vies[0] <= 0 || this.vies[1] <= 0) return this.fin(); this.choix(); } }
  },
  choc(r) {
    const D = DITS_E[r.f], sub = r.f === 'pare' && this.i === 2 ? '' : r.f === 'jepare' && this.i === 2 ? '' : D[1]; dire(this.A && this.A.elle ? D[0].replace(/^Il /, 'Elle ') : D[0], (this.A && this.A.elle ? sub.replace(/\bil\b/g, 'elle').replace('ouvert,', 'ouverte,').replace('est ouvert', 'est ouverte') : sub), 0.95); this.vies[0] = Math.max(0, this.vies[0] - r.a); this.vies[1] = Math.max(0, this.vies[1] - r.b); this.dessinerVies(); this.dessinerCases();
    const z = -this.dist * 0.5; if (['fer', 'pare', 'jepare'].includes(r.f)) { const c = r.f === 'jepare' ? r.x[1] : r.x ? r.x[1] : 'H'; pa.set({ G: -0.28, H: 0, D: 0.28 }[c], c === 'H' ? 1.72 : 1.42, r.f === 'fer' ? z : r.f === 'pare' ? z - 0.35 : z + 0.30); if (son.c) { const l = son.lieu(pa); if (!son.jouer('epee', l, 1.3, hasard(0.93, 1.07))) son.fer(pa, 1.6); } this.jaillir(pa); vibrer(maLance(), 1, 200); if (!xrOn) vibrerTout(1, 160); secousse = 0.6; foule.but = 0.6; }
    if (r.b) { if (son.c) { const l = son.lieu(V(0, 1.4, -this.dist)); if (!son.jouer('armure', l, 1.3, hasard(0.92, 1.06))) son.choc(V(0, 1.4, -this.dist), 0.6, 1); } this.lui.reculer(-(r.b > 1 ? 5 : 3.4)); vibrer(maLance(), 0.8, 140); foule.but = 1; pa.set(0, 1.5, -this.dist + 0.2); this.jaillir(pa); }
    if (r.a) { if (son.c) { if (!son.jouer('armure', son.sortie, 1.1, hasard(0.82, 0.92))) son.choc(null, 0.6, 1); } this.moi.reculer(-(r.a > 1 ? 5 : 3.4)); noir.eclair = 0.36; secousse = 1.2; vibrerTout(1, 260); foule.but = 0.8; }
    if (this.vies[0] <= 0 || this.vies[1] <= 0) { const a = this.vies[0], b = this.vies[1]; if (a > 0 || b > 0) this.fin(); }
  },
  jaillir(p) { for (const e of this.et) { e.t = hasard(0.25, 0.6); e.m.setEnabled(true); e.m.position.copyFrom(p); e.v.set(hasard(-2.4, 2.4), hasard(-0.4, 2.6), hasard(-1.6, 1.6)); } },
  fin() { // le dernier coup porté met à terre ; ensemble à zéro, on se relève pour un tour de plus
    if (this.fini) return; if (this.vies[0] <= 0 && this.vies[1] <= 0) { this.vies = [1, 1]; this.subite = true; this.dessinerVies(); dire('Tous les deux à bout', 'le prochain coup décide', 2); this.choix(); return; }
    const g = this.vies[0] > 0; this.fini = { g, p: g && this.vies[0] >= 4, d: 3.0, go: 0 }; memo.epee = (memo.epee | 0) + 1; garder(); foule.but = 1; if (g) { this.lui.tomber(hasard(-0.8, 0.8), 2.2); setTimeout(() => son.victoire(), 700); } else { son.defaite(); vibrerTout(1, 400); if (!xrOn) this.moi.tomber(hasard(-0.6, 0.6), 2.2); } drawRang();
  },
  conclure() { lentBut = 1; const { g, p } = this.fini, v2 = this.vies[0]; tri.fini(g, p, g ? p ? 'Il t’a à peine touché.' : `Il te restait ${v2} vie${v2 > 1 ? 's' : ''}.` : genreDe(this.A, 'Regarde sa posture avant de tracer. Elle annonce souvent son premier geste.')); },
  /* ---------- dessins ---------- */
  icone(g, x, y, r, k, etat2) { // un geste dans une pastille
    g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = !k ? 'rgba(33,20,15,.55)' : k[0] === 'A' ? '#8e1b26' : '#24486e'; g.fill(); g.lineWidth = r * 0.09; g.strokeStyle = etat2 === 2 ? '#ffc633' : k ? C.os : 'rgba(243,230,198,.55)'; if (etat2 === 2) g.lineWidth = r * 0.16; if (!k) g.setLineDash([r * 0.22, r * 0.16]); g.stroke(); g.setLineDash([]); if (k) { g.rotate(k[1] === 'H' ? PI / 2 : k[1] === 'D' ? PI : 0); g.fillStyle = g.strokeStyle = C.os; if (k[0] === 'A') { g.beginPath(); g.moveTo(-r * 0.62, -r * 0.13); g.lineTo(r * 0.08, -r * 0.13); g.lineTo(r * 0.08, -r * 0.42); g.lineTo(r * 0.66, 0); g.lineTo(r * 0.08, r * 0.42); g.lineTo(r * 0.08, r * 0.13); g.lineTo(-r * 0.62, r * 0.13); g.fill(); } else { g.lineWidth = r * 0.17; g.lineCap = 'round'; g.beginPath(); g.moveTo(-r * 0.62, -r * 0.42); g.lineTo(-r * 0.62, r * 0.42); g.stroke(); g.rotate(k[1] === 'H' ? -PI / 2 : k[1] === 'D' ? -PI : 0); ecuPath(g, -r * 0.33, -r * 0.40, r * 0.66, r * 0.82); g.fill(); } } g.restore();
  },
  dessinerCases() { const g = this.cases.t.getContext(), c = this.et2 === 'combat'; g.clearRect(0, 0, 768, 256); for (let i = 0; i < 3; i++) this.icone(g, 128 + i * 256, 128, 104, this.L[i], c && i === this.i ? 2 : 0); this.cases.t.update(); const e = $('g-cases').getContext('2d'); e.clearRect(0, 0, 384, 128); e.drawImage(g.canvas, 0, 0, 384, 128); },
  dessinerAvant() { if (!this.hist) return; const g = this.avant.t.getContext(); g.clearRect(0, 0, 512, 215); g.font = `600 44px ${TEXTE}`; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = C.encre; g.lineWidth = 9; g.fillStyle = C.os; for (const f of ['strokeText', 'fillText']) g[f]('Au tour d’avant', 256, 46, 500); this.hist.forEach((k, i) => this.icone(g, 106 + i * 150, 140, 62, k && k[0] + MIR[k[1]])); /* tel que je l’ai vu */ this.avant.t.update(); },
  dessinerVies() { const g = this.jauge.t.getContext(); g.clearRect(0, 0, 1024, 236); g.textBaseline = 'middle'; g.lineJoin = 'round'; for (const [q, nom, y] of [[1, this.A ? this.A.nom : '', 62], [0, 'Toi', 166]]) { g.font = `600 64px ${TEXTE}`; g.textAlign = 'right'; g.strokeStyle = C.encre; g.lineWidth = 12; g.fillStyle = C.os; g.strokeText(nom, 440, y, 420); g.fillText(nom, 440, y, 420); for (let i = 0; i < VIES; i++) { const x = 480 + i * 98; g.beginPath(); g.roundRect(x, y - 24, 82, 48, 8); g.fillStyle = i < this.vies[q] ? (q ? '#e8b84a' : C.os) : 'rgba(33,20,15,.5)'; g.fill(); g.lineWidth = 7; g.stroke(); } } this.jauge.t.update(); },
  /* ---------- à l'écran ---------- */
  fov: p => p ? 0.80 : 0.80,
  camera() { const port = innerHeight > innerWidth, c = this.et2 === 'combat'; if (phase === 'arme') { camP.set(port ? -0.5 : -0.9, 1.72, 0.1); camC.set(port ? 0 : -0.55, port ? 1.15 : 1.35, -2.35); return; } camP.set(port ? 1.05 : 1.20, port ? 2.15 : 2.0, port ? 1.9 : 1.45); camC.set(port ? 0.06 : -0.05, port ? 1.02 : 1.40, -this.dist); if (c) { camP.set(port ? 2.55 : 2.15, 1.72, port ? 1.05 : 0.75); camC.set(0, port ? 1.18 : 1.32, -this.dist * 0.52); } },
  /* ---------- en ligne ---------- */
  reprise() { if (this.dernier) ligne.tell({ k: 'gestes', n: this.dernier[0], g: this.dernier[1] }); }, // renvoyé après une coupure
  recevoir(m) { if (m.k === 'gestes' && Array.isArray(m.g)) { const g = m.g.slice(0, 3).map(x => COUPS.includes(x) ? x : null); while (g.length < 3) g.push(null); if ((m.n | 0) === this.tour && this.et2 === 'choix') this.sien = g; else if ((m.n | 0) > this.tour) this.garde2 = [m.n | 0, g]; return true; } return false; },
  dire() { if (this.garde2 && this.garde2[0] === this.tour && this.et2 === 'choix') { this.sien = this.garde2[1]; this.garde2 = null; } const n = performance.now(); if (n - (this.te || 0) < 60) return; this.te = n; ligne.montrer([1, tete.p.x, tete.p.y, tete.f.x, tete.f.y, tete.f.z]); const g = ligne.frais ? ligne.geste : null, c = this.lui.ch; if (g && g.length > 6 && g[1] === 1) { c.regard = c.regard || V(0, 0, 1); _w.set(-g[4], -g[5], -g[6]); if (_w.lengthSquared() > 0.5) B.Vector3.LerpToRef(c.regard, _w, 0.3, c.regard); this.lui.co = vers(this.lui.co, clamp(g[2], -0.3, 0.3), 8, 0.016); } },
};
const genreDe = (A, t) => t;
