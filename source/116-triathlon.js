/* ============================================================
   LE TRIATHLON : trébuchet, épée, puis joute. Un chevalier
   différent à chaque épreuve, les cinq marquent aussi, la joute
   compte double. À deux en ligne, les mêmes épreuves face à face.
   ============================================================ */
const ORDRE = ['treb', 'epee', 'joute'], NOMEP = { tri: 'Triathlon', treb: 'Le trébuchet', epee: 'L’épée', joute: 'La joute' }, RANGE = ['première', 'deuxième', 'dernière'];
const FORCE = { treb: [0.35, 0.55, 0.8, 0.7, 0.75], epee: [0.4, 0.75, 0.55, 0.7, 0.85], joute: [0.35, 0.5, 0.7, 0.8, 0.95] };
const CLASSE = ['premier', 'deuxième', 'troisième', 'quatrième', 'cinquième', 'sixième'];
const tri = {
  on: false, enLigne: false, quoi: 'tri', n: 0, pts: [0, 0, 0, 0, 0, 0], gain: null, vus: [], adv: 0, seule: '', dernierG: null,
  garde() { memo.tri = this.on && !this.enLigne ? { n: this.n, pts: this.pts, vus: this.vus } : null; garder(); },
  /* ---------- seul ---------- */
  lancer(neuf) { son.init(); pleinEcran(true); const m = memo.tri; this.on = true; this.enLigne = false; this.seule = ''; if (m && !neuf) { this.n = m.n; this.pts = m.pts.slice(); this.vus = m.vus.slice(); } else { this.n = 0; this.pts = [0, 0, 0, 0, 0, 0]; this.vus = []; } this.garde(); this.epreuve(); },
  choisir() { // un chevalier pas encore affronté ; en finale, le mieux classé
    const L = [0, 1, 2, 3, 4].filter(i => !this.vus.includes(i)); if (this.n === 0) return au(L.slice(0, 3)); if (this.n === 2) return L.sort((a, b) => this.pts[b + 1] - this.pts[a + 1] || b - a)[0]; return au(L.filter(i => i < 4));
  },
  epreuve() { const e = ORDRE[this.n]; this.adv = this.choisir(); if (e === 'joute') { entrer('tournoi', this.adv); return; } fondu(() => { EPREUVES[e].entrer(RIVAUX[this.adv], this.adv, false); this.carte(); }); },
  une(e, i) { // une seule épreuve, pour le plaisir
    son.init(); pleinEcran(true); this.on = this.enLigne = false; this.seule = e; this.adv = i ?? clamp(memo[e + 'N'] | 0, 0, 4); fondu(() => { EPREUVES[e].entrer(RIVAUX[this.adv], this.adv, false); this.carte(); });
  },
  regle(e) { return e === 'treb' ? `Abats ses trois tours avant qu’${EPREUVES.treb.A && EPREUVES.treb.A.elle ? 'elle' : 'il'} n’abatte les tiennes. ` + (xrOn ? 'À droite le treuil, devant la barre, à gauche la corde. Boulets et flèches, baisse-toi derrière un panneau. Un cercle rouge montre où ça va passer, écarte-toi. Au troisième coup reçu, c’est perdu.' : TACTILE ? 'Glisse pour orienter, garde le doigt sur « Treuil » pour charger, puis tire. Garde « S’abriter » dès qu’il rougit. Au troisième coup reçu, c’est perdu.' : 'La souris oriente, garde le clic pour charger, Entrée pour tirer. Flèche bas pour t’abriter. Au troisième coup reçu, c’est perdu.') : 'Trois gestes tracés en secret, attaque ou parade, puis vous frappez ensemble. ' + (xrOn ? 'Un coup sec trace une attaque, une lame tenue dans le bleu une parade. La gâchette efface.' : 'Une bonne parade touche l’autre et le laisse ouvert au geste suivant.'); },
  carte() {
    const E = EPREUVES[mode], A = E.A, l = this.enLigne, vu = !l && (memo[mode] | 0) > 1; if (l) return this.carteLigne(); carte({ t: A.nom + ' ' + A.dit, x: (this.on ? `${RANGE[this.n][0].toUpperCase() + RANGE[this.n].slice(1)} épreuve, ${E.nom[0].toLowerCase() + E.nom.slice(1)}. ` : '') + (mode === 'epee' ? E.car.aide + ' ' : '') + (vu ? '' : this.regle(mode)), a: A, b: [['Commencer', () => E.commencer(), 1], ['Quitter', quitter]] });
  },
  pause() { const E = EPREUVES[mode]; if (enPause) { reprendre2(); return; } enPause = true; const av = courante; carte({ t: 'Pause', x: E.ligne ? `${duel.nom} ne s’arrête pas, l’épreuve continue.` : this.regle(mode), b: [['Reprendre', () => reprendre2(av), 1], !this.on && !E.ligne && ['Recommencer', () => { reprendre2(); this.une(mode, this.adv); }], ['Quitter', () => { reprendre2(); quitter(); }]].filter(Boolean) }); drawRang(); },
  /* ---------- la fin d'une épreuve : g gagnée, p avec panache ---------- */
  fini(g, p, x) {
    const e = mode === 'treb' ? 'treb' : mode === 'epee' ? 'epee' : 'joute'; phase = e === 'joute' ? phase : 'fin'; tp = 0; taire(); if (e !== 'joute') enPause = false; drawRang(); this.dernierG = g;
    const titre = g ? au(p ? ['Quel panache !', 'Sans une égratignure', 'Intouchable !'] : ['Épreuve gagnée', 'Belle victoire', 'L’épreuve est à toi']) : au(['Épreuve perdue', 'Pas cette fois', 'Il était plus fort']);
    if (this.enLigne) return this.finiLigne(g, e, x);
    if (this.on) { this.compter(e, g, p); carte({ t: titre, x: `${x} ${g ? p ? 'Quatre points' : 'Trois points' : 'Aucun point'}${g && e === 'joute' ? ', doublés' : ''}.`.trim(), a: RIVAUX[this.adv], b: [['Voir le classement', () => this.classement(), 1]] }); return; }
    const N = e + 'N'; if (g && this.adv === (memo[N] | 0) && this.adv < 4) { memo[N] = this.adv + 1; garder(); } carte({ t: titre, x, a: RIVAUX[this.adv], b: [g && this.adv < 4 ? ['Adversaire suivant', () => this.une(e, this.adv + 1), 1] : [g ? 'Rejouer' : 'Revanche', () => this.une(e, this.adv), 1], ['Quitter', quitter]] });
  },
  compter(e, g, p) {
    const k = e === 'joute' ? 2 : 1, G = this.gain = [0, 0, 0, 0, 0, 0], F = FORCE[e]; G[0] = g ? p ? 4 : 3 : 0; G[this.adv + 1] = g ? 0 : Math.random() < 0.4 ? 4 : 3; const L = [0, 1, 2, 3, 4].filter(i => i !== this.adv).sort(() => Math.random() - 0.5); for (let i = 0; i < 4; i += 2) { const [a, b] = [L[i], L[i + 1]], A = Math.random() < F[a] ** 2 / (F[a] ** 2 + F[b] ** 2) ? a : b; G[A + 1] = Math.random() < 0.35 ? 4 : 3; }
    for (let i = 0; i < 6; i++) { G[i] *= k; this.pts[i] += G[i]; } this.vus.push(this.adv); this.n++; this.garde();
  },
  ordre() { return [0, 1, 2, 3, 4, 5].sort((a, b) => this.pts[b] - this.pts[a] || (a === 0 ? -1 : b === 0 ? 1 : a - b)); }, // à égalité, le joueur passe devant
  classement() {
    const O = this.ordre(), fin = this.n > 2; carte({ t: fin ? 'Classement final' : 'Classement', l: O.map(i => [i ? RIVAUX[i - 1] : MOI, i ? RIVAUX[i - 1].nom : 'Toi', this.pts[i], this.gain ? this.gain[i] : 0, i === 0]), b: [fin ? [O[0] === 0 ? 'Recevoir la couronne' : 'Terminer', () => this.podium(), 1] : [this.n === 2 ? 'La joute, qui compte double' : 'Épreuve suivante', () => this.epreuve(), 1], ['Quitter', quitter]] });
  },
  podium() { const r = this.ordre().indexOf(0); this.on = false; memo.tri = null; if (r === 0) memo.sacreT = (memo.sacreT | 0) + 1; garder(); const b = [['Nouveau triathlon', () => this.lancer(true), 1], ['Quitter', quitter]]; if (r === 0) return fondu(() => { film.ranger(); if (aTerre) remonter(); mode = 'tournoi'; mien.racine.setEnabled(true); lance.racine.setEnabled(true); sacre({ t: 'Champion du triathlon', x: 'Premier au classement des trois épreuves. La tribune est debout, la couronne est pour toi.', b }); }); const v = RIVAUX[this.ordre()[0] - 1]; carte({ t: `Tu finis ${CLASSE[r]}`, x: r < 3 ? `Te voilà sur le podium. ${v.nom} garde la couronne, pour cette fois.` : `${v.nom} remporte le triathlon. La revanche t’attend.`, a: v, b }); },
  /* ---------- à deux en ligne ---------- */
  changer(e, dire2 = true) { if (!NOMEP[e]) return; this.quoi = e; if (dire2) ligne.tell({ k: 'quoi', e }); duel.redire(); drawRang(); },
  entrerLigne() { this.seule = ''; if (this.quoi === 'joute') { this.on = this.enLigne = false; duel.entrer(); return; } son.init(); pleinEcran(true); this.on = this.quoi === 'tri'; this.enLigne = true; this.n = 0; this.pts = [0, 0]; this.epreuveLigne(this.quoi === 'tri' ? 'treb' : this.quoi); ligne.tell({ k: 'la', v: true }); },
  epreuveLigne(e) { duel.pret = false; if (e === 'joute') { duel.score = [0, 0]; duel.fini = false; duel.entrer(); return; } fondu(() => { const q = ligne.autre; EPREUVES[e].entrer({ ...blason(q), nom: ligne.nom, cle: q.c + '' + q.h }, 2, true); this.carteLigne(); }); },
  carteLigne() { const E = EPREUVES[mode], S = this.on && (this.pts[0] || this.pts[1]) ? `Tu as ${this.pts[0]} point${this.pts[0] > 1 ? 's' : ''}, ${duel.nom} ${this.pts[1]}. ` : ''; carte({ frais: 1, t: E.nom, x: S + ((memo[mode] | 0) > 1 ? '' : this.regle(mode) + ' ') + (ligne.cut ? 'Liaison coupée, elle revient toute seule.' : !duel.amiLa ? `${duel.nom} n’est pas encore là.` : duel.pret ? `On attend ${duel.nomB}.` : duel.amiPret ? `${duel.nom} est prêt et t’attend.` : ''), a: E.A, b: [[duel.pret ? 'Prêt, on attend' : 'Prêt', () => { duel.pret = true; ligne.tell({ k: 'pret', v: true }); this.carteLigne(); this.partir(); }, 1], duel.micro(), ['Quitter', quitter]] }); },
  partir() { if (!this.enLigne || !aPied() || phase !== 'arme' || !ligne.host || !duel.pret || !duel.amiPret) return; ligne.tell({ k: 'go', e: mode }); setTimeout(() => this.go(mode), ligne.lat * 1000); },
  go(e) { if (!this.enLigne || mode !== e || phase !== 'arme') return; duel.pret = duel.amiPret = false; EPREUVES[e].commencer(); },
  finiLigne(g, e, x) { const k = e === 'joute' ? 2 : 1; this.pts[g ? 0 : 1] += k; this.der = g; const [a, b] = this.pts, der = !this.on || e === 'joute', gt = a === b ? g : a > b; if (der && this.on && gt !== g) son.c && (gt ? son.victoire() : son.defaite()); carte({ t: der ? (gt ? 'Tu l’emportes' : `${duel.nom} l’emporte`) : g ? 'Épreuve gagnée' : 'Épreuve perdue', x: this.on ? `${x} Tu as ${a} point${a > 1 ? 's' : ''}, ${duel.nom} ${b}.${der && a === b ? ' À égalité, la joute tranche.' : !der && this.n === 1 ? ' La joute vaut deux points.' : ''}`.trim() : x, a: EPREUVES[mode] ? EPREUVES[mode].A : riv && riv.A, b: [der ? ['Revanche', () => { this.n = 0; this.pts = [0, 0]; this.epreuveLigne(this.on ? 'treb' : e); }, 1] : ['Épreuve suivante', () => { this.n++; this.epreuveLigne(ORDRE[this.n]); }, 1], ['Quitter', quitter]] }); },
  /* rien ne reste d'un triathlon quand on quitte la partie */
  lacher() { this.on = this.enLigne = false; this.seule = ''; },
};
function reprendre2(av) { enPause = false; carte(null); if (av) carte(av); else if (phase === 'arme') tri.carte(); drawRang(); }
/* ---------- les commandes à l'écran ---------- */
{ const tenir = (id, k) => { const b = $(id), f = v2 => e => { e.preventDefault(); son.init(); tch[k] = v2; b.classList.toggle('on', !!v2); }; b.addEventListener('pointerdown', e => { try { b.setPointerCapture(e.pointerId); } catch (x) { } f(1)(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, f(0)); }; tenir('t-abri', 'a'); tenir('t-treuil', 't'); $('t-feu').addEventListener('pointerdown', e => { e.preventDefault(); son.init(); tch.f = 1; }); }
for (const b of $('gestes').querySelectorAll('[data-g]')) b.addEventListener('pointerdown', e => { e.preventDefault(); son.init(); epee.poser(b.dataset.g); }); $('g-efface').onclick = () => epee.effacer();
$('b-tri').onclick = () => tri.lancer(); $('b-neuf').onclick = () => tri.lancer(true); $('b-epr').onclick = () => { vueEpr = true; drawRang(); }; $('b-treb').onclick = () => tri.une('treb'); $('b-epee').onclick = () => tri.une('epee');
for (const b of $('quoi').querySelectorAll('button')) b.onclick = () => tri.changer(b.dataset.e);
/* le doigt et la souris pendant une épreuve à pied */
const piste = { id: null, x: 0, y: 0, x0: 0, y0: 0 };
toile.addEventListener('pointerdown', e => { if (!aPied() || phase !== 'epreuve') return; Object.assign(piste, { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }); if (mode === 'treb' && e.pointerType === 'mouse' && e.button === 0) tch.t = 1; });
toile.addEventListener('pointermove', e => { if (!aPied() || phase !== 'epreuve' || mode !== 'treb' || enPause) return; const dx = e.pointerType === 'mouse' ? e.movementX : e.pointerId === piste.id ? e.clientX - piste.x : 0; piste.x = e.clientX; treb.tourner(dx * (e.pointerType === 'mouse' ? 0.0007 : 0.0011) * Math.min(2, 900 / innerWidth)); });
for (const n of ['pointerup', 'pointercancel']) toile.addEventListener(n, e => { tch.t = e.pointerType === 'mouse' ? 0 : tch.t; if (!aPied() || e.pointerId !== piste.id) return; piste.id = null; if (mode !== 'epee' || n !== 'pointerup') return; const dx = e.clientX - piste.x0, dy = e.clientY - piste.y0; if (Math.hypot(dx, dy) < 50) return; if (Math.abs(dx) > Math.abs(dy)) epee.poser(dx > 0 ? 'AG' : 'AD'); else if (dy > 0) epee.poser('AH'); });
const TPIED = { ArrowLeft: 'G', ArrowUp: 'H', ArrowRight: 'D' };
addEventListener('keydown', e => { if (!aPied() || phase !== 'epreuve' || enPause || e.target.tagName === 'INPUT') return; if (mode === 'epee') { if (TPIED[e.key] && !e.repeat) { e.preventDefault(); epee.poser((e.shiftKey ? 'P' : 'A') + TPIED[e.key]); } else if (e.key === 'Backspace') { e.preventDefault(); epee.effacer(); } return; } if (e.key === 'ArrowLeft') tch.gx = -1; else if (e.key === 'ArrowRight') tch.gx = 1; else if (e.key === 'ArrowDown') tch.a = 1; else if (e.key === 'ArrowUp') tch.t = 1; else if (e.key === 'Enter' && !e.repeat) tch.f = 1; else return; e.preventDefault(); });
addEventListener('keyup', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') tch.gx = 0; else if (e.key === 'ArrowDown') tch.a = 0; else if (e.key === 'ArrowUp') tch.t = 0; });
let vueEpr = false;
