/* ============================================================
   LE TRÉBUCHET : chacun ses trois tours de bois. On charge au
   treuil, on oriente, on tire la corde. Quand le boulet d'en face
   vient sur soi, on se baisse pour de vrai derrière la palissade.
   Tout est calculé dans le repère du tireur, face à -z. Le camp
   d'en face est le même, retourné, à LOIN mètres.
   ============================================================ */
const LOIN = 58, MX = 2.7, AXE = 4.4, BRAS = 6.0, P0H = 11.5, TANGAGE = 0.70, PMIN = 34, PMAX = 80, TOURS = [[-9, -46], [9, -57], [3.5, -70]], VMAX = 0.38, PARTOUR = 9;
const champT = noeud('champ', null); champT.parent = rig; champT.setEnabled(false);
const camps = [noeud('camp', champT), noeud('camp', champT)]; camps[1].position.z = -LOIN; camps[1].rotation.y = PI;

const PIERRE = avecRelief(mat('pierre taillée', { c: '#a59a88', t: usure, r: 0.95 }), ACIER_R, 0.9), CORDE = mat('corde', { c: '#b89a68', r: 1 });
/* la machine : un châssis, un bras qui bascule, une huche lestée, une fronde */
class Trebuchet {
  constructor(p) {
    this.racine = noeud('trébuchet', p); this.racine.position.x = MX; const L = []; const po = (w, h, d, x, y, z, rx = 0, rz = 0) => { const b = boite('t', w, h, d, x, y, z); b.rotation.set(rx, 0, rz); L.push(b); return b; };
    for (const s of [-1, 1]) { po(0.26, 0.26, 6.4, s * 1.05, 0.13, 0.2); for (const [z, a] of [[-1.9, -0.405], [1.9, 0.405]]) po(0.22, AXE * 1.09, 0.22, s * (1.05 - 0.09), AXE / 2, z / 2, -a); po(0.18, AXE, 0.18, s * 0.96, AXE / 2, 0); po(0.16, 0.16, 2.0, s * 0.98, 1.9, 0); po(0.34, 0.30, 0.34, s * 0.94, AXE, 0); }
    for (const z of [-2.8, -1.2, 1.2, 3.2]) po(2.3, 0.20, 0.24, 0, 0.13, z); for (const z of [-0.95, 0.95]) po(1.95, 0.14, 0.14, 0, 1.9, z); for (const s of [-1, 1]) for (const z of [-2.2, 2.6]) { const r = B.MeshBuilder.CreateCylinder('roue', { height: 0.14, diameter: 0.9, tessellation: 18 }, scene); r.rotation.z = PI / 2; r.position.set(s * 1.32, 0.45, z); L.push(r); }
    porte(fondre(L, M.bois, this.racine)); { const F = []; for (const s of [-1, 1]) { const c = cyl('axe', 0.1, 0.30, 0.30, null, null, 14); c.rotation.z = PI / 2; c.position.set(s * 1.14, AXE, 0); F.push(c); } fondre(F, M.sombre, this.racine); }
    const b = this.bras = noeud('bras', this.racine); b.position.y = AXE; const A = []; { const q = peau('fût', [[-2.1, 0.20, 0.23], [0, 0.20, 0.24], [3, 0.14, 0.16], [BRAS, 0.075, 0.08]].map(r => ({ c: [0, 0, r[0]], u: [1, 0, 0], v: [0, 1, 0], a: r[1], b: r[2] })), 10, { ru: 1, rv: 0.4 }); A.push(q); for (const z of [-1.5, -0.6, 0.6, 1.8, 3, 4.2]) { const c = cyl('l', 0.16, 0.49 - Math.max(0, z) * 0.055, 0.49 - Math.max(0, z) * 0.055, null, null, 12); c.rotation.x = PI / 2; c.position.z = z; A.push(c); } } porte(fondre(A, avecRelief(mat('fût', { c: '#b08a5c', t: boisTex, r: 0.8 }), relief(boisTex, 0.9, 'relief fût'), 0.7), b)); { const c = cyl('axe', 1.9, 0.16, 0.16, M.sombre, b, 12); c.rotation.z = PI / 2; }
    const h = this.huche = noeud('huche', b); h.position.z = -2.0; const H = [boite('h', 1.35, 1.25, 1.15, 0, -1.45, 0), boite('h', 1.48, 0.12, 1.28, 0, -0.84, 0), boite('h', 1.48, 0.12, 1.28, 0, -2.06, 0)]; for (const s of [-1, 1]) H.push(boite('h', 0.10, 1.0, 0.14, s * 0.55, -0.42, 0)); porte(fondre(H, M.bois, h)); const S = []; for (let i = 0; i < 9; i++) { const c = boule('p', 0.42, 0.34, 0.40, null, null, 6); c.position.set(-0.42 + (i % 3) * 0.42, -0.78, -0.36 + Math.floor(i / 3) * 0.36); S.push(c); } fondre(S, PIERRE, h);
    this.cordes = [0, 1].map(() => cyl('fronde', 1, 0.022, 0.022, CORDE, this.racine, 5)); for (const c of this.cordes) { c.rotationQuaternion = new B.Quaternion(); } this.boulet = boule('boulet', 0.62, 0.60, 0.62, PIERRE, this.racine, 10); porte(this.boulet);
    this.hisse = cyl('câble', 1, 0.03, 0.03, CORDE, this.racine, 5); this.hisse.rotationQuaternion = new B.Quaternion(); this.a = -1.15; this.c = -0.25; this.th = 0; this.t = 9; this.va = 0; this.poser();
  }
  get pret() { return this.t > 1.1; } // le bras a fini de battre
  angle(c) { return c < 0 ? mix(-1.15, 0.35, (c + 0.25) / 0.25) : mix(0.35, 0.72, c); }
  tirer() { this.a0 = this.a; this.t = 0; }
  vivre(dt, f) { // f : appelé quand la pierre quitte la fronde
    if (this.t < 1.1) { const av = this.t; this.t += dt; const u = clamp(this.t / 0.62); this.a = this.t < 0.62 ? mix(this.a0, -1.0, u * u * (1.6 - 0.6 * u)) : -1.15 + 0.15 * Math.cos((this.t - 0.62) * 9) * Math.exp(-(this.t - 0.62) * 2.2); if (av < 0.44 && this.t >= 0.44) f && f(); if (this.t >= 1.1) this.c = -0.25; } else this.a = vers(this.a, this.angle(this.c), 14, dt); this.poser();
  }
  poser() {
    this.racine.rotation.y = -this.th; this.bras.rotation.x = this.a; this.huche.rotation.x = -this.a; const ca = Math.cos(this.a), sa = Math.sin(this.a), y = AXE - BRAS * sa, z = BRAS * ca, vol = this.t < 1.1, k = vol ? doux(this.t / 0.44) : 0; // bout du bras
    this.boulet.setEnabled(!vol || this.t < 0.44); const w = mix(-0.15, 1, k), B2 = this.boulet.position; if (!vol) { const r = Math.min(2.3, y - 0.30); B2.set(0, y - r * 0.98, z - 0.25); if (this.c < 0) B2.y = Math.max(0.31, B2.y); } else { const dx = -sa, dz = ca; _w.set(0, mix(-0.98, dx, w), mix(-0.2, dz, w)).normalize(); B2.set(0, Math.max(0.31, y + _w.y * 2.3), z + _w.z * 2.3); }
    for (const [i, c] of this.cordes.entries()) { c.setEnabled(this.boulet.isEnabled(false)); pa.set(i ? 0.05 : -0.05, y, z); pb.copyFrom(B2).addInPlaceFromFloats(i ? 0.2 : -0.2, 0.15, 0); this.lier(c, pa, pb); } this.hisse.setEnabled(!vol); pa.set(0, AXE - 4.4 * sa, 4.4 * ca); pb.set(0, 0.5, 2.9); this.lier(this.hisse, pa, pb);
  }
  lier(m, a, b) { b.subtractToRef(a, _y); const l = _y.length(); _pl.set(1, 0, 0.01); tendre(m, a, b, _pl); m.position.addInPlace(_w.copyFrom(b).subtractInPlace(a).scaleInPlace(0.5)); m.scaling.y = l; }
}

