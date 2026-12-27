/* ============================================================
   LE CHEVALIER : 15 articulations. En selle elles sont posées,
   désarçonné elles tombent (Verlet).
   ============================================================ */
const ART = ['P', 'C', 'H', 'SL', 'SR', 'EL', 'ER', 'WL', 'WR', 'HL', 'HR', 'KL', 'KR', 'FL', 'FR'];
const REPOS = { P: [0, 1.72, 0], C: [0, 2.24, -0.02], H: [0, 2.45, -0.04], SL: [-0.215, 2.15, -0.01], SR: [0.215, 2.15, -0.01], HL: [-0.11, 1.68, 0], HR: [0.11, 1.68, 0], KL: [-0.35, 1.46, -0.36], KR: [0.35, 1.46, -0.36], FL: [-0.37, 1.02, -0.30], FR: [0.37, 1.02, -0.30], EL: [-0.36, 1.92, -0.08], ER: [0.38, 1.9, 0.02], WL: [-0.20, 1.92, -0.32], WR: [0.33, 1.94, -0.22] };
const LIENS = [['P', 'C'], ['C', 'H'], ['C', 'SL'], ['C', 'SR'], ['SL', 'SR'], ['P', 'SL'], ['P', 'SR'], ['P', 'HL'], ['P', 'HR'], ['HL', 'HR'], ['C', 'HL'], ['C', 'HR'], ['SL', 'EL'], ['EL', 'WL'], ['SR', 'ER'], ['ER', 'WR'], ['HL', 'KL'], ['KL', 'FL'], ['HR', 'KR'], ['KR', 'FR'], ['P', 'H', 0.68], ['SL', 'H', 0.2], ['SR', 'H', 0.2], ['P', 'KL', 0.3], ['P', 'KR', 0.3], ['HL', 'FL', 0.45], ['HR', 'FR', 0.45], ['SL', 'WL', 0.2], ['SR', 'WR', 0.2], ['KL', 'KR', 0.18], ['FL', 'FR', 0.16]];
class Chevalier {
  constructor(A, parent, o = {}) {
    this.A = A; this.selle = parent; this.racine = noeud('chevalier', parent); this.q = {}; this.libre = false; for (const k of ART) this.q[k] = V(...REPOS[k]);
    const R = this.racine, d = avecRelief(mat('surcot', { t: drap(A), r: 0.9, deux: true }), TISSU_R, 0.55), ac = M.acier; this.m = {}; const G = A.gros || 1, m = this.m, P = x => porte(x);
    if (!o.jambes) {
      m.torse = P(membre('torse', [[-0.13, 0.10, 0.08], [-0.09, 0.175, 0.13], [0, 0.178, 0.135], [0.12, 0.165, 0.125], [0.26, 0.195, 0.155], [0.38, 0.205, 0.155], [0.47, 0.165, 0.12], [0.52, 0.10, 0.09], [0.56, 0.075, 0.075]].map(r => [r[0], r[1] * G, r[2] * G]), d, 22, { p: R, ru: 2, rv: 1.6 }));
      { const c = boite('ceinture', 0, 0, 0, 0, 0, 0); c.dispose(); const b = membre('ceinture', [[0.085, 0.17, 0.13], [0.09, 0.178, 0.138], [0.125, 0.176, 0.136], [0.13, 0.168, 0.128]].map(r => [r[0], r[1] * G, r[2] * G]), M.cuir, 22, { p: m.torse }); }
      m.jupon = P(peau('jupon', [[0.08, 0.17, 0.13], [-0.04, 0.21, 0.17], [-0.16, 0.27, 0.23], [-0.27, 0.32, 0.27]].map(r => ({ c: [0, r[0], 0], a: r[1] * G, b: r[2] * G })), 26, { mat: d, p: m.torse, ru: 3, rv: 1.6 }));
      { const g = membre('gorgerin', [[0.44, 0.12, 0.11], [0.50, 0.125, 0.115], [0.56, 0.095, 0.10], [0.62, 0.088, 0.095]], MAILLES, 18, { p: m.torse, ru: 9, rv: 26 }); P(g); }
      // heaume : tonneau à arête, vue noire, croix de laiton
      const h = m.heaume = noeud('heaume', R); const hp = lisse([[-0.175, 0.125, 0.135], [-0.12, 0.128, 0.142], [-0.02, 0.127, 0.145], [0.06, 0.122, 0.138], [0.12, 0.102, 0.114], [0.158, 0.062, 0.068], [0.172, 0.004, 0.004]], 3);
      const hm = this.hm = P(peau('heaume', hp.map(r => ({ c: [0, r[0], 0], a: r[1], b: r[2] })), 26, { mat: ac, p: h })); { const p = hm.getVerticesData('position'); for (let i = 0; i < p.length; i += 3) if (p[i + 2] < 0) p[i + 2] -= 0.045 * Math.pow(Math.max(0, 1 - Math.abs(p[i]) / 0.11), 1.2) * doux((0.16 - p[i + 1]) / 0.12); const n = []; B.VertexData.ComputeNormals(p, hm.getIndices(), n); hm.setVerticesData('position', p); hm.setVerticesData('normal', n); }
      const L = []; for (const s of [-1, 1]) { const f = boite('vue', 0.105, 0.016, 0.03, s * 0.062, 0.028, -0.150); f.rotation.y = -s * 0.55; L.push(f); for (let i = 0; i < 9; i++) { const t = boite('trou', 0.010, 0.010, 0.02, s * (0.045 + (i % 3) * 0.022), -0.055 - Math.floor(i / 3) * 0.026, -0.160 + (i % 3) * 0.013); t.rotation.y = -s * 0.55; L.push(t); } } this.vue = fondre(L, M.noir, h);
      const X = [boite('x', 0.014, 0.25, 0.012, 0, -0.045, -0.192)]; for (const s of [-1, 1]) for (const y of [0.046, 0.010]) { const f = boite('x', 0.125, 0.012, 0.012, s * 0.062, y, -0.158); f.rotation.y = -s * 0.55; X.push(f); } fondre(X, M.laiton, h);
      this.cimier(A, h, d);
      for (const s of ['L', 'R']) {
        const e = m['ep' + s] = P(boule('spallière', 0.19 * G, 0.17, 0.20, ac, R, 14)); m['br' + s] = P(membre('bras', [[-0.02, 0.05, 0.05], [0.04, 0.066, 0.066], [0.16, 0.060, 0.062], [0.29, 0.050, 0.052]], ac, 12, { p: R })); m['cd' + s] = P(boule('cubitière', 0.115, 0.115, 0.13, ac, R, 10)); m['av' + s] = P(membre('avant-bras', [[0, 0.050, 0.052], [0.08, 0.054, 0.056], [0.20, 0.042, 0.044], [0.27, 0.036, 0.036]], ac, 12, { p: R })); m['gt' + s] = P(gant(R, s === 'L' ? 1 : -1)); }
      // écu, porté à gauche
      this.pave = noeud('pave', R); this.pave.rotationQuaternion = new B.Quaternion(); this.ecus = [P(paveMesh(A, this.pave)), P(paveMesh(A, this.pave, 1, 1)), P(paveMesh(A, this.pave, 1, -1))];
      m.visage = noeud('visage', R); { const f = P(maille('visage', TETE.P, TETE.I, new Array(TETE.P.length / 3 * 2).fill(0), { mat: PEAUM, p: m.visage })); f.setVerticesData('normal', TETE.N); { const c = TETE.c.slice(), b = A.barbe ? lin(A.barbe) : null; for (let i = 0; i < c.length; i += 4) if (c[i] < 0) { c[i] = b ? b.r : 0.62; c[i + 1] = b ? b.g : 0.36; c[i + 2] = b ? b.b : 0.24; } f.setVerticesData('color', c); } const y = []; for (const s of [-1, 1]) { const o = boule('oeil', 0.015, 0.012, 0.012, null, null, 6); o.position.set(s * 0.030, 0.017, -0.083); y.push(o); } fondre(y, OEILM, m.visage); }
    }
    for (const s of ['L', 'R']) { m['cu' + s] = P(membre('cuissot', [[-0.04, 0.07, 0.07], [0.05, 0.095, 0.095], [0.25, 0.082, 0.085], [0.42, 0.066, 0.068]], ac, 12, { p: R })); m['ge' + s] = P(boule('genouillère', 0.155, 0.15, 0.16, ac, R, 12)); m['gr' + s] = P(membre('grève', [[0, 0.062, 0.064], [0.10, 0.066, 0.076], [0.26, 0.052, 0.056], [0.40, 0.046, 0.048]], ac, 12, { p: R })); m['so' + s] = P(membre('soleret', [[-0.07, 0.036, 0.04], [0, 0.050, 0.052], [0.10, 0.050, 0.040], [0.19, 0.034, 0.024], [0.26, 0.006, 0.008]], M.sombre, 10, { p: R })); }
    this.l = {}; for (const [a, b, k] of LIENS) this.l[a + b] = k || B.Vector3.Distance(this.q[a], this.q[b]); this.haut = V(); this.arr = V(0, 0, 1); this.recul = 0; this.vr = 0; this.pench = 0; this.eg = V(-0.27, 2.0, -0.30); this.en = V(-0.40, 0.06, -1).normalize(); this.perdu = { ecu: 0 }; this.ex = V(1, 0, 0); this.ey = V(0, 1, 0); this.reparer(); this.placer();
  }
  reparer() { this.perdu = { ecu: 0 }; if (this.ecus) { this.voirEcu(0); this.m.visage.setEnabled(false); this.m.epL.setEnabled(true); this.m.cimier && this.m.cimier.setEnabled(true); } }
  voirEcu(n) { this.perdu.ecu = n; this.ecus[0].setEnabled(n === 0); this.ecus[1].setEnabled(n === 1); this.ecus[2].setEnabled(false); }
  cimier(A, h, d) {
    const k = A.cimier, L = []; let m = M.laiton;
    if (A.chef) { const c = this.m.cimier = noeud('cimier', h), g = Id.chapeaux(scene, c, (n, x, r) => mat(n, { c: x, r })); g.n.scaling.setAll(1.52); g.n.position.set(0, 0.004, -0.108); g.mettre(A.chef); for (const x of c.getChildMeshes()) porte(x); return; }
    if (k === 'cornes') { m = mat('corne', { c: '#e6d8b8', r: 0.45 }); for (const s of [-1, 1]) { const p = []; for (let i = 0; i <= 10; i++) { const t = i / 10; p.push(V(s * (0.08 + Math.sin(t * 2.3) * 0.19), 0.10 + t * t * 0.32, -t * 0.05)); } L.push(B.MeshBuilder.CreateTube('c', { path: p, radiusFunction: i => 0.030 * (1 - i / 10.6), tessellation: 10 }, scene)); } }
    if (k === 'plume' || k === 'aigrette') { m = mat('plumes', { c: k === 'plume' ? A.c[1] : A.c[0], r: 1, deux: true }); const n = k === 'plume' ? 3 : 7; for (let i = 0; i < n; i++) { const t = n === 3 ? (i - 1) : (i - 3) / 3, q = peau('p', lisse([[0, 0.006, 0], [0.12, 0.035, 0.01], [0.26, 0.05, 0.06], [0.36, 0.035, 0.17], [0.38, 0.004, 0.27]], 3).map(r => ({ c: [0, r[0], r[2]], u: [1, 0, 0], v: [0, 0.5, 0.8], a: r[1], b: r[1] * 0.35 })), 8); q.position.set(t * 0.02, 0.15, 0.03); q.rotation.set(n === 3 ? 0 : -0.15 + Math.abs(t) * 0.2, 0, -t * (n === 3 ? 0.30 : 0.75)); L.push(q); } }
    if (k === 'aile') { m = mat('aile', { c: A.c[1], r: 0.9, deux: true }); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const q = boule('a', 0.02, 0.30 - i * 0.03, 0.065); q.position.set(s * (0.07 + i * 0.010), 0.27 - i * 0.012, -0.03 + i * 0.045); q.rotation.set(0.25 + i * 0.16, 0, -s * 0.25); L.push(q); } }
    if (k === 'tour') { const t = cyl('t', 0.16, 0.13, 0.12); t.position.y = 0.24; L.push(t); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, b = boite('b', 0.035, 0.045, 0.03, Math.cos(a) * 0.055, 0.34, Math.sin(a) * 0.055); b.rotation.y = -a; L.push(b); } }
    const b = B.MeshBuilder.CreateTorus('bourrelet', { diameter: 0.20, thickness: 0.045, tessellation: 20 }, scene); b.position.y = 0.128; b.material = d; const c = this.m.cimier = noeud('cimier', h); b.parent = c; porte(b); porte(fondre(L, m, c));
  }
  /* pose les pièces d'armure sur les articulations */
  placer() {
    const q = this.q, m = this.m; if (m.torse) {
      q.SR.subtractToRef(q.SL, _x); q.C.subtractToRef(q.P, this.haut); B.Vector3.CrossToRef(_x, this.haut, this.arr); this.arr.normalize(); tendre(m.torse, q.P, q.C, this.arr);
      q.H.subtractToRef(q.C, _y); _y.normalize(); const hd = this.regard || this.arr; B.Vector3.CrossToRef(_y, hd, _x); _x.normalize(); B.Vector3.CrossToRef(_x, _y, _z); { const h = this.perdu && this.perdu.heaume ? m.visage : m.heaume; h.rotationQuaternion = h.rotationQuaternion || new B.Quaternion(); axes(_x, _y, _z, h.rotationQuaternion); h.position.copyFrom(q.H); }
      for (const s of ['L', 'R']) { const S = q['S' + s], E = q['E' + s], W = q['W' + s]; if (!(this.perdu && this.perdu['ep' + s])) m['ep' + s].position.copyFrom(S); tendre(m['br' + s], S, E, this.arr); m['cd' + s].position.copyFrom(E); tendre(m['av' + s], E, W, this.arr); if (this.libre || s === 'L') { _d1.copyFrom(W).scaleInPlace(2).subtractInPlace(E); const g = m['gt' + s]; tendre(g, W, _d1, this.arr); } }
    }
    for (const s of ['L', 'R']) { const h = q['H' + s], k = q['K' + s], f = q['F' + s]; tendre(m['cu' + s], h, k, ARRIERE); m['ge' + s].position.copyFrom(k); tendre(m['gr' + s], k, f, ARRIERE); if (this.libre) { k.subtractToRef(h, _d1); _d1.normalize(); } else _d1.set(s === 'L' ? -0.25 : 0.25, -0.12, -1).normalize(); _d1.addInPlace(f); tendre(m['so' + s], f, _d1, ARRIERE); }
  }
  /* en selle. o : { t, g, poing, dir } */
  asseoir(dt, o) {
    this.vr += (-this.recul * 55 - this.vr * 7) * dt; this.recul += this.vr * dt; const r = this.recul, p = this.pench, b = Math.sin(o.w + 0.9) * 0.03 * o.g, av = -0.10 * o.g, q = this.q, set = (k, dx = 0, dy = 0) => { // le buste pivote sur le bassin : recul, puis bascule
      const c = REPOS[k], x = c[0] + dx, y = c[1] - 1.72 + dy, z = c[2], A = r + av, cy = Math.cos(A), sy = Math.sin(A), Y = y * cy - z * sy, Z = y * sy + z * cy, cp = Math.cos(p), sp = Math.sin(p); return q[k].set(x * cp + Y * sp, 1.72 + b - x * sp + Y * cp, Z); };
    for (const k of ['P', 'C', 'H', 'SL', 'SR', 'HL', 'HR']) set(k); q.P.y = 1.72 + b; for (const k of ['KL', 'KR', 'FL', 'FR']) { q[k].set(...REPOS[k]); q[k].y += b * 0.4; }
    if (this.pave) { // l'écu suit le buste
      const gd = o.garde || ZERO; _d1.set(-0.25 + gd.x, 0.30 + gd.y, -0.31 + gd.z); const cp = Math.cos(p), sp = Math.sin(p); this.eg.set(_d1.x * cp + _d1.y * sp, 1.72 + b - _d1.x * sp + _d1.y * cp, _d1.z + r * 0.35); this.en.set(-0.40, 0.06 + r * 0.4, -1).normalize();
      _z.copyFrom(this.en).scaleInPlace(-1); _y.set(sp, cp, 0); B.Vector3.CrossToRef(_y, _z, _x); _x.normalize(); B.Vector3.CrossToRef(_z, _x, _y); this.ex.copyFrom(_x); this.ey.copyFrom(_y); axes(_x, _y, _z, this.pave.rotationQuaternion); this.pave.position.copyFrom(this.eg);
      if (this.perdu.ecu === 2) q.WL.set(-0.10, 1.90 + b, -0.36); else q.WL.copyFrom(this.eg).addInPlaceFromFloats(0.05, -0.02, 0.09); plier(q.SL, q.WL, 0.29, 0.27, COUDE_G, q.EL);
      q.WR.copyFrom(o.poing); plier(q.SR, q.WR, 0.29, 0.27, COUDE_D, q.ER);
    }
    this.placer();
    if (this.pave && o.dir) { const g = this.m.gtR; tendre(g, q.WR, _d1.copyFrom(q.WR).addInPlace(o.dir), ARRIERE); }
  }
  /* désarçonné : v = vitesse, w = poussée sur le buste */
  tomber(vit, pousse) {
    this.racine.computeWorldMatrix(true); const inv = B.Matrix.Invert(monde.computeWorldMatrix(true)), W = this.racine.getWorldMatrix(), T = W.multiply(inv); this.libre = true; this.o = {}; this.racine.parent = monde; this.racine.position.setAll(0); this.racine.rotation.setAll(0); this.regard = null;
    for (const k of ART) { const p = this.q[k]; B.Vector3.TransformCoordinatesToRef(p, T, p); const f = k === 'H' ? 1.5 : k === 'C' || k[0] === 'S' ? 1.2 : k[0] === 'F' ? 0.15 : k[0] === 'K' ? 0.45 : 0.85, u = V(vit.x + pousse.x * f + hasard(-0.4, 0.4), vit.y + pousse.y * (k[0] === 'F' ? 1.5 : 1) + hasard(-0.3, 0.3), vit.z + pousse.z * f + hasard(-0.4, 0.4)); this.o[k] = p.subtract(u.scale(1 / 120)); } this.ac = 0; this.choc = 0;
    if (this.pave) { this.pv = V(vit.x + pousse.x * 0.8 - 0.6, 3.2, vit.z * 0.7 + pousse.z * 0.8); this.pr = V(4, 6, 3); B.Vector3.TransformCoordinatesToRef(this.pave.position, T, this.pave.position); }
  }
  choir(dt, bruit) {
    this.ac = Math.min(this.ac + dt, 0.1); const h = 1 / 120, q = this.q, o = this.o, SOL = { P: 0.13, C: 0.13, H: 0.13, SL: 0.09, SR: 0.09, KL: 0.075, KR: 0.075 };
    while (this.ac >= h) { this.ac -= h;
      for (const k of ART) { const p = q[k], a = o[k], vx = p.x - a.x, vy = p.y - a.y, vz = p.z - a.z; a.copyFrom(p); p.x += vx * 0.9985; p.y += vy * 0.9985 - 9.81 * h * h; p.z += vz * 0.9985; }
      for (let n = 0; n < 7; n++) { for (const [a, b, mn] of LIENS) { const A = q[a], D = q[b], L = this.l[a + b], dx = D.x - A.x, dy = D.y - A.y, dz = D.z - A.z, d = Math.hypot(dx, dy, dz) || 1e-4; if (mn && d > L) continue; const f = (d - L) / d * 0.5; A.x += dx * f; A.y += dy * f; A.z += dz * f; D.x -= dx * f; D.y -= dy * f; D.z -= dz * f; }
        for (const k of ART) { const p = q[k], a = o[k], y = SOL[k] || 0.055; if (p.y < y) { const v = (p.y - a.y) / h; if (v < -1.8 && bruit && this.choc < 5 && (k === 'P' || k === 'C' || k === 'H')) { this.choc++; bruit(p, -v); } p.y = y; a.y = y + (v < 0 ? v * h * 0.18 : 0); a.x += (p.x - a.x) * 0.30; a.z += (p.z - a.z) * 0.30; } if (lices.barriere.isEnabled(false) && p.x > -0.96 && p.x < -0.6 && p.y < 1.32) { p.x = -0.96; } } }
    }
    this.placer(); if (this.pave && this.pv) { const p = this.pave.position; if (p.y > 0.06 || this.pv.y > 0) { this.pv.y -= 9.81 * dt; p.addInPlace(this.pv.scale(dt)); this.pave.rotationQuaternion.multiplyInPlace(B.Quaternion.RotationYawPitchRoll(this.pr.y * dt, this.pr.x * dt, this.pr.z * dt)); if (p.y < 0.06) { p.y = 0.06; if (this.pv.y < -1.5) { this.pv.scaleInPlace(0.4); this.pv.y = -this.pv.y * 0.8; this.pr.scaleInPlace(0.5); } else { this.pv.setAll(0); const e = this.pave.rotationQuaternion.toEulerAngles(); this.pave.rotationQuaternion = B.Quaternion.FromEulerAngles(PI / 2, e.y, 0); } } } }
  }
  remettre() { if (this.libre) { this.libre = false; this.racine.parent = this.selle; this.racine.position.setAll(0); this.pv = null; } this.recul = this.vr = this.pench = 0; }
}
const MAILLES = mat('mailles', { t: MAILLE_T, m: 1, r: 0.42, env: 1.2 }), ZERO = V(), PEAUM = mat('visage', { c: '#ffffff', r: 0.7 }), COUDE_G = V(-1, -0.7, 0.5), COUDE_D = V(0.9, -0.8, 0.9);
function gant(p, d = 1) { /* d = 1 : main gauche, -1 : main droite */ const L = [membre('manchette', [[-0.075, 0.052, 0.054], [-0.03, 0.040, 0.042], [0.0, 0.036, 0.034]], null, 12), boite('dos', 0.082, 0.085, 0.042, 0, 0.045, 0.012)]; for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) { const f = boite('d', 0.019, 0.042, 0.024, -0.031 + i * 0.0205, 0.098 - k * 0.004, k ? -0.030 : -0.004); f.rotation.x = k ? 2.0 : 0.9; L.push(f); } const t = boite('pouce', 0.02, 0.06, 0.022, d * 0.045, 0.045, -0.018); t.rotation.set(0.5, 0, -0.3 * d); L.push(t); return fondre(L, M.sombre, p); }
const fissure = (x, y) => y * 0.85 + x * 0.75 + 0.035 + 0.030 * Math.sin(x * 52) + 0.018 * Math.sin(x * 131 + 1); // ligne de brisure de l'écu : ce qui reste est au-dessus
function paveMesh(A, p, k = 1, part = 0) { // part : 0 entier, 1 ce qui reste une fois fendu, -1 l'éclat qui part
  const n = 18, r = 22, P = [], U = [], I = []; for (let j = 0; j <= r; j++) { const v = j / r, w = Math.max(0.004, LARGE(v)) * 0.255 * k; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, x = t * w; P.push(x, (0.31 - v * 0.62) * k, 0.62 * x * x / k + 0.05 * k * (v - 0.4) * (v - 0.4)); U.push(1 - (x / (0.255 * k) * 0.5 + 0.5), 1 - v); } }
  const garde = (a, b, c) => { if (!part) return true; const x = (P[a * 3] + P[b * 3] + P[c * 3]) / 3 / k, y = (P[a * 3 + 1] + P[b * 3 + 1] + P[c * 3 + 1]) / 3 / k; return fissure(x, y) * part > 0; }; for (let j = 0; j < r; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; if (garde(a, a + 1, b)) I.push(a, a + 1, b); if (garde(a + 1, b + 1, b)) I.push(a + 1, b + 1, b); }
  A.ecuM = A.ecuM || mat('écu', { t: tex('ecu', 256, 312, (g, w, h) => { armes(g, w, h, A); ecuPath(g, 0, 0, w, h); g.lineWidth = 17; g.strokeStyle = '#d9b25a'; g.stroke(); g.globalAlpha = 0.25; g.strokeStyle = '#2a1a10'; g.lineWidth = 2; for (let i = 0; i < 16; i++) { const x = alea(w), y = alea(h); g.beginPath(); g.moveTo(x, y); g.lineTo(x + alea(-40, 40), y + alea(-30, 30)); g.stroke(); } g.globalAlpha = 1; }), r: 0.5, deux: true });
  return maille('écu', P, I, U, { mat: A.ecuM, p });
}
/* le visage sous le heaume, avec sa cale de lin */
const TETE_V = [], TETE = (() => { const e = (c, r, k, m = 0) => ({ c, r, k, m }), L = [e([0, 0.035, 0.012], [0.080, 0.094, 0.098], 0.04), e([0, -0.050, -0.016], [0.057, 0.066, 0.070], 0.05), e([0.036, -0.008, -0.052], [0.026, 0.024, 0.026], 0.03, 1), e([0, 0.012, -0.090], [0.011, 0.028, 0.014], 0.018), e([0, -0.016, -0.100], [0.017, 0.012, 0.015], 0.014), e([0.028, 0.040, -0.074], [0.028, 0.010, 0.016], 0.02, 1), e([0, -0.052, -0.080], [0.025, 0.011, 0.012], 0.015), e([0, -0.094, -0.058], [0.026, 0.020, 0.022], 0.03), e([0, -0.13, 0.015], [0.052, 0.07, 0.055], 0.04)];
  TETE_V.push(...L);
  const f = (x, y, z) => { let d = 9; for (const p of L) d = fondu3(d, volume(p, x, y, z), p.k); return -fondu3(-d, Math.hypot(Math.abs(x) - 0.031, (y - 0.018) * 1.4, z + 0.098) - 0.017, 0.012); }, t = tanner(f, [-0.10, -0.17, -0.13], [0.10, 0.14, 0.13], 0.0085); const c = []; for (let i = 0; i < t.P.length; i += 3) { const x = t.P[i], y = t.P[i + 1], z = t.P[i + 2], v = Math.hypot(x / 0.060, (y + 0.028) / 0.082), peau = z < -0.02 && v < 1; let q = peau ? [0.62, 0.36, 0.24] : [0.72, 0.66, 0.54]; if (peau && Math.hypot(x / 0.026, (y + 0.052) / 0.008) < 1) q = [0.42, 0.16, 0.12]; if (peau && y < -0.03 && Math.hypot(x / 0.05, (y + 0.072) / 0.045) > 0.62 && y < -0.045) q = null; if (peau && Math.abs(y - 0.040) < 0.007 && Math.abs(Math.abs(x) - 0.030) < 0.020) q = [0.10, 0.06, 0.04]; c.push(...(q || [-1, 0, 0]), 1); } return { ...t, c }; })(); // -1 : là où pousse la barbe
