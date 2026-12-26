/* ============================================================
   BOUCLE
   ============================================================ */
const regard = V(0, 0, -1), voulu = V(); let vPhase = '', dernT = performance.now();
const mesure = { n: 0, t: 0, q: 0, calme: 2, raz() { this.n = this.t = 0; this.calme = 2; }, voir(d) { if (d > 0.4) return; this.n++; this.t += d; if (this.t < 1.5) return; const f = this.n / this.t; this.n = this.t = 0; if (this.calme-- > 0) return; if (f < (xrOn ? 62 : 42) && this.q < 3) { this.q++; this.calme = 1; this.appliquer(); } }, appliquer() { const q = this.q; if (q >= 1) ombre.getShadowMap().refreshRate = 2; if (q >= 2) { sun.shadowEnabled = false; if (herbe.touffes) herbe.touffes.setEnabled(false); } if (q >= 3) herbe.groupes.slice(4).forEach(g => g.n.setEnabled(false)); if (xrOn) try { xr.baseExperience.sessionManager.session.renderState.baseLayer.fixedFoveation = 1; } catch (e) { } else engine.setHardwareScalingLevel(NET * [1, 1.15, 1.4, 1.9][q]); } };
function camera(dt) {
  const port = engine.getRenderWidth() < engine.getRenderHeight(); cam.fovMode = port ? B.Camera.FOVMODE_HORIZONTAL_FIXED : B.Camera.FOVMODE_VERTICAL_FIXED;
  if (etat === 'accueil') { // contre-plongée sur le chevalier au galop
    cam.fov = port ? 0.80 : 0.62; const a = 0.62 + Math.sin(T * 0.13) * 0.24, r = port ? 6.6 : 6.4, cy = Math.cos(a), sy = Math.sin(a); cam.position.set(sy * r, 1.15, cy * r); const dec = port ? 0 : -1.35 * Math.min(1.25, engine.getAspectRatio(cam) / 1.5); voulu.set(cy * dec, port ? 0.30 : 1.62, -sy * dec).subtractInPlace(cam.position).normalize(); regard.copyFrom(voulu); }
  else {
    cam.fov = port ? (phase === 'revoir' ? 1.10 : phase === 'charge' || phase === 'sonne' ? 0.92 : 1.0) : TACTILE ? 0.80 : 0.98; const D = riv ? -(monde.position.z + face.position.z) : 46 - monde.position.z, tombe = riv && riv.vaincu && phase !== 'sacre' && phase !== 'revoir';
    pencher(); vise.e = vers(vise.e || 0, Math.abs(vise.pen) > vise.esq ? vise.pen : vise.esq, 9, dt); const g = mien.g, w = mien.ph * TAU; tete.p.set(vise.e * 0.36, OEIL - Math.abs(vise.e) * 0.07 + Math.sin(w + 0.9) * 0.022 * g, 0); if (phase === 'terre') tete.p.y = OEIL;
    if (phase === 'terre') voulu.set(-0.5, 0.16, -1); else if (tombe && tp < 4) { if (riv.ch.libre) voulu.copyFrom(riv.ch.q.P); else voulu.set(COULOIR, 2.35, face.position.z); voulu.z += monde.position.z; voulu.subtractInPlace(tete.p); } else if (phase === 'sacre') voulu.set(-0.95, 0.02, -0.5); else if (phase === 'revoir') voulu.copyFrom(film.lieu).subtractInPlace(tete.p).addInPlaceFromFloats(port ? 0 : -0.10, port ? -0.17 : -0.05, 0); else { const y = phase === 'arme' ? 0.05 : mix(TACTILE ? 0.25 : 0.20, 0.36, doux((14 - D) / 12)); voulu.set(-Math.sin(y), phase === 'arme' ? -0.04 : -0.10, -Math.cos(y)); } voulu.normalize();
    B.Vector3.LerpToRef(regard, voulu, 1 - Math.exp(-(tombe ? 7 : 5) * dt), regard); regard.normalize(); secousse = Math.max(0, secousse - dt * 2.4); const q = secousse * secousse * 0.05; cam.position.set(tete.p.x + Math.sin(T * 61) * q, tete.p.y + Math.sin(T * 53 + 1) * q, tete.p.z); }
  cam.setTarget(_w.copyFrom(cam.position).addInPlace(regard)); _z.copyFrom(regard).scaleInPlace(-1); _y.set(0, 1, 0); B.Vector3.CrossToRef(_y, _z, _x); _x.normalize(); B.Vector3.CrossToRef(_z, _x, _y); B.Matrix.FromValuesToRef(_x.x, _x.y, _x.z, 0, _y.x, _y.y, _y.z, 0, _z.x, _z.y, _z.z, 0, 0, 0, 0, 1, camM); tete.f.copyFrom(regard);
}
function pas(dt) {
  T += dt; if (phase !== vPhase) { vPhase = phase; drawRang(); }
  if (etat === 'jeu' && !enPause) tp += dt; if (riv && riv.vaincu && etat === 'jeu' && phase !== 'revoir') lentBut = tp > 1.35 ? 1 : 0.16; lent = vers(lent, lentBut, lentBut < 1 ? 14 : 3.2, dt); const d = enPause ? 0 : dt * lent; Tj += d;
  if (etat === 'jeu') {
    if (phase === 'arme' && xrOn && !enPause) { if (L.deux) { attente += dt; if (attente > 0.7) { attente = 0; mode === 'duel' ? duel.dire(true) : sonner(); } } else { attente = 0; if (mode === 'duel' && duel.pret && !duel.depart) duel.dire(false); } }
    if (phase === 'sonne' && tp > 1.3) { phase = 'charge'; tp = 0; }
    const D = riv ? -(monde.position.z + face.position.z) : 46 - monde.position.z;
    if (duel.on && duel.attend && (D < -0.5 || phase !== 'charge')) duel.tomber(); if (phase === 'terre' && duel.on && tp > 5 && !noir.fn) duel.finir();
    if (phase === 'charge') { v = Math.min(V1, v + 3.4 * d); if (D < -3.2) { phase = 'passe'; tp = riv && riv.vaincu ? tp : 0; if (!dernier || (!L.touche && mode !== 'quintaine')) dernier = rate(); if (mode === 'tournoi' && dernier && maTouche) dernier.x += maTouche.z === 'ecu' ? ' Ton écu a arrêté sa lance.' : maTouche.z === 'devie' ? ' Tu as dévié sa lance et il a vacillé.' : maTouche.z === 'rien' ? ' Tu as esquivé sa lance.' : ` Il t’a touché ${maTouche.ou}.`; } }
    else if (phase === 'passe') { v = s < ECART - 10 ? Math.max(3.2, v - 1.6 * d) : Math.max(0, v - 5 * d); if (tp > (riv && riv.vaincu ? 4.6 : 2.3) && !noir.fn) finPasse(); } else if (phase !== 'sonne') v = 0;
    L.D = D; if (phase !== 'sacre' && phase !== 'terre' && phase !== 'revoir') { s += v * d; monde.position.z = s; if (riv) face.position.z = -ECART + riv.s; }
  } else if (riv) { const v2 = 0.42; riv.zz = 1; if (riv.s > 64 && !noir.fn) fondu(() => { if (etat === 'accueil') riv.s = 8; }); face.position.z = -ECART + riv.s; monde.position.z = xrOn ? 0 : -face.position.z; if (xrOn && riv.s > ECART + 6) riv.s = 8; dtV = dt * v2; }
  const dr = etat === 'accueil' ? dt * (xrOn ? 0.8 : 0.42) : d;
  if (!xrOn) camera(dt);
  mien.vivre(d, v); jambes.asseoir(d, { w: mien.ph * TAU, g: mien.g }); if (riv && phase !== 'sacre' && phase !== 'revoir') { if (duel.on) duel.vivre(Math.min(dr, 0.05)); else vivreRival(Math.min(dr, 0.05)); } quint.vivre(d);
  if (lance.racine.isEnabled()) { porterLance(Math.max(1e-4, Math.min(d, 0.05) || 1e-4)); if (phase === 'charge') { frapper(); if (duel.on) duel.porter(); } } else { porterEcu(Math.max(1e-4, d)); mesMains(); }
  if (phase === 'charge' || (phase === 'passe' && mode === 'tournoi')) film.noter(); if (phase === 'revoir') film.jouer(dt);
  if (TACTILE && !xrOn && etat === 'jeu') montrerGarde();
  // repère de visée
  { const D = riv ? -(monde.position.z + face.position.z) : 46 - monde.position.z, on = cfg.repere && etat === 'jeu' && phase === 'charge' && !L.touche && D > 2.6; repere.setEnabled(!!on); if (on) { const z = -D + 0.42; repere.position.set(L.tip.x, L.tip.y, Math.min(z, L.tip.z)); repere.scaling.x = repere.scaling.y = 0.10 + 0.021 * D; let or = false; if (riv) { const e = riv.ch.eg, H = riv.ch.q.H, x = COULOIR - L.tip.x, y = L.tip.y - riv.c.corps.position.y; or = Math.hypot((x - e.x) / 0.25, (y - e.y) / 0.31) < 1 || Math.hypot(x - H.x, y - H.y) < 0.15; } else or = Math.hypot((L.tip.x - COULOIR - 0.4) / 0.32, (L.tip.y - 2) / 0.38) < 1; let vif = false; if (riv) { const e = riv.ch.q, x = COULOIR - L.tip.x, y = L.tip.y - riv.c.corps.position.y; vif = Math.hypot(x - e.H.x, y - e.H.y) < 0.15 && riv.garde !== 'haute' || (riv.garde === 'ouverte' || riv.garde === 'haute' || riv.ch.perdu.ecu === 2) && Math.abs(x - e.P.x) < 0.19 && y > e.P.y && y < e.C.y && zoneRival(_c.set(x, y, riv.ch.eg.z)) === null; } repere.material = vif ? mR2 : or ? mR1 : mR0;
    const te = (D - 0.30 + L.tip.z) / Math.max(4, v + (riv ? riv.v : 0)) - 0.13, vo = te < 1.2 && Tj - L.te > 1; cercle.setEnabled(vo); if (vo) { cercle.position.copyFrom(repere.position); const k = repere.scaling.x * (1 + 2.3 * Math.max(0, te) / 1.2); cercle.scaling.x = cercle.scaling.y = k; const bon = te < 0.05; cercle.material = bon ? mR2 : mR3; if (bon && !L.top) { L.top = 1; vibrerTout(0.3, 25); } if (!bon) L.top = 0; } } else cercle.setEnabled(false); }
  duel.envoyer(); if (phase !== 'revoir') { debris(d); volerPieces(d); } voiler(dt); vivreLice(d || dt * 0.5, T); if (ditT > 0) { ditT -= dt; if (ditT <= 0) dits.setEnabled(false); }
  { const k = mien.g; pM.ou.set(0, 0, -monde.position.z + 0.7); pM.emitRate = 34 * k; if (riv) { const g = riv.c.g * (riv.v > 1 ? 1 : 0); pR.ou.set(face.position.x, 0, face.position.z - 0.6); pR.emitRate = 70 * g; pR.updateSpeed = pM.updateSpeed = pC.updateSpeed = 0.0167 * (etat === 'accueil' ? 0.45 : enPause ? 0 : lent) * clamp(dt * 60, 0.3, 3); } }
  if (foule.but > 0.2 && phase !== 'sacre') foule.but = Math.max(etat === 'accueil' ? 0.3 : phase === 'charge' ? 0.22 : 0.14, foule.but - dt * (etat === 'accueil' ? 0 : 0.16)); son.ambiance(foule.joie, etat === 'jeu' ? v : 2, T);
  const c = scene.activeCamera; son.oreille(c.globalPosition || c.position, B.Vector3.TransformNormal(tete.f, rig.getWorldMatrix()));
}
let attente = 0, dtV = 0;
function rate() { // pourquoi ma lance n'a rien touché
  const e = riv ? COULOIR - riv.ch.eg.x : 0, y = riv ? riv.ch.eg.y : 2; const dx = L.passe ? L.passe.x - e : 0, dy = L.passe ? L.passe.y - y : 0; return { t: 'Dans le vide', x: Math.abs(dx) < 0.25 && Math.abs(dy) < 0.3 ? 'Tu étais tout près.' : Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'Ta pointe est passée à droite de lui. Croise davantage la lance par-dessus l’encolure.' : 'Ta pointe est passée trop à gauche.' : dy > 0 ? 'Ta pointe est passée au-dessus de lui.' : 'Ta pointe est passée trop bas. Elle pèse, soutiens-la.' };
}
scene.onBeforeRenderObservable.add(() => {
  const n = performance.now(), dt = Math.min(0.1, Math.max(0.001, (n - dernT) / 1000)); mesure.voir((n - dernT) / 1000); dernT = n; if (arret) return;
  if (xrOn) { const m = xr.baseExperience.sessionManager; if (m.session.visibilityState === 'hidden') return; if (m.currentFrame) { casque.avant(); lireCasque(m.currentFrame, m.referenceSpace); casque.image(); bann.isVisible = !casque.ouvert; } if (casque.ouvert) { for (const h of mains) { h.ray.setEnabled(false); h.chaud = null; } } else if (['charge', 'passe'].includes(phase) && !enPause) for (const h of mains) h.ray.setEnabled(false); else viser(); }
  pas(dt);
});
let arret = false;
(async () => { let ok = false; try { ok = !!navigator.xr && await navigator.xr.isSessionSupported('immersive-vr'); } catch (e) { } $('b-vr').hidden = !ok; if (ok) { $('b-tournoi').className = ''; $('b-tournoi').textContent = 'Jouer sur cet écran'; } else { $('ou').hidden = false; $('ou').textContent = /Quest|Oculus/i.test(navigator.userAgent) ? 'La VR est bloquée dans cette page intégrée.' : 'En VR, ouvre cette page dans le navigateur du Quest.'; } })();
if (document.fonts) Promise.all([`700 40px ${TITRE}`, `400 40px ${TEXTE}`, `600 40px ${TEXTE}`].map(f => document.fonts.load(f))).catch(() => { });
if (/github\.io$/.test(location.hostname)) for (const [rel, href] of [['manifest', 'manifest.webmanifest'], ['icon', 'icone-192.png'], ['apple-touch-icon', 'icone-192.png']]) document.head.append(Object.assign(document.createElement('link'), { rel, href })); // installable sur l'écran d'accueil
vitrine(); drawRang(); foule.joie = 0.3;
scene.executeWhenReady(() => { $('charge') && $('charge').remove(); }); setTimeout(() => $('charge') && $('charge').remove(), 6000);
engine.runRenderLoop(() => scene.render());
self.joute = { cfg, bouc, targe, menace, lieu, dansEcu, get maTouche() { return maTouche; }, get ecuDe() { return etatEcu(); }, incline, ecouterInclinaison, icone(n) { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.fillStyle = C.gueules; g.fillRect(0, 0, n, n); ecu(g, n * 0.24, n * 0.18, n * 0.52, { ...MOI, c: ['#a3202c', '#f0e2c0'] }, C.or); return c.toDataURL('image/png'); }, film, ambiancer, estoquer, pieces, get D() { return L.D; }, pas, scene, engine, vise, L, sonner, entrer, cam, tete, mains, get riv() { return riv; }, get phase() { return phase; }, get etat() { return etat; }, get dernier() { return dernier; }, get maTenue() { return maTenue.v; }, get s() { return s; }, face, monde, rig, stop: b => { arret = b; }, get carte() { return courante; }, mesure, entrerVR, duel, ligne, terre, get xrOn() { return xrOn; }, get lance() { return lance; } };
}
</script>
</body>
</html>