/* ---------- les tours : des planches, toutes dans deux maillages ---------- */
const bois = {
  L: [], vif: [], sale: false,
  faire() {
    const HB = 2.1, dem = 1.5; TOURS.forEach((_, i) => { for (const camp of [0, 1]) { const [x, z] = this.lieu(camp, i); for (let e = 0; e < 3; e++) { const y = e * HB; for (const a of [-1, 1]) for (const b of [-1, 1]) this.plus(0, camp, i, e, x + a * dem, y + HB / 2, z + b * dem, 0); for (let f = 0; f < 4; f++) for (let k = 0; k < 5; k++) { if (e === 0 && f === 0 && k === 2) continue; const u = -1.2 + k * 0.6, r = f * PI / 2, c = Math.cos(r), s2 = Math.sin(r); this.plus(1, camp, i, e, x + u * c + dem * s2, y + HB / 2 + alea(-0.05, 0.05), z - u * s2 + dem * c, r); } } for (let f = 0; f < 4; f++) for (let k = 0; k < 3; k++) { const u = -1.2 + k * 1.2, r = f * PI / 2, c = Math.cos(r), s2 = Math.sin(r); this.plus(2, camp, i, 2, x + u * c + 1.62 * s2, 3 * HB + 0.32, z - u * s2 + 1.62 * c, r); } } });
    const b0 = boite('poteau', 0.24, HB + 0.1, 0.24, 0, 0, 0, M.bois), b1 = boite('planche', 0.56, HB, 0.07, 0, 0, 0, M.bois), b2 = boite('créneau', 0.62, 0.72, 0.10, 0, 0, 0, M.bois); this.m = [b0, b1, b2].map((m, t) => { const N = this.L.filter(q => q.t === t); N.forEach((q, i) => { q.i = i; }); m.parent = champT; m.alwaysSelectAsActiveMesh = true; m.isPickable = false; const f = new Float32Array(N.length * 16); m.thinInstanceSetBuffer('matrix', f, 16, false); porte(m); return { m, f }; }); this.raz();
  },
  lieu(camp, i) { const [x, z] = TOURS[i]; return camp ? [x, z] : [-x, -LOIN - z]; }, // mes tours, à mes côtés ; les siennes, autour de lui
  plus(t, camp, i, e, x, y, z, r) { this.L.push({ t, camp, tour: i, e, r: V(x, y, z), a: r, p: V(x, y, z), q: new B.Quaternion(), v: V(), w: V(), sol: false }); },
  ecrire(o) { const { m, f } = this.m[o.t]; B.Matrix.ComposeToRef(o.k ? _zero : _un, o.q, o.p, _mm); _mm.copyToArray(f, o.i * 16); this.sale = true; },
  raz() { this.vif.length = 0; for (const o of this.L) { o.p.copyFrom(o.r); B.Quaternion.RotationYawPitchRollToRef(o.a, 0, 0, o.q); o.k = 0; this.ecrire(o); } this.pousser(); },
  pousser() { if (this.sale) { for (const { m } of this.m) m.thinInstanceBufferUpdated('matrix'); this.sale = false; } },
  casser(camp, i, bas, dir) { // bas : 1 le haut s'effondre, 0 tout tombe
    for (const o of this.L) { if (o.camp !== camp || o.tour !== i || this.vif.includes(o)) continue; if (bas ? o.e === 0 || (o.e === 1 && Math.random() < 0.55) : o.t === 0 && o.e === 0 && Math.random() < 0.6) continue; o.v.set(dir.x * hasard(1, 6) + hasard(-3, 3), hasard(-1, 5.5), dir.z * hasard(1, 6) + hasard(-3, 3)); o.w.set(hasard(-5, 5), hasard(-3, 3), hasard(-5, 5)); o.sol = false; o.t0 = 0; this.vif.push(o); }
  },
  vivre(dt) {
    if (!dt) return; for (const o of this.vif) { if (o.sol) continue; o.v.y -= 9.81 * dt; o.p.addInPlace(_w.copyFrom(o.v).scaleInPlace(dt)); B.Quaternion.RotationYawPitchRollToRef(o.w.y * dt, o.w.x * dt, o.w.z * dt, _q1); _q1.multiplyToRef(o.q, o.q); if (o.p.y < 0.14) { o.p.y = 0.14; if (o.v.y < -2.5) { o.v.y *= -0.22; o.v.x *= 0.5; o.v.z *= 0.5; o.w.scaleInPlace(0.4); } else { const e = o.q.toEulerAngles(); B.Quaternion.RotationYawPitchRollToRef(e.y, PI / 2, 0, o.q); o.p.y = 0.05 + Math.random() * 0.12; o.sol = true; } } this.ecrire(o); } this.pousser();
  }
};
const _un = V(1, 1, 1), _zero = V(0, 0, 0);

