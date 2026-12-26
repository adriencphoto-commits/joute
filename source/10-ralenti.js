/* ============================================================
   LE RALENTI EN MINIATURE. Les deux dernières secondes sont
   notées image par image, puis rejouées sur un socle que l'on
   prend en main, que l'on tourne et que l'on rembobine.
   ============================================================ */
const maq = noeud('maquette', rig), plateau = noeud('plateau', maq); maq.rotationQuaternion = new B.Quaternion(); maq.setEnabled(false);
const ECH = 0.092, BORD = 4.7; // échelle de la scène, demi-longueur visible
{
  const L = [boite('s', 11.4, 0.55, 6.2, 0, -0.32, 0)]; const m = fondre(L, M.bois, plateau); m.rotation.y = PI / 2; const b = []; for (const x of [-1, 1]) { b.push(boite('b', 0.12, 0.16, 11.5, x * 3.06, -0.02, 0)); b.push(boite('b', 6.2, 0.16, 0.12, 0, -0.02, x * 5.7)); } fondre(b, M.laiton, plateau);
  const g = B.MeshBuilder.CreateGround('sable', { width: 6, height: 11.2 }, scene); g.material = scene.getMaterialByName('piste'); { const u = g.getVerticesData('uv'); for (let i = 0; i < u.length; i += 2) { u[i] = 0.21 + u[i] * 0.58; u[i + 1] *= 0.092; } g.setVerticesData('uv', u); } g.parent = plateau; g.position.y = -0.03;
  const t = B.MeshBuilder.CreateBox('t', { width: 0.07, height: 1.18, depth: 10.8 }, scene); { const u = t.getVerticesData('uv'), n = t.getVerticesData('normal'), p = t.getVerticesData('position'); for (let i = 0; i < u.length / 2; i++) { u[i * 2] = p[i * 3 + 2] / 9.6 * (n[i * 3] < 0 ? -1 : 1); u[i * 2 + 1] = p[i * 3 + 1] > 0 ? 1 : 0; } t.setVerticesData('uv', u); } t.material = scene.getMaterialByName('barrière'); t.parent = plateau; t.position.set(0, 0.59, 0); const r = boite('r', 0.13, 0.07, 10.9, 0, 1.21, 0, M.bois, plateau);
}
/* ma garde vue de l'extérieur : l'écu ramené devant le buste du double */
const _ec = V(), ecuCorps = () => { if (xrOn) _ec.set(targe.position.x, targe.position.y, targe.position.z - 0.02); else _ec.set((bouc.sx || 0) * 1.1 + tete.p.x, tete.p.y - 0.08 + (bouc.sy || 0) * 1.35, -0.42); _ec.x = clamp(_ec.x + 0.25, -0.25, 0.42); _ec.y = clamp(_ec.y - 2.02, -0.30, 0.42); _ec.z = clamp(_ec.z + 0.31, -0.28, 0.10); return _ec; };
const film = {
  F: [], n: 0, dt: 0, choc: 0, choc2: 0, t: 0, i: 0, tenu: null, lieu: V(0, 2.02, -0.98), arret: 0, monte: false, dbl: null, tmp: null, ech: 1,
  vider() { this.n = 0; this.choc = this.choc2 = 0; },
  noter() {
    if (mode !== 'tournoi' || !riv || this.n >= 420 || L.D > 11 || (this.n && Tj - this.F[this.n - 1][0] < 1 / 130)) return; const a = this.F[this.n] || (this.F[this.n] = new Float32Array(400)); let i = 0; const w = x => { a[i++] = x; }, w3 = p => { a[i++] = p.x; a[i++] = p.y; a[i++] = p.z; }, w4 = q => { w3(q); a[i++] = q.w; };
    w(Tj); w(s); w(face.position.z); w(mien.ph); w(mien.g); w(riv.c.ph); w(riv.c.g); w3(tete.p); w3(L.p); w3(L.dir); w3(riv.dir); for (const k of ART) w3(riv.ch.q[k]); w3(riv.ch.pave.position); w3(ecuCorps());
    for (const e of eclats) { w3(e.m.position); } w3(troncon.m.position); for (const p of pieces) w3(p.m.position); this.np = pieces.length; for (let k = pieces.length; k < 6; k++) w3(ZERO);
    this.LIN = i; w4(riv.ch.pave.rotationQuaternion); for (const e of eclats) w4(e.m.rotationQuaternion); w4(troncon.m.rotationQuaternion); for (let k = 0; k < 6; k++) w4(pieces[k] ? pieces[k].m.rotationQuaternion : UNIT); // au-delà de LIN, pas d'interpolation
    w(+lance.brisee); w(+riv.ch.libre); w(+riv.l.brisee); w(+riv.l.racine.isEnabled()); w(+(troncon.t > 0)); w(+(eclats[0].t > 0)); w(pieces.length); w(riv.ch.perdu.ecu); this.n++;
  },
  monter() {
    this.monte = true; if (!this.dbl) { const n = noeud('double'), c = new Cheval(MOI, n), k = new Chevalier(MOI, c.selle), l = new Lance(MOI, n); this.dbl = { n, c, k, l }; } const d = this.dbl; d.n.parent = plateau; d.n.setEnabled(true); d.k.reparer(); d.l.reparer();
    const h = this.choc || this.F[0][0]; let k = 0; while (k < this.n - 1 && this.F[k][0] < h) k++; const f = this.F[k]; this.zc = (-f[1] + f[2]) / 2; // le milieu entre les deux cavaliers, au moment du choc
    this.contenu = this.contenu || noeud('contenu', plateau); this.contenu.position.set(-TILT, 0, -this.zc); d.n.parent = this.contenu; face.parent = this.contenu; for (const e of eclats) e.m.parent = this.contenu; troncon.m.parent = this.contenu; for (const p of pieces) p.m.parent = this.contenu; if (riv.ch.libre) riv.ch.racine.parent = this.contenu; riv.face.setEnabled(true);
    for (const c of [mien, riv.c]) c.pasAvant = c.pas; riv.c.pas = null; maq.position.copyFrom(this.lieu); if (xrOn) maq.position.set(0, 2.06, -0.64); maq.rotationQuaternion.copyFrom(B.Quaternion.RotationAxis(AY, 0.95)); this.ech = xrOn ? 0.66 : 1; this.incl = 0; this.ang = 0.95; maq.setEnabled(true); this.t = this.F[0][0]; this.t0 = this.F[0][0]; this.t1 = Math.min(this.F[this.n - 1][0], h + 1.55); this.arret = 0; this.i = 0; this.son = false; pM.reset(); pR.reset(); pC.reset();
  },
  ranger() {
    if (!this.monte) return; this.monte = false; maq.setEnabled(false); this.dbl.n.setEnabled(false); face.parent = monde; face.scaling.setAll(1); for (const e of eclats) { e.m.parent = monde; e.t = 0; e.m.setEnabled(false); } troncon.m.parent = monde; troncon.m.setEnabled(false); troncon.t = 0; for (const p of pieces) p.m.setEnabled(true); if (riv) { riv.c.pas = riv.c.pasAvant; ramasser(); riv.ch.remettre(); } for (const h of mains) h.maq = null;
  },
  aller(k) { this.t = mix(this.t0, this.t1, clamp(k)); this.arret = 1.4; },
  tourner(x, y) { this.ang += x; this.incl = clamp(this.incl + y, -0.35, 1.1); this.arret = Math.max(this.arret, 0.01); },
  /* prise en main dans le casque */
  saisir(dt) {
    let jx = 0; for (const h of mains) { jx += h.jx || 0; if (h.ok && h.sqDown && B.Vector3.Distance(h.p, maq.position) < 0.75 * Math.max(0.7, this.ech)) { h.maq = { q: B.Quaternion.Inverse(h.q).multiply(maq.rotationQuaternion), d: maq.position.subtract(h.p).applyRotationQuaternion(B.Quaternion.Inverse(h.q)) }; vibrer(h, 0.4, 25); this.ecart = 0; } if (!h.sq || !h.ok) { if (h.maq) this.ecart = 0; h.maq = null; } }
    const P = mains.filter(h => h.maq); if (P.length === 2) { const d = B.Vector3.Distance(P[0].p, P[1].p); if (this.ecart) { this.ech = clamp(this.ech * d / this.ecart, 0.5, 3); maq.position.addInPlace(P[0].p.add(P[1].p).scale(0.5).subtract(this.mil)); } else for (const h of P) h.maq.pos = 1; this.ecart = d; this.mil = P[0].p.add(P[1].p).scale(0.5); }
    else if (P.length === 1) { const h = P[0]; if (h.maq.pos) { h.maq = { q: B.Quaternion.Inverse(h.q).multiply(maq.rotationQuaternion), d: maq.position.subtract(h.p).applyRotationQuaternion(B.Quaternion.Inverse(h.q)) }; } h.q.multiplyToRef(h.maq.q, maq.rotationQuaternion); maq.position.copyFrom(h.maq.d.applyRotationQuaternion(h.q)).addInPlace(h.p); }
    if (jx) { this.t = clamp(this.t + jx * dt * 0.9, this.t0, this.t1); this.arret = 0.9; }
  },
  jouer(dt) {
    if (!this.monte) return; const h = this.choc; if (xrOn) this.saisir(dt); else { if (this.tenu === null) this.ang += dt * 0.12; B.Quaternion.RotationYawPitchRollToRef(this.ang, 0, 0, maq.rotationQuaternion); B.Quaternion.RotationAxisToRef(AX0, this.incl, _q1); _q1.multiplyToRef(maq.rotationQuaternion, maq.rotationQuaternion); } plateau.scaling.setAll(ECH * this.ech * (xrOn ? 1 : Math.min(1, engine.getAspectRatio(cam) * 1.95)));
    if (this.arret > 0) this.arret -= dt; else { const avant = this.t; this.t += dt * (Math.abs(this.t - h) < 0.16 ? 0.13 : 0.5); if (avant < h && this.t >= h) son.choc(_c.copyFrom(maq.position), 0.30); if (this.t >= this.t1) { this.t = this.t0; this.arret = 0; } }
    const e = $('temps'); if (e && document.activeElement !== e || (e && this.arret <= 0)) e.value = (this.t - this.t0) / (this.t1 - this.t0) * 1000; this.poser();
  },
  poser() {
    const F = this.F; let k = 0, b = this.n - 1; while (k < b - 1) { const m = (k + b) >> 1; if (F[m][0] <= this.t) k = m; else b = m; } const A = F[k], Z = F[Math.min(k + 1, this.n - 1)], u = clamp((this.t - A[0]) / Math.max(1e-5, Z[0] - A[0])), a = this.tmp || (this.tmp = new Float32Array(400)), LI = this.LIN; a.set(A); for (let i = 0; i < LI; i++) a[i] = Math.abs(Z[i] - A[i]) > 0.5 ? (u < 0.5 ? A[i] : Z[i]) : mix(A[i], Z[i], u);
    let i = 1; const r = () => a[i++], r3 = p => { p.x = a[i++]; p.y = a[i++]; p.z = a[i++]; return p; }, r4 = q => { q.x = a[i++]; q.y = a[i++]; q.z = a[i++]; q.w = a[i++]; return q; }, d = this.dbl, R = riv, sM = r(), zR = r(), pM2 = r(), gM = r(), pR2 = r(), gR = r(), tp2 = r3(pa), Lp = r3(pb), Ld = r3(this.v1 || (this.v1 = V())), Rd = r3(this.v2 || (this.v2 = V())); for (const q of ART) r3(R.ch.q[q]); r3(R.ch.pave.position); const gd = r3(this.v3 || (this.v3 = V())); for (const e of eclats) r3(e.m.position); r3(troncon.m.position); for (let q = 0; q < 6; q++) { const o = pieces[q]; if (o) r3(o.m.position); else i += 3; }
    i = LI; r4(R.ch.pave.rotationQuaternion); for (const e of eclats) r4(e.m.rotationQuaternion); r4(troncon.m.rotationQuaternion); for (let q = 0; q < 6; q++) { const o = pieces[q]; if (o) r4(o.m.rotationQuaternion); else i += 4; } const maBris = r(), libre = r(), sBris = r(), sLance = r(), tr = r(), ec = r(), np = r(), nEcu = r();
    const bord = z => doux((BORD + 0.55 - Math.abs(z - this.zc)) / 0.7);
    // moi, en entier
    { const c = d.c, q = bord(-sM); d.n.position.set(0, 0, -sM); d.n.setEnabled(q > 0.02); d.n.scaling.setAll(Math.max(0.02, q)); c.ph = pM2; c.g = gM; c.t = this.t; c.vivre(0, 0); d.k.pench = Math.atan2(tp2.x, 0.72); d.k.recul = this.choc2 && this.t > this.choc2 ? 0.30 * Math.exp(-(this.t - this.choc2) * 2.2) : 0; d.k.vr = 0; Lp.y -= c.corps.position.y; d.k.asseoir(0, { w: pM2 * TAU, g: gM, poing: Lp, dir: Ld, garde: gd }); Lp.copyFrom(d.k.q.WR); Lp.y += c.corps.position.y; if (!!maBris !== d.l.brisee) maBris ? d.l.briser() : d.l.reparer(); d.l.poser(Lp, Ld); }
    // lui, avec ce que son armure a perdu à cet instant
    { const c = R.c, k2 = R.ch, q = bord(zR); face.position.set(COULOIR, 0, zR); face.scaling.setAll(Math.max(0.02, q)); R.face.setEnabled(q > 0.02); c.ph = pR2; c.g = gR; c.t = this.t; c.vivre(0, 0); if (!!libre !== (k2.racine.parent === this.contenu)) { k2.racine.parent = libre ? this.contenu : k2.selle; } k2.libre = !!libre; k2.regard = null;
      pieces.forEach((o, n) => { const parti = n < np; if (parti !== (o.m.parent === this.contenu)) { if (parti) o.m.parent = this.contenu; else { o.m.parent = o.pere; } } if (!parti) { o.m.position.copyFrom(o.p); if (o.q) o.m.rotationQuaternion.copyFrom(o.q); else B.Quaternion.FromEulerVectorToRef(o.r, o.m.rotationQuaternion); o.m.scaling.setAll(1); } }); const part = m => pieces.findIndex(o => o.m === m), la = m => { const n = part(m); return n < 0 || n >= np; };
      const P = k2.perdu; P.heaume = la(k2.m.heaume) ? 0 : 1; P.epL = la(k2.m.epL) ? 0 : 1; k2.m.visage.setEnabled(!!P.heaume); k2.ecus[0].setEnabled(nEcu === 0); k2.ecus[1].setEnabled(nEcu === 1 || (nEcu === 2 && !la(k2.ecus[1]))); k2.ecus[2].setEnabled(part(k2.ecus[2]) >= 0 && !la(k2.ecus[2])); k2.placer(); if (!libre) tendre(k2.m.gtR, k2.q.WR, _d1.copyFrom(k2.q.WR).addInPlace(Rd), ARRIERE);
      R.l.racine.setEnabled(!!sLance && q > 0.02); if (!!sBris !== R.l.brisee) sBris ? R.l.briser() : R.l.reparer(); if (sLance) R.l.poser(k2.q.WR, Rd); }
    troncon.m.setEnabled(!!tr && bord(troncon.m.position.z) > 0.5); for (const e of eclats) e.m.setEnabled(!!ec && bord(e.m.position.z) > 0.5); for (const o of pieces) if (o.m.parent === this.contenu) { const q = bord(o.m.position.z); o.m.scaling.setAll(Math.max(0.01, q)); }
  },
};
const UNIT = new B.Quaternion();