/* ============================================================
   LA LANCE : 3,55 m, garde d'acier, elle se brise
   Axe y : 0 = la poignée, pointe à LP
   ============================================================ */
const LP = 2.95, CASSE = 1.35;
class Lance {
  constructor(A, parent) {
    this.racine = noeud('lance', parent); this.racine.rotationQuaternion = new B.Quaternion();
    const t = tex('ruban', 128, 512, (g, w, h) => { g.fillStyle = A.c[0]; g.fillRect(0, 0, w, h); g.fillStyle = A.c[1]; for (let i = -1; i < 5; i++) { g.beginPath(); g.moveTo(0, h * i / 4); g.lineTo(w, h * (i + 1) / 4); g.lineTo(w, h * (i + 1.5) / 4); g.lineTo(0, h * (i + 0.5) / 4); g.fill(); } g.globalAlpha = 0.10; for (let i = 0; i < 60; i++) { g.fillStyle = i % 2 ? '#000' : '#fff'; g.fillRect(alea(w), 0, 1, h); } g.globalAlpha = 1; });
    const m = mat('hampe', { t, r: 0.45 }), clair = mat('bois frais', { c: '#dcb57e', r: 0.9 });
    const L = [membre('talon', [[-0.62, 0.004, 0.004], [-0.60, 0.034, 0.034], [-0.30, 0.036, 0.036], [-0.12, 0.030, 0.030], [-0.09, 0.019, 0.019], [0.07, 0.019, 0.019], [0.10, 0.034, 0.034], [0.5, 0.0325, 0.0325], [CASSE, 0.028, 0.028]], m, 12, { p: this.racine, n: 1 })];
    this.bout = membre('bout', [[CASSE, 0.028, 0.028], [LP - 0.10, 0.019, 0.019]], m, 12, { p: this.racine, n: 1 });
    { const c = [cyl('douille', 0.10, 0.044, 0.040)]; c[0].position.y = LP - 0.06; for (let i = 0; i < 3; i++) { const q = cyl('d', 0.055, 0.020, 0.008), a = i / 3 * TAU; q.position.set(Math.cos(a) * 0.024, LP - 0.005, Math.sin(a) * 0.024); q.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); c.push(q); } this.rochet = fondre(c, M.sombre, this.bout); }
    this.garde = peau('garde', [[0.075, 0.045], [0.085, 0.135], [0.115, 0.125], [0.19, 0.070], [0.27, 0.038]].map(r => ({ c: [0, r[0], 0], a: r[1], b: r[1] })), 22, { mat: M.acier, p: this.racine });
    { const c = []; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, h = alea(0.05, 0.20), q = cyl('é', h, 0.018, 0.001, null, null, 4); q.position.set(Math.cos(a) * 0.014, CASSE + h / 2 - 0.01, Math.sin(a) * 0.014); q.rotation.set(alea(-0.12, 0.12), a, alea(-0.12, 0.12)); c.push(q); } this.eclat = fondre(c, clair, this.racine); }
    for (const x of [L[0], this.bout, this.garde]) porte(x); this.dir = V(0, 1, 0); this.reparer();
  }
  reparer() { this.brisee = false; this.bout.setEnabled(true); this.eclat.setEnabled(false); }
  briser() { this.brisee = true; this.bout.setEnabled(false); this.eclat.setEnabled(true); }
  poser(p, d) { this.dir.copyFrom(d); this.racine.position.copyFrom(p); _d1.copyFrom(p).addInPlace(d); const r = this.racine; _pl.set(0, 0.2, 1); tendre(r, p, _d1, _pl); r.position.copyFrom(p); }
  pointe(o) { const l = this.brisee ? CASSE : LP, p = this.racine.position, d = this.dir; return o.set(p.x + d.x * l, p.y + d.y * l, p.z + d.z * l); }
}