/* ---------- la trajectoire ---------- */
const trajet = (th, R) => { const c = Math.cos(TANGAGE), t = Math.tan(TANGAGE), w = Math.sqrt(9.81 * R * R / (2 * c * c * (P0H + R * t))); return { th, R, x: MX + Math.sin(th), z: -Math.cos(th), sx: Math.sin(th), sz: -Math.cos(th), vh: w * c, vy: w * Math.sin(TANGAGE), T: R / (w * c) }; };
const lePoint = (q, t, o) => o.set(q.x + q.sx * q.vh * t, P0H + q.vy * t - 4.905 * t * t, q.z + q.sz * q.vh * t);
const retourner = p => p.set(-p.x, p.y, -LOIN - p.z); // du repère d'en face au mien
function chute(q, vies) { // où tombe la pierre : { t, tour, ecart, x, z }
  for (let t = q.T * 0.45; t < q.T + 0.02; t += 0.02) { lePoint(q, t, pc); for (let i = 0; i < 3; i++) { const h = [0, 3.4, 6.9][vies[i]]; if (!h || pc.y > h || Math.abs(pc.x - TOURS[i][0]) > 1.95 || Math.abs(pc.z - TOURS[i][1]) > 1.95) continue; const ec = Math.abs((TOURS[i][0] - q.x) * q.sz - (TOURS[i][1] - q.z) * q.sx); return { t, tour: i, ecart: ec, x: pc.x, y: pc.y, z: pc.z }; } } lePoint(q, q.T, pc); return { t: q.T, tour: -1, ecart: 9, x: pc.x, y: 0, z: pc.z, moi: Math.hypot(pc.x, pc.z + LOIN) < 4.5 };
}
const viserVers = (x, z) => { const dx = x - MX, d = Math.hypot(dx, z), th = Math.asin(clamp(dx / d, -0.9, 0.9)); return [th, d - 1]; };

