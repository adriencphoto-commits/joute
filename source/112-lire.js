/* ============================================================
   LIRE LA CHARGE AU CASQUE. Une forme par geste, une seule
   consigne à la fois, toujours dans l'axe du regard :
   un écu rouge à couvrir, un anneau doré à viser.
   ============================================================ */
const lire = {
  mot: '', tm: 0, i: -1, x: 0, y: 0, r: 0.2, ok: false, dedans: false, px: 0, py: 0, te: 9, pret: false, n: 9, t: 0, fait: 0, dit: '',
  /* ---------- formes ---------- */
  faire() {
    const lum = (n, c, a) => { const m = lumi(n, c, a); m.imageProcessingConfiguration = new B.ImageProcessingConfiguration(); m.backFaceCulling = false; m.disableDepthWrite = true; m.depthFunction = B.Constants.ALWAYS; return m; }, G = m => { m.parent = rig; m.renderingGroupId = 1; m.isPickable = false; m.setEnabled(false); return m; };
    this.R = lum('écu à couvrir', '#ff3b22', 1); this.R2 = lum('écu à couvrir, fond', '#ff3b22', 0.26); this.B = lum('écu en place', '#9fd8ff', 0.34);
    this.O = lum('anneau', '#ffb400', 1); this.O2 = lum('anneau atteint', '#ffb400', 0.42); this.I = lum('point visé', '#fffaf0', 1);
    const bord = k => { const P = []; for (let i = 0; i <= 26; i++) { const v = i / 26; P.push(V(Math.max(0.004, LARGE(v)) * 0.255 * k, (0.31 - v * 0.62) * k, 0)); } for (let i = 26; i >= 0; i--) { const v = i / 26; P.push(V(-Math.max(0.004, LARGE(v)) * 0.255 * k, (0.31 - v * 0.62) * k, 0)); } P.push(P[0].clone()); return P; }, K = KE * 0.80;
    this.cadre = G(B.MeshBuilder.CreateRibbon('écu à couvrir', { pathArray: [bord(K), bord(K * 0.90)], sideOrientation: B.Mesh.DOUBLESIDE }, scene)); this.fond = G(B.MeshBuilder.CreateRibbon('fond', { pathArray: [bord(K * 0.90), bord(0.001)], sideOrientation: B.Mesh.DOUBLESIDE }, scene)); this.fond.material = this.R2;
    const an = (n, a, b) => { const p = r => Array.from({ length: 41 }, (_, i) => V(Math.cos(i / 40 * TAU) * r, Math.sin(i / 40 * TAU) * r, 0)); return G(B.MeshBuilder.CreateRibbon(n, { pathArray: [p(a), p(b)], sideOrientation: B.Mesh.DOUBLESIDE }, scene)); };
    this.anneau = an('anneau', 1, 0.80); this.anneau.material = this.O; this.plein = an('plein', 0.80, 0.001); this.plein.material = this.O2; this.serre = an('cercle qui se referme', 1, 0.93); this.serre.material = this.I; this.point = an('point visé', 1, 0.001); this.point.material = this.I;
    /* les mots sont peints une fois pour toutes, puis on glisse dessus */
    this.M = ['Écu à la tête', 'Écu au buste', 'Écu au ventre', 'Baisse ta lance', 'Vise l’anneau', 'Pousse !', 'Penche-toi !', 'Attends encore'];
    this.T = tex('consignes', 768, 1024, g => { g.clearRect(0, 0, 768, 1024); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = `400 84px ${TITRE}`; this.M.forEach((m, i) => { const y = i * 128 + 62; g.strokeStyle = C.encre; g.lineWidth = 17; g.strokeText(m, 384, y, 730); g.fillStyle = i < 3 || i === 6 ? '#ff8a70' : i === 3 || i === 7 ? C.os : '#ffc633'; g.fillText(m, 384, y, 730); }); });
    this.T.vScale = 1 / 8; this.ec = B.MeshBuilder.CreatePlane('consigne', { width: 2.1, height: 0.35, sideOrientation: B.Mesh.DOUBLESIDE }, scene); G(this.ec); this.ec.material = plat('consigne', this.T); this.ec.material.disableDepthWrite = true; this.ec.material.depthFunction = B.Constants.ALWAYS; this.pret = true;
  },
  cacher() { if (!this.pret) return; for (const m of [this.cadre, this.fond, this.anneau, this.plein, this.serre, this.point, this.ec]) m.setEnabled(false); this.mot = ''; this.ok = this.dedans = false; this.te = 9; },
  /* ---------- l'écu : où sa lance va frapper ---------- */
  menace(couvert, D) {
    if (!this.pret) this.faire(); const k = 1 + (couvert ? 0 : 0.05 * Math.sin(T * 9)), z = clamp(targe.position.z - 0.06, -0.64, -0.48);
    for (const m of [this.cadre, this.fond]) { m.position.set(_me.x, _me.y, z); m.scaling.set(k, k, 1); } this.cadre.setEnabled(true); this.cadre.material = couvert ? this.B : this.R; this.fond.setEnabled(!couvert);
  },
  /* ---------- la lance : ce qu'il faut toucher ---------- */
  viser(D, dt) {
    let O = [], pref = 1; if (mode === 'quintaine') { const e = quint.ecu.position; O = [[COULOIR + e.x, 2.36 + e.y, true]]; pref = 0; }
    else if (mode === 'tournoi' && riv && !riv.vaincu) { O = ouvertures(); if (riv.A.roc && O[2]) { O[0][2] = O[1][2] = false; O[2][2] = true; pref = 2; } }
    let i = this.i; if (!O[i] || !O[i][2]) { i = O[pref] && O[pref][2] ? pref : O.findIndex(o => o[2]); } if (i < 0) { this.ok = false; this.i = -1; return; }
    const o = O[i], n = !this.ok; if (i !== this.i && !n) son.clic(); this.i = i; this.x = n ? o[0] : vers(this.x, o[0], 16, dt); this.y = n ? o[1] : vers(this.y, o[1], 16, dt); this.r = (i === 0 && mode === 'tournoi' ? 0.17 : 0.21) + 0.019 * Math.max(0, D - 6); this.ok = true;
  },
  /* La lance frappe ce que la main montre. De près, il file sur le côté bien plus vite que le poignet :
     le point montré reste donc accroché à lui, et la hampe le suit par-dessus l'encolure. */
  sx: 0, sy: 0, vs: 0, suivi: false, libre: 0, hd: V(0, 0, -1),
  aider(but, main, D, dt) {
    const va = Math.hypot(but.x - this.hd.x, but.y - this.hd.y, but.z - this.hd.z) / Math.max(dt, 0.004); this.hd.copyFrom(but); this.va = vers(this.va || 0, va, 30, dt); if (this.va > 3.2 && D < 8) this.libre = 0.45; this.libre -= dt; // un revers sec rend la main, pour écarter sa lance
    if (phase !== 'charge' || but.y > 0.5 || but.z > -0.35 || D < 0.3 || this.libre > 0 || L.touche) { this.suivi = false; this.vs = 0; return; }
    const ds = (v + (riv ? riv.v : 0)) * lent, z = Math.min(-LP * 0.72, -D + 0.25) - main.z, k = z / but.z, hx = main.x + but.x * k, hy = main.y + but.y * k, neuf = !this.suivi, r = neuf || D > 9 ? 1 : 1 - Math.exp(-9 * dt * clamp((D - 5.2) / 3.8)), ax = this.sx, ay = this.sy;
    this.sx += (hx - this.sx) * r; this.sy += (hy - this.sy) * r; this.suivi = true; this.vs = neuf || D > 14 ? 0 : vers(this.vs, Math.hypot(this.sx - ax, this.sy - ay) / dt, 12, dt);
    let gx = this.sx, gy = this.sy; if (this.ok) { const x = this.x - gx, y = this.y - gy, q = { doux: 0.80, franc: 0.62, rude: 0.30 }[cfg.force] * doux((14 - D) / 5) * doux((0.85 - Math.hypot(x, y)) / 0.45) * (1 - 0.7 * L.fat); gx += x * q; gy += y * q; } // un petit coup de pouce, selon le réglage des adversaires
    _w.set(gx - main.x, gy - main.y, 0); const c2 = _w.x * _w.x + _w.y * _w.y; _w.z = -Math.max(D - 0.25 + main.z - ds * 0.12, Math.sqrt(Math.max(0.8, LP * LP - c2))); but.copyFrom(_w).normalize();
  },
  /* ---------- à chaque image ---------- */
  vivre(D, dt) {
    repere.setEnabled(false); cercle.setEnabled(false); vise.te = 9; if (!this.pret) { if (etat !== 'jeu') return; this.faire(); }
    const en = etat === 'jeu' && phase === 'charge' && !maChute && !enPause && D > 2.2; this.voir(en, D, dt); if (!en || L.touche) { this.cacher(); if (this.n < 4 && this.dit) { this.dit = ''; taire(); } return; }
    if (bouc.vise < 0) { this.cadre.setEnabled(false); this.fond.setEnabled(false); }
    if (D < 38) this.viser(D, dt); const bas = baissee(), z = -D + 0.25, zi = Math.min(z, L.tip.z), k = Math.max(LP, (z - L.p.z) / Math.min(-0.2, L.dir.z)); this.px = L.p.x + L.dir.x * k; this.py = L.p.y + L.dir.y * k;
    const av = this.dedans; this.dedans = bas && this.ok && Math.hypot(this.px - this.x, this.py - this.y) < this.r * 1.05; if (this.dedans && !av) vibrer(maLance(), 0.35, 35);
    const te = (D - (mode === 'quintaine' ? 2.9 : 2.5)) / Math.max(4, v + (riv ? riv.v : 0)) - 0.22, vo = bas && te < 1.2 && Tj - L.te > 1, bon = vo && te < 0.05; this.te = vise.te = vo ? te : 9; if (bon && !L.top) { L.top = 1; vibrer(maLance(), 0.6, 60); } if (!bon) L.top = 0;
    const montre = !!cfg.repere, a = montre && this.ok; this.anneau.setEnabled(a); this.plein.setEnabled(a && this.dedans); this.serre.setEnabled(montre && vo); this.point.setEnabled(montre && bas);
    if (a) for (const m of [this.anneau, this.plein]) { m.position.set(this.x, this.y, zi); m.scaling.set(this.r, this.r, 1); } if (vo) { const q = this.ok ? this.r : 0.2, c = q * (1 + 2.2 * Math.max(0, te) / 1.2); this.serre.position.set(this.ok ? this.x : this.px, this.ok ? this.y : this.py, zi); this.serre.scaling.set(c, c, 1); } { const q = 0.040 + 0.0075 * D; this.point.position.set(this.px, this.py, zi + 0.02); this.point.scaling.set(q, q, 1); }
    /* une seule consigne à la fois, la plus urgente */
    const nu = bouc.vise >= 0 && !bouc.couvre, mot = bon ? 5 : nu ? (etatEcu() === 2 ? 6 : bouc.vise) : !bas ? (D < seuil() ? 3 : D < 33 ? 7 : -1) : this.ok && !this.dedans ? 4 : -1; this.tm += dt; if (mot !== this.mot && (this.tm > 0.3 || mot === 5)) { this.mot = mot; this.tm = 0; }
    const w = this.mot, on = montre && w >= 0 && !dits.isEnabled() && mode !== 'duel'; this.ec.setEnabled(on); if (on) this.T.vOffset = 1 - (w + 1) / 8; this.poser(this.ec, D, 0.74);
  },
  poser(m, D, h) { const q = 3.6 / Math.max(3.6, D), x = COULOIR * q, y = OEIL + (2.45 - OEIL) * q + h; m.position.set(vers(m.position.x, x, 6, 0.016), y, -3.6); m.rotation.y = -Math.atan2(m.position.x - tete.p.x, 3.6 + tete.p.z); },
  /* l'écu devient transparent quand il cache l'adversaire */
  voir(en, D, dt) {
    let but = 1; if (en) { _w.copyFrom(targe.position).subtractInPlace(tete.p); _c.set(COULOIR, 2.1, -D).subtractInPlace(tete.p); _w.normalize(); _c.normalize(); but = mix(1, 0.24, doux((B.Vector3.Dot(_w, _c) - 0.77) / 0.10)); } this.vi = vers(this.vi ?? 1, but, 12, dt); const k = this.vi > 0.98 ? 1 : this.vi; if (k === this.vk) return; this.vk = k; for (const m of targe.getChildMeshes()) m.visibility = k === 1 || m.name !== 'sangle' && !targes.includes(m) ? k : 0;
  },
  /* ---------- la toute première charge, pas à pas ---------- */
  debut() { this.i = -1; this.ok = false; this.t = this.fait = 0; this.dit = ''; this.n = xrOn && mode === 'tournoi' && !memo.xr && !riv.A.cache ? 0 : 9; },
  fin() { if (this.n < 9) { memo.xr = 1; garder(); } this.n = 9; this.dit = ''; this.cacher(); this.voir(false, 0, 1); },
  tenir(dt) { // renvoie vrai tant que le geste demandé n'est pas fait
    if (this.n > 3 || maChute || !this.pret) return false; const D = L.D, b = Math.max(0, bouc.vise); let t = '', x = '', ok = false;
    if (this.n === 0 && D < 36 && bouc.vise >= 0) { t = this.M[b]; x = 'Porte ton écu sur la forme rouge.'; ok = bouc.couvre; }
    else if (this.n === 1 && D < Math.min(31, seuil())) { t = 'Baisse ta lance'; x = 'Pointe-la vers lui.'; ok = baissee(); }
    else if (this.n === 2 && D < Math.min(27, seuil() - 1)) { t = 'Vise l’anneau'; x = 'Le point blanc montre où tu pointes.'; ok = this.dedans; }
    else if (this.n === 3 && this.te < 0.05) { t = 'Pousse !'; x = 'D’un coup sec, vers l’avant.'; ok = Tj - L.te < 1; } else return false;
    if (this.dit !== t) { this.dit = t; dire(t, x, 99); } this.t += dt; this.fait = ok ? this.fait + dt : 0; if (this.fait > (this.n === 3 ? 0 : 0.35) || this.t > 20) { this.n++; this.t = this.fait = 0; this.dit = ''; taire(); son.clic(); vibrerTout(0.4, 40); return false; } return true;
  },
  lent(dt, D) { if (mode === 'duel') return 1; if (this.tenir(dt)) return 0.02; if (D < 1.5) return 1; const k = { doux: 0.38, franc: 0.45, rude: 0.60 }[cfg.force]; return mode === 'quintaine' ? mix(1, k + 0.1, clamp((26 - D) / 6)) : mix(1, k, clamp((43 - D) / 9)); }
};