/* ---------- l'épreuve ---------- */
const TREB = [{ v: 13.5, e: 3.0, ab: 0.35 }, { v: 12, e: 2.3, ab: 0.75 }, { v: 11, e: 2.1, ab: 0.4 }, { v: 11.5, e: 1.5, ab: 0.65 }, { v: 10, e: 1.3, ab: 0.8 }];
const cT = noeud('commandes', camps[0]);
const treb = EPREUVES.treb = {
  nom: 'Le trébuchet', fait: false, vies: [[2, 2, 2], [2, 2, 2]], tirs: [], abri: 0, ligne: false,
  faire() {
    this.fait = true; bois.faire(); this.mac = [new Trebuchet(camps[0]), new Trebuchet(camps[1])]; const P = [], q = noeud('palissade', null);
    for (const c of camps) { const L = []; for (let i = 0; i < 9; i++) { const b = boite('p', 0.29, 1.30 + (i % 3) * 0.02, 0.07, -1.32 + i * 0.30, 0.65, -1.18); b.rotation.z = alea(-0.012, 0.012); L.push(b); } for (const y of [0.35, 1.05]) L.push(boite('p', 2.7, 0.12, 0.08, -0.12, y, -1.10)); for (const x of [-1.2, 0.95]) { const b = boite('p', 0.12, 1.45, 0.12, x, 0.6, -0.72); b.rotation.x = -0.62; L.push(b); } const m = porte(fondre(L, M.bois, c)); m.receiveShadows = true; if (c === camps[0]) this.pal = m; } q.dispose();
    // le treuil, la barre et la corde, à portée de main
    { const L = [boite('m', 0.12, 1.02, 0.12, 0.80, 0.51, -0.30), boite('m', 0.12, 1.02, 0.12, 1.30, 0.51, -0.30), boite('m', 0.75, 0.10, 0.5, 1.05, 0.05, -0.30), boite('m', 0.12, 2.15, 0.12, -0.72, 1.07, -0.50), boite('m', 0.42, 0.09, 0.09, -0.55, 2.08, -0.50)]; porte(fondre(L, M.bois, cT)); const t = this.treuil = noeud('treuil', cT); t.position.set(0.66, 1.02, -0.30); const K = [cyl('t', 0.70, 0.13, 0.13, null, null, 14)]; K[0].rotation.z = PI / 2; K[0].position.x = 0.36; porte(fondre(K, avecRelief(mat('cordage', { c: '#b89a68', r: 1 }), TISSU_R, 1.5), t)); const G = [boite('m', 0.035, 0.24, 0.045, 0, 0.12, 0), cyl('m', 0.15, 0.036, 0.036, null, null, 10)]; G[1].rotation.z = PI / 2; G[1].position.set(-0.075, 0.22, 0); porte(fondre(G, M.sombre, t)); }
    { const b = this.barre = noeud('barre', cT); b.position.set(0, 0.98, -0.70); const K = [boite('b', 0.045, 0.045, 0.62, 0, 0, -0.10), cyl('b', 0.16, 0.042, 0.042, null, null, 10)]; K[1].position.set(0, 0.06, 0.20); porte(fondre(K, M.sombre, b)); const s2 = boite('b', 1.15, 0.05, 0.07, 0, 0.93, -0.98, M.bois, cT); porte(s2); }
    { const c = this.corde = noeud('corde', cT); c.position.set(-0.42, 1.52, -0.50); this.brin = cyl('c', 1, 0.022, 0.022, CORDE, cT, 6); const K = B.MeshBuilder.CreateTorus('anneau de tir', { diameter: 0.13, thickness: 0.026, tessellation: 20 }, scene); K.rotation.x = PI / 2; K.position.y = -0.06; K.material = mat('anneau rouge', { c: '#a3202c', r: 0.7 }); K.parent = c; porte(K); }
    this.pierres = [0, 1, 2, 3].map(() => { const m = porte(boule('boulet', 0.62, 0.60, 0.62, PIERRE, champT, 10)); m.setEnabled(false); return m; }); this.ombres = this.pierres.map(() => { const m = B.MeshBuilder.CreateGround('ombre du boulet', { width: 1.6, height: 1.6 }, scene); m.material = lumT('ombre boulet', '#1a120a', 0.34, false); m.material.opacityTexture = poudre; m.parent = champT; m.setEnabled(false); return m; });
    this.mO = lumT('zone', '#fff6df', 0.95); this.mV = lumT('zone sûre', '#ffb400', 1); this.mR = lumT('zone rouge', '#ff3b22', 0.95); this.zone = ruban('zone', 1, 0.84); this.zone.parent = champT; this.zone.renderingGroupId = 1; this.dang = ruban('danger', 1, 0.86, 48, 1); this.dang.material = this.mR; this.dang.parent = champT; this.dang.renderingGroupId = 1; this.dang.scaling.setAll(2.6);
    { const b = this.arc = boule('arc', 0.16, 0.16, 0.16, this.mO, champT, 5); b.renderingGroupId = 1; b.isPickable = false; b.alwaysSelectAsActiveMesh = true; this.arcF = new Float32Array(26 * 16); b.thinInstanceSetBuffer('matrix', this.arcF, 16, false); }
    this.mots = new Mots([['Tourne le treuil', C.os], ['Vise une tour', '#ffc633'], ['Tire la corde !', '#ffc633'], ['Baisse-toi !', '#ff8a70'], ['Treuil bloqué', '#ff8a70'], ['Reste caché', '#9fd8ff']], 3.4); this.et = [['Treuil', 0.66, 1.42, -0.32], ['Visée', 0, 1.22, -0.62], ['Corde', -0.42, 1.74, -0.52]].map(([t, x, y, z]) => { const m = new Mots([[t, C.os]], 0.40); m.m.parent = cT; m.m.position.set(x, y, z); return m; });
  },
  ranger() { champT.setEnabled(false); if (!this.fait) return; this.mots.dire(-1); if (this.lui) this.lui.montrer(false); this.hud(false); son.tapis && son.c && son.tapis('treuil', 0, 0.05); },
  /* adv : le chevalier d'en face, n : son rang (pour son adresse) */
  entrer(adv, n, ligneOn) {
    if (!this.fait) this.faire(); this.ranger(); descendre('treb', 'jour', 6, 86, true, false); lices.fond.setEnabled(false); champT.setEnabled(true); this.ligne = !!ligneOn; this.A = adv; this.n = n; this.vies = [[2, 2, 2], [2, 2, 2]]; this.tirs = []; for (const m of [...this.pierres, ...this.ombres]) m.setEnabled(false); bois.raz(); this.abri = 0; this.tch = 0; this.bloque = 0; this.fini = null; this.touche = 0; this.coups = 0; this.t = 0; this.c0 = 0; this.ang = 0; this.tire = 0; this.sens = 1; for (const h of mains) h.prise = null;
    for (const m of this.mac) { m.c = -0.25; m.th = 0; m.t = 9; m.a = -1.15; m.poser(); } this.lui = pieton(ligneOn ? 'ami' + adv.nom : n, adv); this.lui.remettre(); this.lui.racine.parent = camps[1]; this.lui.racine.position.set(0, 0, -0.3); this.lui.racine.rotation.y = 0; this.lui.montrer(true); this.lui.epee.racine.setEnabled(false); this.lui.main.set(0.42, 1.10, -0.28); this.lui.dir.set(0, 0, -1);
    for (const e of this.ecus || []) e.dispose(); this.ecus = TOURS.map(([x, z], i) => { const e = porte(paveMesh(adv, champT, 3.0)); e.rotation.y = PI; e.position.set(x, 5.05, z + 1.66); return e; }); const F = this.F = { doux: [1.3, 1.5], franc: [1, 1], rude: [0.82, 0.7] }[cfg.force], K = TREB[clamp(n | 0, 0, 4)]; this.K = { v: K.v * F[0], e: K.e * F[1], ab: K.ab }; this.ia = { k: 0, sans: 1, t: 0, d: this.K.v * 0.85, th: 0, R: 60, vu: 0 }; this.ia.but = this.choisir(); this.dessiner(); drawRang();
  },
  commencer() { phase = 'epreuve'; tp = 0; this.t = 0; carte(null); son.appel(); foule.but = 0.7; dire('Abats ses tours', '', 1.5); drawRang(); this.hud(true); },
  hud(v) { $('score').hidden = !v || xrOn; if (v) this.dessiner(); },
  dessiner() { const f = i => '■'.repeat(this.vies[i].filter(x => x).length).padEnd(3, '□'), e = $('score'); e.replaceChildren(...[[this.A ? this.A.nom : '', f(1)], ['Toi', f(0)]].map(([a, b]) => { const s2 = document.createElement('span'); s2.append(a + ' ', Object.assign(document.createElement('b'), { textContent: b })); return s2; })); },
  /* ---------- tirer ---------- */
  lancer(camp, th, R, t0 = 0) {
    const m = this.mac[camp]; m.th = th; m.a = m.angle(Math.max(0, m.c)); m.tirer(); const q = trajet(th, R), c = chute(q, this.vies[1 - camp]); m.t = t0; const o = { camp, q, c, t: -0.44 + t0, i: 0 }; const pris = new Set(this.tirs.map(x => x.i)); o.i = [0, 1, 2, 3].find(k => !pris.has(k)) ?? 0; this.tirs.push(o); const p = V(camp ? -MX : MX, 4, camp ? -LOIN : 0); if (son.c) { const l = son.lieu(p); if (!son.jouer('trebuchet', l, camp ? 1.6 : 1.1, hasard(0.95, 1.05))) son.bois(p, 1.2); }
    if (!camp) { vibrerTout(1, 260); secousse = 0.6; this.coups++; if (this.ligne) ligne.tell({ k: 'tir', th, R }); } else if (c.moi && !this.ligne) { } return o;
  },
  feu() { // ma corde
    const m = this.mac[0]; if (phase !== 'epreuve' || this.fini || !m.pret || m.c < 0 || this.bloque > 0) { if (phase === 'epreuve') { son.bois(null, 0.5); vibrerTout(0.3, 40); } return false; } this.lancer(0, m.th, mix(PMIN, PMAX, m.c)); return true;
  },
  tomber(o) {
    const { camp, c, q } = o, p = V(c.x, c.y, c.z); if (camp) retourner(p); const loin = Math.hypot(p.x, p.z), pres = clamp(1.25 - loin / 50, 0.12, 1), v2 = V(camp ? -q.sx : q.sx, 0, camp ? -q.sz : q.sz); if (c.tour >= 0) {
      const V2 = this.vies[1 - camp], plein = c.ecart < 0.6, av = V2[c.tour]; V2[c.tour] = Math.max(0, av - (plein ? 2 : 1)); bois.casser(1 - camp, c.tour, V2[c.tour] ? 1 : 0, v2); if (!camp) this.ecus[c.tour].setEnabled(false); if (son.c) { const l = son.lieu(V(p.x, 3, p.z)); if (!son.jouer('fracas', l, 1.5 + (1 - pres) * 2, hasard(0.92, 1.05))) son.choc(V(p.x, 3, p.z), 1.4); } foule.but = 1; this.dessiner();
      if (!camp) { if (!this.fini) dire(plein ? 'En plein dessus !' : V2[c.tour] ? 'Touchée !' : 'Abattue !', '', 1.3); vibrerTout(0.7, 120); } else { if (!this.fini) dire(V2[c.tour] ? 'Ta tour vacille' : 'Ta tour s’écroule', '', 1.3); vibrerTout(pres, 220); secousse = Math.max(secousse, pres); }
    } else { if (son.c) { const l = son.lieu(V(p.x, 0.5, p.z)); if (!son.jouer('terre', l, 1.2 + (1 - pres) * 1.5, hasard(0.9, 1.05))) son.chute(V(p.x, 0.5, p.z), 5); } if (camp && c.moi) this.recevoirBoulet(p); else if (!camp && c.moi && !this.ligne) { if (Math.random() > this.K.ab) { this.ia.d += 5; this.ia.gel = 5; this.lui.reculer(3); dire('Il est sonné !', 'son tir attendra', 1.4); } else dire('Il s’est baissé', '', 1.1); } if (camp) vibrerTout(pres * 0.8, 160); }
    for (let k = 0; k < 2; k++) { _c.set(p.x - monde.position.x, 0, p.z - monde.position.z); pC.large = 1.6; souffler(_c); } if (c.moi || loin < 26) eclater(V(p.x, Math.max(0.3, p.y), p.z), v2, 1);
  },
  recevoirBoulet() { // il visait droit sur moi
    vibrerTout(1, 420); secousse = 1.5; const ok = xrOn ? tete.p.y < AUSOL - 0.32 : this.abri > 0.55; if (this.ligne) ligne.tell({ k: 'baisse', ok }); if (ok) { dire('Bien caché', 'la palissade a tenu', 1.3); return; } this.touche++; noir.eclair = 0.4; this.bloque = 2.4; this.mac[0].c = -0.25; for (const h of mains) h.prise = null; son.fer(null, 1); if (son.c) son.jouer('stupeur', son.sortie, 0.6); dire('Touché !', 'ton treuil est à refaire', 1.6);
  },
  /* ---------- l'adversaire ---------- */
  choisir() { const V2 = this.vies[0].map((v2, i) => v2 ? i : -1).filter(i => i >= 0); this.ia.k = (this.ia.k | 0) + 1; this.ia.moi = !V2.length || (this.ia.k > 1 && (this.ia.sans >= 2 || Math.random() < 0.34)); this.ia.sans = this.ia.moi ? 0 : (this.ia.sans | 0) + 1; const i = V2[Math.floor(Math.random() * V2.length)] ?? 0, [x, z] = this.ia.moi ? [0, -LOIN + 0.6] : TOURS[i], [th, R] = viserVers(x, z), g = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15, e = this.K.e * (this.ia.moi ? 0.35 : 1); this.ia.th = th + g() * e * 0.6 / R; this.ia.R = R + (this.ia.moi ? 0 : -1.2) + g() * e; return i; },
  penser(d) {
    const I = this.ia, m = this.mac[1]; I.t += d; if (I.gel > 0) { I.gel -= d; m.c = Math.max(-0.25, m.c - d * 0.3); return; } if (m.pret) { const k = clamp(I.t / I.d); m.c = mix(-0.25, clamp((I.R - PMIN) / (PMAX - PMIN)), doux(k * 1.06)); m.th = vers(m.th, I.th, 2, d); this.lui.main.set(0.42, 1.10 + 0.14 * Math.sin(this.t * 6), -0.28 + 0.14 * Math.cos(this.t * 6)); if (k >= 1 && !this.fini) { this.lancer(1, I.th, I.R); I.t = 0; I.d = this.K.v * hasard(0.85, 1.15); this.choisir(); } }
  },
  /* ---------- à chaque image : d, le temps du jeu ; dt, celui des mains ---------- */
  vivre(d, dt) {
    const m = this.mac[0], jeu = phase === 'epreuve' && !this.fini; if (phase === 'epreuve') this.t += d; this.bloque = Math.max(0, this.bloque - d); if (xrOn) { this.manier(dt, jeu); this.abri = clamp((AUSOL - tete.p.y) / 0.32); } else this.ecran(dt, jeu);
    if (jeu && !this.ligne) this.penser(d); else if (this.ligne && ligne.frais) { const g = ligne.geste, a = this.mac[1]; if (a.pret) { a.c = vers(a.c, clamp(g[2], -0.25, 1), 8, dt); a.th = vers(a.th, clamp(g[3], -VMAX, VMAX), 8, dt); } this.lui.bas = vers(this.lui.bas, clamp(g[4]), 10, dt); this.lui.main.set(0.42, 1.10 + 0.14 * Math.sin(a.c * 25), -0.28 + 0.14 * Math.cos(a.c * 25)); }
    for (const a of this.mac) a.vivre(d); if (!this.ligne) this.lui.bas = vers(this.lui.bas, this.tirs.some(o => !o.camp && o.c.moi && o.t > 0.8 && this.K.ab > 0.5) ? 1 : 0, 6, d || 1e-4); this.lui.vivre(d); this.lui.poser(T, false);
    // les pierres en vol
    let danger = 0; for (let i = this.tirs.length - 1; i >= 0; i--) { const o = this.tirs[i], pi = this.pierres[o.i], om = this.ombres[o.i]; o.t += d; const vol = o.t > 0; pi.setEnabled(vol); om.setEnabled(vol); if (vol) { lePoint(o.q, Math.min(o.t, o.c.t), pi.position); if (o.camp) retourner(pi.position); pi.rotation.x += d * 5; om.position.set(pi.position.x, 0.03, pi.position.z); om.scaling.setAll(1 + pi.position.y * 0.05); } if (o.camp && o.c.moi) { danger = Math.max(danger, o.t > 0.2 ? 1 : 0); if (o.t > o.c.t - 2.6 && !o.siffle) { o.siffle = 1; if (son.c) son.jouer('boulet', son.lieu(V(pi.position.x * 0.3, 8, -12)), 1.5); } if (o.t > 0.2) { this.dang.position.set(-o.c.x, 0.05, -LOIN - o.c.z); } } if (o.t >= o.c.t) { this.tirs.splice(i, 1); pi.setEnabled(false); om.setEnabled(false); this.tomber(o); } }
    this.dang.setEnabled(!!danger && !!cfg.repere); this.danger = danger;
    // ce que je vise
    const charge = m.pret && m.c >= 0 && jeu, q = trajet(m.th, mix(PMIN, PMAX, clamp(m.c))), c = chute(q, this.vies[1]); this.sur = c.tour >= 0 || c.moi; const on = charge && !!cfg.repere; this.zone.setEnabled(on); this.arc.setEnabled(on && cfg.force !== 'rude'); if (on) { const r = 1.35 + 0.02 * -c.z; this.zone.position.set(c.x, Math.max(c.y, r * 0.8), c.z + 1.8); this.zone.scaling.setAll(r); this.zone.material = this.sur ? this.mV : this.mO; this.arc.material = this.zone.material; for (let i = 0; i < 26; i++) { lePoint(q, c.t * (i + 1) / 27, pb); const k = 0.5 + 0.02 * -pb.z; B.Matrix.ComposeToRef(_c.set(k, k, k), UNIT, pb, _mm); _mm.copyToArray(this.arcF, i * 16); } this.arc.thinInstanceBufferUpdated('matrix'); }
    this.montrerCommandes(m, dt); { const w = !jeu ? -1 : danger ? this.abri < 0.9 ? 3 : 5 : this.bloque > 0 ? 4 : !m.pret ? -1 : m.c < 0 || (m.c < 0.02) ? 0 : this.sur ? 2 : 1; const mot = dits.isEnabled() && w !== 3 && w !== 5 ? -1 : w; if (mot !== this.mots.i) this.mots.dire(xrOn ? mot : -1); this.mots.m.position.set(0, tete.p.y + 0.74, -4.2); this.consigne = w; }
    if (this.et) { const vu = (memo.treb | 0) < 2 && jeu && xrOn; this.et.forEach((e, i) => e.dire(vu && this.consigne === [0, 1, 2][i] ? 0 : -1)); }
    if (!xrOn) this.boutons(); this.juger(d); if (this.ligne) this.dire();
  },
  gens(d) { bois.vivre(d); },
  montrerCommandes(m, dt) { this.ang = xrOn && mains.some(h => h.prise === 'treuil') ? this.ang : -(m.c + 0.25) * (PMAX - PMIN) / PARTOUR * TAU; this.treuil.rotation.x = this.ang; this.barre.position.x = m.th / VMAX * 0.42; const tire = this.tire; this.corde.position.y = 1.52 - tire; const l = 2.04 - (1.52 - tire); this.brin.scaling.y = l; this.brin.position.set(-0.42, 2.04 - l / 2, -0.50); cT.setEnabled(true); if (!mains.some(h => h.prise === 'corde')) this.tire = vers(this.tire, 0, 10, dt); },
  poignee(n, o) { if (n === 'treuil') return o.set(0.585, 1.02 + 0.22 * Math.cos(this.ang), -0.30 + 0.22 * Math.sin(this.ang)); if (n === 'barre') return o.set(this.barre.position.x, 1.04, -0.50); return o.set(-0.42, this.corde.position.y - 0.06, -0.50); },
  manier(dt, jeu) {
    const m = this.mac[0]; for (const h of mains) {
      if (!h.ok || !h.sq || !jeu) { h.prise = null; h.tient = false; } else if (h.sqDown) { let d0 = 0.30, n0 = null; for (const n of ['treuil', 'barre', 'corde']) { const d = B.Vector3.Distance(h.p, this.poignee(n, _c)); if (d < d0 && !mains.some(x => x !== h && x.prise === n)) { d0 = d; n0 = n; } } h.prise = n0; h.tient = !!n0; if (n0) { vibrer(h, 0.6, 40); h.y0 = h.p.y + this.tire; h.x0 = h.p.x - this.barre.position.x; if (n0 === 'treuil') h.a0 = Math.atan2(h.p.z + 0.30, h.p.y - 1.02) - this.ang; } }
      if (h.prise === 'treuil') { let a = Math.atan2(h.p.z + 0.30, h.p.y - 1.02) - h.a0 - this.ang; a -= Math.round(a / TAU) * TAU; if (this.bloque > 0 || !m.pret) { h.a0 += a; } else { a = clamp(a, -14 * dt, 14 * dt); const av = m.c; m.c = clamp(m.c - a / TAU * PARTOUR / (PMAX - PMIN), -0.25, 1); const r = (m.c - av) * (PMAX - PMIN) / PARTOUR * TAU; this.ang -= r; this.cran(Math.abs(r), h); if (r === 0) h.a0 += a; } }
      if (h.prise === 'barre') { const av = m.th; m.th = clamp((h.p.x - h.x0) / 0.42, -1, 1) * VMAX; h.fond = Math.max(h.fond || 0, clamp(Math.abs(m.th - av) / dt * 0.6, 0, 0.35)); }
      if (h.prise === 'corde') { this.tire = clamp(h.y0 - h.p.y, 0, 0.34); h.fond = Math.max(h.fond || 0, this.tire); if (this.tire > 0.20) { h.prise = null; h.tient = false; this.feu(); } }
    }
  },
  cran(r, h) { this.crans = (this.crans || 0) + r; if (r > 1e-4) this.tT = T; if (this.crans > 0.35) { this.crans = 0; if (h) vibrer(h, 0.32, 30); else vibrerTout(0.12, 12); if (son.c && !son.e.treuil) son.bois(V(0.7, 1, -0.3), 0.25); } if (son.c) son.tapis('treuil', T - (this.tT || -9) < 0.12 ? 0.7 : 0, 0.05); },
  /* ---------- à l'écran ---------- */
  ecran(dt, jeu) {
    const m = this.mac[0], T2 = tch, B1 = T2.a && jeu; this.abri = vers(this.abri, B1 ? 1 : 0, 12, dt); if (jeu && T2.gx) m.th = clamp(m.th + T2.gx * dt * 0.35, -VMAX, VMAX); if (jeu && T2.t && m.pret && !(this.bloque > 0) && !B1) { m.c += this.sens * dt * (m.c < 0 ? 0.42 : 0.24); if (m.c >= 1) { m.c = 1; this.sens = -1; } if (m.c <= 0.0 && this.sens < 0) this.sens = 1; this.cran(dt * 5); } else { if (!T2.t) this.sens = 1; this.cran(0); } if (T2.f) { T2.f = 0; if (jeu && !B1) this.feu(); }
  },
  boutons() { if ($('cmdt').hidden) return; const m = this.mac[0], K = [['t-abri', (tch.a ? 'on ' : '') + (this.danger && !tch.a ? 'alerte' : '')], ['t-treuil', (tch.t ? 'on ' : '') + (this.consigne === 0 && !tch.t ? 'top' : '')], ['t-feu', this.consigne === 2 ? 'top' : '']]; for (const [id, c] of K) if ($(id).className !== c) $(id).className = c; },
  tourner(dx) { if (phase === 'epreuve') this.mac[0].th = clamp(this.mac[0].th + dx, -VMAX, VMAX); },
  fov: p => p ? 0.62 : 0.62,
  camera(dt) { const port = innerHeight > innerWidth, b = this.abri, f = this.tirs.find(o => !o.camp && o.t > 0.1); camP.set(mix(port ? -0.5 : -1.3, -1.0, b), mix(port ? 4.7 : 3.9, 1.35, b), mix(port ? 11.5 : 8.0, 2.4, b)); camC.set(port ? 0.9 : 0.6, mix(port ? 2.6 : 3.4, 1.3, b), -32); if (f && !b) { camC.x += clamp(this.pierres[f.i].position.x * 0.12, -2, 2); camC.y += clamp(this.pierres[f.i].position.y * 0.10, 0, 2.5); } if (phase === 'arme') { camP.set(-3.6, 2.6, 8.5); camC.set(1.4, 3.2, -10); } },
  /* ---------- la fin ---------- */
  juger(d) {
    if (phase !== 'epreuve') return; const g = !this.vies[1].some(x => x), p = !this.vies[0].some(x => x); if (!this.fini && !this.ligne && (g || p || this.t > 240)) { const a = q => this.vies[q].reduce((x, y) => x + y, 0), ga = g || (!p && a(0) >= a(1)); this.fin(ga); } else if (this.ligne && !this.fini && g) { this.tf = this.t; ligne.tell({ k: 'fin', t: this.t }); this.fin(true); } if (this.fini) { this.fini.d -= d; if (this.fini.d <= 0 && !this.fini.dit) { this.fini.dit = 1; this.conclure(); } }
  },
  fin(g) { const der = this.vies[0].filter(x => x).length; this.fini = { g, d: 2.6, p: g && !this.touche && der === 3 }; memo.treb = (memo.treb | 0) + 1; garder(); foule.but = 1; g ? setTimeout(() => son.victoire(), 500) : son.defaite(); dire(g ? 'Ses tours sont à terre' : 'Tes tours sont à terre', '', 2.4); drawRang(); },
  conclure() { this.hud(false); this.mots.dire(-1); const { g, p } = this.fini, d2 = this.vies[0].filter(x => x).length; tri.fini(g, p, g ? p ? 'Tes trois tours sont debout, et aucun boulet ne t’a touché.' : d2 === 1 ? 'Il ne te restait qu’une tour.' : `Il te reste ${d2} tours.` : `${this.A.nom} a tiré plus vite. Commence à charger pendant que ta pierre vole.`); },
  /* ---------- en ligne ---------- */
  reprise() { ligne.tell({ k: 'tours', v: this.vies[1] }); if (this.fini && this.fini.g) ligne.tell({ k: 'fin', t: this.tf }); }, // après une coupure : l'état de ses tours tel que je l'ai laissé
  recevoir(m) { if (m.k === 'tours' && Array.isArray(m.v)) { this.vies[0].forEach((v, i) => { const w = clamp(m.v[i] | 0, 0, 2); if (w < v) { this.vies[0][i] = w; bois.casser(0, i, w ? 1 : 0, V(0, 0, 1)); } }); this.dessiner(); return true; } if (m.k === 'tir') { this.lancer(1, clamp(+m.th || 0, -VMAX, VMAX), clamp(+m.R || 50, PMIN, PMAX), Math.min(0.3, ligne.lat)); return true; } if (m.k === 'baisse') { dire(m.ok ? 'Il s’est baissé' : 'Il est touché !', m.ok ? '' : 'son treuil est à refaire', 1.4); return true; } if (m.k === 'fin') { const t = +m.t || 0; if (!this.fini) this.fin(false); else if (this.fini.g && !this.fini.dit && (t < this.tf || (t === this.tf && !ligne.host))) { this.fini.g = false; this.fini.p = false; } return true; } return false; },
  dire() { const n = performance.now(); if (n - (this.te || 0) < 90) return; this.te = n; ligne.montrer([0, this.mac[0].c, this.mac[0].th, this.abri]); },
};
/* les commandes à l'écran, communes aux épreuves à pied */
const tch = { a: 0, t: 0, f: 0, gx: 0 };
