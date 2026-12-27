/* ============================================================
   PAGE ET PANNEAUX : la même carte s'affiche sur l'écran
   ou, dans le casque, sur une bannière devant l'encolure
   ============================================================ */
let courante = null, dansReglages = false;
const PX = { w: 1200, h: 800 };
const bann = B.MeshBuilder.CreatePlane('bannière', { width: 1.5, height: 1.0, sideOrientation: B.Mesh.DOUBLESIDE }, scene), annT = tex('bannière', PX.w, PX.h, g => g.clearRect(0, 0, PX.w, PX.h)), annM = tex('annonce', 1024, 256, g => g.clearRect(0, 0, 1024, 256));
const plat = (n, t) => { const m = new B.StandardMaterial(n, scene); m.disableLighting = true; m.emissiveTexture = t; m.opacityTexture = t; t.hasAlpha = true; m.fogEnabled = false; m.backFaceCulling = true; m.imageProcessingConfiguration = new B.ImageProcessingConfiguration(); return m; };
bann.material = plat('bannière', annT); bann.parent = rig; bann.position.set(0, 2.62, -2.15); bann.rotation.x = 0.08; bann.renderingGroupId = 1; bann.setEnabled(false);
const dits = B.MeshBuilder.CreatePlane('annonce', { width: 2.5, height: 0.625, sideOrientation: B.Mesh.DOUBLESIDE }, scene); dits.material = plat('annonce', annM); dits.parent = rig; dits.position.set(0, 2.95, -3.1); dits.renderingGroupId = 1; dits.setEnabled(false);
const mRayon = lumi('rayon', '#f3e6c6', 0.6); for (const h of mains) { h.ray = B.MeshBuilder.CreateCylinder('rayon', { height: 1, diameterTop: 0.002, diameterBottom: 0.006, tessellation: 6 }, scene); h.ray.bakeTransformIntoVertices(B.Matrix.Translation(0, 0.5, 0)); h.ray.material = mRayon; h.ray.parent = rig; h.ray.renderingGroupId = 1; h.ray.setEnabled(false); }

let ditH = 0, ditT = 0; const taire = () => { ditT = 0; dits.setEnabled(false); $('dit').classList.remove('on'); };
function dire(t, x = '', d = 1.7) {
  if (xrOn) { const g = annM.getContext(); g.clearRect(0, 0, 1024, 256); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; for (const [f, y, m] of [[`400 104px ${TITRE}`, x ? 92 : 128, t], [`600 60px ${TEXTE}`, 204, x]]) { g.font = f; g.strokeStyle = C.encre; g.lineWidth = 16; g.strokeText(m, 512, y, 990); g.fillStyle = C.os; g.fillText(m, 512, y, 990); } annM.update(); dits.position.y = (o => o === OEIL ? 2.95 : o + 0.72)(oeil()); dits.setEnabled(true); ditT = d; }
  else { const e = $('dit'); e.replaceChildren(Object.assign(document.createElement('b'), { className: 'g', textContent: t }), x); e.classList.add('on'); clearTimeout(ditH); ditH = setTimeout(() => e.classList.remove('on'), d * 1000); }
}
function carte(o) {
  courante = o; if (xrOn) { bann.setEnabled(!!o); if (o) { bann.position.set(o.cote ? 0.86 : 0, (o.temps ? 3.02 : o.cote ? 2.45 : 2.62) + oeil() - OEIL, o.cote ? -1.95 : -2.15); bann.rotation.y = o.cote ? -0.41 : 0; peindre(); } return; }
  const e = $('carte'); e.hidden = !o || etat === 'accueil'; bann.setEnabled(false); if (e.hidden) return; e.replaceChildren();
  const h = document.createElement('header'); if (o.a) { const c = document.createElement('canvas'); c.width = 174; c.height = 216; ecu(c.getContext('2d'), 5, 4, 164, o.a); h.append(c); } h.append(Object.assign(document.createElement('h2'), { textContent: o.t })); e.append(h);
  if (o.x) e.append(Object.assign(document.createElement('p'), { textContent: o.x }));
  for (const [n, t, ok] of o.c || []) { const d = Object.assign(document.createElement('p'), { className: 'coup ' + ['ko', 'moyen', 'ok'][ok] }); d.append(Object.assign(document.createElement('b'), { textContent: n }), t); e.append(d); }
  if (o.c && o.x) e.append(e.querySelector('p:not(.coup)'));
  for (const [n, k] of o.j || []) { const d = Object.assign(document.createElement('div'), { className: 'jauge' }), i = document.createElement('i'); i.style.setProperty('--v', clamp(k) * 100 + '%'); d.append(n, i); e.append(d); }
  if (o.l) { const t = document.createElement('ol'); t.className = 'rangs'; for (const [A, n, p, g, moi] of o.l) { const li = document.createElement('li'), c = document.createElement('canvas'); c.width = 58; c.height = 72; ecu(c.getContext('2d'), 2, 1, 54, A); if (moi) li.className = 'moi'; li.append(c, Object.assign(document.createElement('span'), { textContent: n }), Object.assign(document.createElement('i'), { textContent: g ? '+' + g : '' }), Object.assign(document.createElement('b'), { textContent: p })); t.append(li); } e.append(t); }
  if (o.temps) { const i = Object.assign(document.createElement('input'), { type: 'range', id: 'temps', min: 0, max: 1000, value: 0 }); i.setAttribute('aria-label', 'Remonter le temps'); i.oninput = () => { film.main = 1; film.aller(i.value / 1000); }; e.append(i); }
  const p = Object.assign(document.createElement('div'), { className: o.tac ? 'pile tac' : 'pile' }); for (const [t, f, fort, sous] of o.b || []) { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: t, className: fort ? 'fort' : '' }); if (sous) b.append(Object.assign(document.createElement('small'), { textContent: sous })); b.onclick = () => { son.init(); son.clic(); f(); }; p.append(b); } e.append(p);
}
let zones = [];
function peindre() { // la carte, version casque
  const o = courante, g = annT.getContext(), W = PX.w, H = PX.h, X = 74; if (!o) return; zones = []; g.clearRect(0, 0, W, H); g.fillStyle = C.gueules; g.beginPath(); g.roundRect(4, 4, W - 8, H - 8, 34); g.fill(); g.strokeStyle = 'rgba(243,230,198,.4)'; g.lineWidth = 3; g.beginPath(); g.roundRect(20, 20, W - 40, H - 40, 22); g.stroke();
  let x = X, y = 112; if (o.a) { ecu(g, X, 44, 118, o.a); x += 156; } g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = C.os; let z = 104; g.font = `400 ${z}px ${TITRE}`; while (g.measureText(o.t).width > W - x - X && z > 50) g.font = `400 ${z -= 4}px ${TITRE}`; g.fillText(o.t, x, y); y = o.a ? 250 : 220;
  for (const [n, t, ok] of o.c || []) { g.font = `400 46px ${TEXTE}`; g.fillStyle = C.doux; g.fillText(n, X, y); g.font = `600 48px ${TEXTE}`; g.fillStyle = ok === 2 ? C.os : ok ? C.or : '#ff9d86'; g.fillText(t, X + 220, y); y += 60; } if (o.c) y += 8;
  if (o.x) { const fin = H - (o.tac ? 292 : 222) - (o.j ? o.j.length * 58 : 0); let L2, t2 = 50; do { g.font = `400 ${t2}px ${TEXTE}`; L2 = ['']; for (const m of o.x.split(' ')) { const l = L2[L2.length - 1]; if (g.measureText(l + m).width > W - 2 * X) L2.push(m + ' '); else L2[L2.length - 1] = l + m + ' '; } t2 -= 2; } while (t2 > 34 && y + L2.length * (t2 + 2) * 1.16 > fin + 20); for (const l of L2) { g.fillText(l, X, y); y += (t2 + 2) * 1.16; } y += 8; }
  for (const [i, [n, k]] of (o.j || []).entries()) { g.font = `600 42px ${TEXTE}`; g.fillStyle = C.os; g.fillText(n, X, y); g.fillStyle = C.sombre; g.fillRect(X + 260, y - 15, W - 2 * X - 260, 28); g.fillStyle = i ? C.or : C.os; g.fillRect(X + 260, y - 15, (W - 2 * X - 260) * clamp(k), 28); y += 58; }
  const bt = (x, y, w, h, t, f, fort, on) => { const i = zones.length, c = mains.some(m => m.chaud === i); g.fillStyle = fort || on ? (c && !on ? '#fff' : C.os) : c ? '#b52a38' : C.sombre; g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill(); g.fillStyle = fort || on ? C.encre : C.os; g.textAlign = 'center'; let z = 46; g.font = `600 ${z}px ${TEXTE}`; while (g.measureText(t).width > w - 24 && z > 26) g.font = `600 ${z -= 2}px ${TEXTE}`; g.fillText(t, x + w / 2, y + h / 2 + 2); g.textAlign = 'left'; zones.push({ x, y, w, h, f }); };
  if (o.l) { y = 208; o.l.forEach(([A, n, p, g2, moi], i) => { if (moi) { g.fillStyle = C.os; g.beginPath(); g.roundRect(X - 14, y - 30, W - 2 * X + 28, 60, 8); g.fill(); } ecu(g, X + 66, y - 24, 40, A); g.fillStyle = moi ? C.encre : C.doux; g.font = `400 42px ${TEXTE}`; g.fillText(i + 1, X + 8, y); g.fillStyle = moi ? C.encre : C.os; g.font = `600 46px ${TEXTE}`; g.fillText(n, X + 134, y); g.textAlign = 'right'; if (g2) { g.font = `400 40px ${TEXTE}`; g.fillText('+' + g2, W - X - 130, y); } g.font = `600 50px ${TEXTE}`; g.fillText(p, W - X, y); g.textAlign = 'left'; y += 64; }); }
  if (o.pave) { const w = (W - 2 * X - 4 * 12) / 5; for (let i = 0; i < 10; i++) bt(X + (i % 5) * (w + 12), 250 + (i / 5 | 0) * 152, w, 140, '' + (i + 1) % 10, () => { if (duel.saisie.length < 6) duel.saisie += (i + 1) % 10; duel.carteXR(); }); }
  if (o.r) { y = 196; for (const k in REGL) { const r = REGL[k]; if (r.tactile) continue; g.fillStyle = C.doux; g.font = `400 42px ${TEXTE}`; g.fillText(r.nom, X, y + 28); const w = (W - 2 * X - 380) / r.v.length; r.v.forEach((v, i) => bt(X + 380 + i * w, y, w - 6, 56, v[1], () => { cfg[k] = v[0]; appliquer(); if (k === 'vibre') vibrerTout(1, 400); peindre(); }, 0, cfg[k] === v[0])); y += 65; } }
  const B2 = o.lance && xrOn ? [['Me recentrer', recentrer], ...o.b.slice(1), ['Quitter', quitter]].filter((b, i, a) => a.findIndex(q => q[0] === b[0]) === i) : o.b || [], n = B2.length, w = (W - 2 * X - 16 * (n - 1)) / n; if (o.tac) B2.forEach((b, i) => { const bx = X + i * (w + 16), by = H - 268; bt(bx, by, w, 176, '', b[1], 0); const c = mains.some(m => m.chaud === zones.length - 1); g.textAlign = 'center'; g.fillStyle = C.os; g.font = `600 52px ${TEXTE}`; g.fillText(b[0], bx + w / 2, by + 48); g.font = `400 32px ${TEXTE}`; const M = b[3].split(', '); M.forEach((m, k) => { let t = m; g.fillText(t, bx + w / 2, by + (M.length > 1 ? 100 : 118) + k * 40); }); if (c) { g.strokeStyle = C.os; g.lineWidth = 6; g.strokeRect(bx + 3, by + 3, w - 6, 170); } }); else if (n > 4 && !o.l) { const c = Math.ceil(n / 2), w2 = (W - 2 * X - 16 * (c - 1)) / c; B2.forEach((b, i) => { const r = i / c | 0, q = r ? n - c : c, w3 = r ? (W - 2 * X - 16 * (q - 1)) / q : w2; bt(X + (i - r * c) * (w3 + 16), H - 316 + r * 120, w3, 104, b[0], b[1], b[2] && !o.lance); }); } else B2.forEach((b, i) => bt(X + i * (w + 16), H - 196, w, 104, b[0], b[1], b[2] && !o.lance)); annT.update();
}
function menuXR() { const r = memo.tri; carte({ t: 'Triathlon médiéval', x: r ? `Ton triathlon t’attend, il reste ${r.n === 1 ? 'l’épée et la joute' : 'la joute'}.` : 'Le trébuchet, l’épée, puis la joute. Cinq chevaliers à dépasser au classement.', a: MOI, b: [[r ? 'Reprendre' : 'Triathlon', () => tri.lancer(), 1], ...(LIGNE_OK ? [['À deux', () => duel.carteXR()]] : []), ['Épreuves', () => carte({ t: 'Épreuves', x: 'Une seule à la fois, avec ses propres adversaires.', b: [['Trébuchet', () => tri.une('treb')], ['Épée', () => tri.une('epee')], ['Joute', () => entrer('tournoi', memo.rang)], ['Quintaine', () => entrer('quintaine')], ['Retour', menuXR]] })], ['Réglages', () => carte({ t: 'Réglages', r: 1, b: [['Retour', menuXR, 1], ['Me recentrer', recentrer], ['Quitter la VR', () => xr.baseExperience.exitXRAsync()]] })]] }); }
function viser() { // rayons vers la bannière
  let ch = false; const vis = bann.isEnabled(); if (vis) bann.computeWorldMatrix(true).invertToRef(_i); const R = rig.getWorldMatrix();
  for (const h of mains) { const av = h.chaud; h.chaud = null; const voir = vis && h.ok && !h.tient; h.ray.setEnabled(voir); if (voir) { B.Vector3.TransformCoordinatesToRef(h.ro, R, pa); B.Vector3.TransformCoordinatesToRef(pa, _i, pa); B.Vector3.TransformNormalToRef(h.rd, R, pb); B.Vector3.TransformNormalToRef(pb, _i, pb); const t = -pa.z / pb.z; let l = 0.4; if (t > 0 && t < 6) { const u = (pa.x + pb.x * t) / 1.5 + 0.5, w = 0.5 - (pa.y + pb.y * t); if (u > 0 && u < 1 && w > 0 && w < 1) { l = t; const i = zones.findIndex(z => u * PX.w > z.x && u * PX.w < z.x + z.w && w * PX.h > z.y && w * PX.h < z.y + z.h); if (i >= 0) h.chaud = i; } } tendre(h.ray, h.ro, _c.copyFrom(h.ro).addInPlace(h.rd), DOS); h.ray.scaling.y = l; } if (av !== h.chaud) { ch = true; if (h.chaud !== null) vibrer(h, 0.12, 8); } }
  for (const h of mains) if (h.chaud !== null && h.trDown && zones[h.chaud]) { const f = zones[h.chaud].f; vibrer(h, 0.4, 20); son.clic(); h.trDown = false; f(); return; } if (ch) peindre();
}
const DOS = V(0, 0.3, 1);

/* ---------- casque ---------- */
let xr = null, recaler = 0;
function recentrer() { recaler = 2; }
function lireCasque(f, ref) {
  const c = xr.baseExperience.camera; if (recaler && c.position.y > 0.2 && --recaler === 0) { const d = c.getForwardRay().direction, y = Math.atan2(-d.x, -d.z); rig.rotation.y = y; const co = Math.cos(y), si = Math.sin(y), dz = 0.06; base.set(c.position.x + si * dz * -1, c.position.y - oeil(), c.position.z - co * dz * -1); rig.position.copyFrom(base); if (phase === 'terre') rig.position.y += 1.75; }
  rig.computeWorldMatrix(true).invertToRef(_i); const inv = _i.clone(), a = -rig.rotation.y; B.Quaternion.RotationAxisToRef(AY, a, _q1); B.Vector3.TransformCoordinatesToRef(c.position, inv, tete.p); if (phase === 'terre') tete.p.y = OEIL; B.Vector3.TransformNormalToRef(c.getForwardRay().direction, inv, tete.f);
  for (const h of mains) { h.ok = h.bDown = false; h.src = null; } for (const s2 of f.session.inputSources) { if (s2.handedness === 'none' || !s2.gripSpace || s2.hand) continue; const h = mains[s2.handedness === 'left' ? 0 : 1]; h.src = s2; const p = f.getPose(s2.gripSpace, ref), r = f.getPose(s2.targetRaySpace, ref); if (p) { const o = p.transform.position, q = p.transform.orientation; h.p.set(o.x, o.y, o.z); B.Vector3.TransformCoordinatesToRef(h.p, inv, h.p); h.q.set(q.x, q.y, q.z, q.w); _q1.multiplyToRef(h.q, h.q); h.ok = true; } if (r) { const o = r.transform.position, m = r.transform.matrix; h.ro.set(o.x, o.y, o.z); B.Vector3.TransformCoordinatesToRef(h.ro, inv, h.ro); h.rd.set(-m[8], -m[9], -m[10]); B.Vector3.TransformNormalToRef(h.rd, inv, h.rd); const w = r.transform.orientation; h.rq = h.rq || new B.Quaternion(); h.rq.set(w.x, w.y, w.z, w.w); _q1.multiplyToRef(h.rq, h.rq); }
    const b = s2.gamepad ? s2.gamepad.buttons : [], val = i => b[i] ? b[i].value || +b[i].pressed : 0, g0 = h.sq, t0 = h.tr; h.sq = val(1) > (g0 ? 0.35 : 0.55); h.sqDown = h.sq && !g0; h.tr = val(0) > 0.5; h.trDown = h.tr && !t0; const a0 = h.a, b0 = h.b; { const x = s2.gamepad && s2.gamepad.axes; h.jx = x ? (Math.abs(x[2] || 0) > 0.2 ? x[2] : 0) : 0; } h.a = !!(b[4] && b[4].pressed); h.b = !!(b[5] && b[5].pressed); h.bDown = h.b && !b0; if (h.a && !a0) recentrer(); }
}
async function entrerVR() {
  son.init(); $('erreur').textContent = ''; try {
    if (!xr) { xr = await B.WebXRDefaultExperience.CreateAsync(scene, { disableDefaultUI: true, disableTeleportation: true, disablePointerSelection: true, disableNearInteraction: true, disableHandTracking: true, ignoreNativeCameraTransformation: true, inputOptions: { doNotLoadControllerMeshes: true, disableOnlineControllerRepository: true }, optionalFeatures: false });
      xr.baseExperience.onStateChangedObservable.add(e => {
        if (e === B.WebXRState.IN_XR) { xrOn = true; document.body.classList.add('xr'); const k = xr.baseExperience.camera; k.minZ = 0.05; k.maxZ = 900; recaler = 4; film.ranger(); etat = 'accueil'; phase = ''; vitrine(); if (ligne.on) duel.carteXR(); else menuXR(); const ses = xr.baseExperience.sessionManager.session, fr = ses.supportedFrameRates; if (fr && ses.updateTargetFrameRate) ses.updateTargetFrameRate(Array.from(fr).includes(90) ? 90 : 72).catch(() => { }); try { ses.renderState.baseLayer.fixedFoveation = 0.5; } catch (x) { } mesure.raz(); }
        else if (e === B.WebXRState.NOT_IN_XR && xrOn) { xrOn = false; lire.cacher(); lire.voir(false, 0, 9); casque.ranger(); document.body.classList.remove('xr'); scene.activeCamera = cam; rig.position.setAll(0); base.setAll(0); rig.rotation.y = 0; dits.setEnabled(false); for (const h of mains) h.ray.setEnabled(false); film.ranger(); etat = 'accueil'; phase = ''; carte(null); vitrine(); if (mode === 'duel') { ligne.tell({ k: 'la', v: false }); duel.pret = false; } drawRang(); mesure.raz(); } }); }
    await xr.baseExperience.enterXRAsync('immersive-vr', 'local-floor');
  } catch (e) { $('erreur').textContent = 'La VR n’a pas pu démarrer : ' + (e && e.message || e); }
}
let enPause = false;
/* le menu du casque, commun aux jeux Ludaro : bouton « Menu », ou B ou Y */
const pausable = () => etat === 'jeu' && ['arme', 'sonne', 'charge', 'passe', 'epreuve'].includes(phase), cartePause = () => !!courante && (courante.t === 'Pause' || courante.t === 'Duel en ligne'), rMonde = { ro: V(), rd: V() };
const casque = MenuCasque({
  scene, mains: () => mains, tete: () => xr.baseExperience.camera, pulse: vibrer, tic: () => son.clic(), sortie: 'Quitter la VR', groupe: 1, quitter: () => xr.baseExperience.exitXRAsync(), panneau: [],
  theme: { fond: C.gueules, fond2: C.sombre, texte: C.os, doux: C.doux, filet: 'rgba(243,230,198,.4)', fort: C.os, surFort: C.encre, rayon: '#f3e6c6', police: TEXTE, affiche: TITRE, graisse: 400, rond: 14 },
  monde: h => { const W = rig.getWorldMatrix(); B.Vector3.TransformCoordinatesToRef(h.ro, W, rMonde.ro); B.Vector3.TransformNormalToRef(h.rd, W, rMonde.rd); return rMonde; },
  pret: () => xrOn && !recaler && !noir.fn, discret: () => phase === 'charge', enJeu: () => pausable() && !enPause && !cartePause(), pause, auto: () => pausable() && cartePause(),
  occupee: h => !!h.tient, ou: p => B.Vector3.TransformCoordinatesToRef(_c.set(-1.05, oeil() - 0.05, -2.0), rig.getWorldMatrix(), p),
  perte: () => mode === 'duel' && ligne.on ? `Tu quittes le duel et ${duel.nom} se retrouve seul.` : etat === 'jeu' && mode === 'tournoi' && phase !== 'sacre' ? 'Ce duel sera à refaire. Ton rang dans le tournoi est gardé.' : '',
  menu: () => {
    const jeu = etat === 'jeu', p = pausable() && cartePause(), pied = aPied(), solo = pausable() && mode !== 'duel' && !pied && !tri.on, tour = mode === 'tournoi';
    return {
      titre: p ? 'Pause' : 'Menu', fort: p && { t: 'Reprendre', f: () => courante.b[0][1]() },
      infos: mode === 'duel' && p ? `${duel.nom} ne peut pas s’arrêter en plein galop, la passe continue.` : jeu && tour && riv ? `Contre ${riv.A.nom} ${riv.A.dit}, adversaire ${rang + 1} sur 5.` : jeu && mode === 'quintaine' ? 'Entraînement à la quintaine.' : pied ? `${EPREUVES[mode].nom}, contre ${EPREUVES[mode].A.nom}.` : '',
      liste: [
        solo && { t: 'Refaire la passe', f: () => { if (enPause) reprendre(); fondu(placer); } },
        solo && tour && { t: 'Recommencer le duel', sur: { t: 'Recommencer ?', x: 'Vous repartez tous les deux avec une armure neuve.', oui: 'Oui, recommencer' }, f: () => { if (enPause) reprendre(); entrer('tournoi', rang); } },
        pied && pausable() && !tri.on && !tri.enLigne && { t: 'Recommencer', f: () => { if (enPause) reprendre2(); tri.une(mode, tri.adv); } },
        jeu && mode !== 'duel' && { t: 'Menu du jeu', sur: tour && phase !== 'sacre' ? { t: 'Quitter le duel ?', x: 'Il sera à refaire. Ton rang dans le tournoi est gardé.', oui: 'Oui, quitter' } : null, f: () => { if (enPause) reprendre(); quitter(); } },
        jeu && mode === 'duel' && { t: 'Quitter le duel', sur: { t: 'Quitter le duel ?', x: `${duel.nom} se retrouvera seul.`, oui: 'Oui, quitter' }, f: () => duel.quitter() },
        memo.rang > 0 && !jeu && { t: 'Tournoi à zéro', sur: { t: 'Tout recommencer ?', x: `Tu as battu ${memo.rang === 1 ? 'un chevalier' : memo.rang + ' chevaliers'}. Le tournoi repart au premier.`, oui: 'Oui, à zéro' }, f: () => { memo.rang = 0; garder(); menuXR(); drawRang(); } },
        { t: 'Me recentrer', f: recentrer }]
    };
  }
});
function pause() { if (!pausable()) return; if (mode === 'duel') return duel.pause(); if (aPied()) return tri.pause(); if (enPause) { reprendre(); return; } enPause = true; const av = courante; carte({ t: 'Pause', b: [['Reprendre', () => { reprendre(); if (av) carte(av); }, 1], ...(tri.on ? [] : [['Réessayer la passe', () => { reprendre(); fondu(placer); }]]), ['Quitter', () => { reprendre(); quitter(); }]] }); drawRang(); }
function reprendre() { enPause = false; carte(null); if (phase === 'arme') carteArme(); drawRang(); }

/* ---------- écran ---------- */
function appliquer() { son.regler(!!cfg.son); garder(); }
function drawRang() {
  $('menu').hidden = etat !== 'accueil'; $('stop').hidden = etat !== 'jeu' || phase === 'terre' || phase === 'sacre' || phase === 'revoir' || phase === 'fin' || enPause; { const enCharge = etat === 'jeu' && !xrOn && !enPause && ['sonne', 'charge'].includes(phase) && !maChute; $('garde').hidden = !(enCharge && mode === 'tournoi' && riv && !riv.vaincu); $('ecus').hidden = !(enCharge && mode !== 'quintaine'); $('frappe').hidden = $('glisse').hidden = !(enCharge && TACTILE); if (!enCharge) $('lecon').hidden = true; } { const p = etat === 'jeu' && phase === 'epreuve' && !xrOn && !enPause && !EPREUVES[mode]?.fini; $('cmdt').hidden = !(p && mode === 'treb' && TACTILE); if (mode === 'treb') treb.hud && ($('score').hidden = !(etat === 'jeu' && phase === 'epreuve' && !xrOn)); if (!p) { $('gestes').hidden = true; tch.a = tch.t = tch.gx = 0; } else if (mode === 'epee') $('gestes').hidden = epee.et2 !== 'choix'; }
  $('v-duel').hidden = !vueDuel || dansReglages; $('v-accueil').hidden = dansReglages || vueDuel || vueEpr; $('v-epr').hidden = dansReglages || vueDuel || !vueEpr; $('v-regl').hidden = !dansReglages; $('arriere').hidden = !(dansReglages || vueDuel || vueEpr); $('titre').textContent = dansReglages ? 'Réglages' : vueDuel ? 'À deux' : vueEpr ? 'Épreuves' : 'Triathlon médiéval'; $('m-tri').textContent = memo.tri ? `à reprendre, il reste ${memo.tri.n === 1 ? 'l’épée et la joute' : 'la joute'}` : 'trébuchet, épée et joute, un seul classement'; $('b-neuf').hidden = !memo.tri; for (const [k, v2] of [['treb', 'abats ses tours, abrite-toi'], ['epee', 'trois gestes tracés en secret']]) { const n = memo[k + 'N'] | 0; $('m-' + k).textContent = n ? `prochain adversaire, ${RIVAUX[n].nom} ${RIVAUX[n].dit}` : v2; }
  $('sous').textContent = dansReglages ? '' : vueEpr ? 'Une seule à la fois, avec ses propres adversaires.' : 'Comment veux-tu jouer ?'; $('m-tournoi').textContent = memo.sacre && !memo.rang ? 'la couronne est à toi, remets-la en jeu' : memo.rang ? `prochain adversaire, ${RIVAUX[memo.rang].nom} ${RIVAUX[memo.rang].dit}` : 'cinq chevaliers à désarçonner';
  $('rang').replaceChildren(...RIVAUX.map((A, i) => { const f = document.createElement('figure'), c = document.createElement('canvas'); c.width = 124; c.height = 154; ecu(c.getContext('2d'), 4, 3, 116, A); if (i < memo.rang) f.className = 'ko'; f.append(c, Object.assign(document.createElement('figcaption'), { textContent: A.nom })); return f; }));
  $('opts').replaceChildren(...Object.keys(REGL).filter(k => !REGL[k].xr && (TACTILE || !REGL[k].tactile)).map(k => { const f = document.createElement('fieldset'), d = document.createElement('div'); REGL[k].v.forEach((v, i) => { const b = Object.assign(document.createElement('button'), { type: 'button', id: `r-${k}-${i}`, textContent: v[1] }); b.setAttribute('aria-pressed', cfg[k] === v[0]); b.onclick = () => { cfg[k] = v[0]; if (k === 'esquive' && v[0] === 'pencher') ecouterInclinaison(); if (k === 'vibre') vibrerTout(1, 160); if (k === 'plein' && !v[0]) pleinEcran(false); appliquer(); drawRang(); $(b.id).focus(); }; d.append(b); }); f.append(Object.assign(document.createElement('legend'), { textContent: REGL[k].nom }), d); return f; }));
  if (vueDuel && !dansReglages) drawDuel();
}
$('b-tournoi').onclick = () => entrer('tournoi', memo.rang); $('b-quintaine').onclick = () => entrer('quintaine'); $('b-vr').onclick = entrerVR; $('b-regl').onclick = () => { dansReglages = true; drawRang(); }; $('arriere').onclick = () => { if (dansReglages) dansReglages = false; else { if (ligne.on) ligne.fini(true); ligne.close(); if (vueDuel) vueDuel = false; else vueEpr = false; } drawRang(); }; $('stop').onclick = pause;
/* un doigt glisse n'importe où pour viser ; une touche brève, ou le bouton, donne l'estoc */
const doigt = { id: null, x: 0, y: 0, t: 0, d: 0 }, pince = new Map();
const ecartPince = () => { const [a, b] = [...pince.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
toile.addEventListener('pointerdown', e => {
  son.init(); try { toile.setPointerCapture(e.pointerId); } catch (x) { }
  if (aPied()) return; if (phase === 'revoir') { pince.set(e.pointerId, { x: e.clientX, y: e.clientY }); film.tenu = 1; film.pince = pince.size === 2 ? { d: ecartPince(), e: film.ech } : null; return; }
  if (e.pointerType === 'mouse') { if (e.button === 0) frappe(); return; }
  vise.souris = null; if (doigt.id === null) Object.assign(doigt, { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), d: 0 });
});
toile.addEventListener('pointermove', e => {
  if (aPied()) return;
  if (phase === 'revoir') { const p = pince.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (film.pince) film.ech = clamp(film.pince.e * ecartPince() / Math.max(30, film.pince.d), 0.6, 3.2); else film.tourner(dx * 0.009, dy * 0.006); return; }
  if (e.pointerType === 'mouse') { const S = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2]; if (vise.souris) { vise.dx = S[0] - vise.souris[0]; vise.dy = S[1] - vise.souris[1]; } vise.souris = S; return; }
  if (e.pointerId !== doigt.id) return; const dx = e.clientX - doigt.x, dy = e.clientY - doigt.y, k = 1.9 / Math.min(innerWidth, innerHeight); doigt.x = e.clientX; doigt.y = e.clientY; doigt.d += Math.hypot(dx, dy); vise.ax += dx * k; vise.ay -= dy * k; vise.dx = dx; vise.dy = -dy; vise.bouge = T; if (doigt.d > 24) $('glisse').classList.add('vu');
});
for (const n of ['pointerup', 'pointercancel']) toile.addEventListener(n, e => { pince.delete(e.pointerId); film.pince = null; if (!pince.size) film.tenu = null; if (e.pointerId !== doigt.id) return; doigt.id = null; if (n === 'pointerup' && doigt.d < 12 && performance.now() - doigt.t < 260) frappe(); });
const frappe = () => { if (!L.bas) return baisser(); if (phase === 'charge' && L.D < 15) estoquer(); };
$('frappe').addEventListener('pointerdown', e => { e.preventDefault(); son.init(); frappe(); });
[...$('ecus').children].forEach((b, i) => b.addEventListener('pointerdown', e => { e.preventDefault(); son.init(); leverEcu(i); }));
/* l'état des commandes, à chaque image */
function commandes() {
  if (!$('ecus').hidden) [...$('ecus').children].forEach((b, i) => { const c = (i === bouc.niv ? 'on ' : '') + (i === bouc.vise ? (bouc.couvre ? 'paré ' : 'vise ') : '') + (etatEcu() === 2 ? 'nu' : ''); if (b.className !== c) { b.className = c; b.setAttribute('aria-pressed', i === bouc.niv); } });
  if (!$('frappe').hidden) { const f = $('frappe'), te = vise.te, mot = L.bas ? 'Frappe' : 'Baisse'; if (f.lastChild.textContent !== mot) f.lastChild.textContent = mot; const c = !L.bas ? (phase === 'charge' && L.D < seuil() + 1 ? 'top appel' : '') : Tj - L.te < 0.6 ? 'fait' : te < 0.06 ? 'top' : te < 1.2 ? 'pret' : ''; if (f.className !== c) f.className = c; f.firstElementChild.style.transform = `scale(${L.bas ? 1 + 0.8 * clamp(te / 1.2) : 1})`; }
}
/* la première charge se joue pas à pas : le temps s'arrête tant que le geste n'est pas fait */
const lecon = {
  n: 9, t: 0, ok: 0, debut() { $('glisse').className = memo.lecon > 2 ? 'vu' : ''; this.n = !xrOn && mode === 'tournoi' && !memo.lecon ? 0 : 9; this.t = this.ok = 0; $('lecon').hidden = true; },
  fin() { if (this.n < 9 || (memo.lecon && memo.lecon < 4)) { memo.lecon++; garder(); } this.n = 9; $('lecon').hidden = true; },
  dit(t, x) { const e = $('lecon'); if (e.dataset.t !== t) { e.dataset.t = t; e.replaceChildren(Object.assign(document.createElement('b'), { textContent: t }), x); } e.hidden = false; },
  tenir(dt) {
    if (this.n > 3 || maChute) { $('lecon').hidden = true; return false; } const D = L.D, but = bouc.vise < 0 ? 0 : bouc.vise, lieuT = ['ta tête', 'ton buste', 'ton ventre'][but]; let faire = false;
    if (this.n === 0 && D < 32) { this.dit('Baisse ta lance', TACTILE ? 'Touche « Baisse ». Plus tôt, ton bras aurait fatigué.' : 'Clique. Plus tôt, ton bras aurait fatigué.'); faire = L.bas; }
    else if (this.n === 1 && D < 29) { this.dit('Vise le rouge', TACTILE ? 'Glisse le doigt sur l’écran. Le point te montre où ta lance frappera.' : 'Bouge la souris. Le cercle te montre où ta lance frappera.'); faire = vise.vif || (vise.or && riv.garde === 'neutre'); }
    else if (this.n === 2 && D < 21) { this.dit(`Il vise ${lieuT}`, TACTILE ? `Touche « ${['Tête', 'Buste', 'Ventre'][but]} » pour y porter ton écu.` : `Porte ton écu avec les flèches haut et bas.`); faire = bouc.couvre; }
    else if (this.n === 3 && vise.te < 0.05) { this.dit('Frappe !', TACTILE ? 'Le cercle est refermé, touche le bouton.' : 'Le cercle est refermé, clique.'); faire = Tj - L.te < 1; }
    else { $('lecon').hidden = true; return false; }
    this.t += dt; this.ok = faire ? this.ok + dt : 0; if (this.ok > (this.n === 1 ? 0.35 : 0) || this.t > 14) { this.n++; this.t = this.ok = 0; $('lecon').hidden = true; son.clic(); return false; } return true;
  }
};
toile.addEventListener('contextmenu', e => e.preventDefault());
/* plein écran au premier duel, si le navigateur le permet */
function pleinEcran(on) { if (!TACTILE || xrOn || /Quest|Oculus/i.test(navigator.userAgent)) return; try { if (on && cfg.plein && !document.fullscreenElement && document.fullscreenEnabled) document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => { }); else if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => { }); } catch (e) { } }
/* esquive en penchant le téléphone : l'angle neutre est celui du début de la charge */
const incline = { vu: false, a: 0, zero: null, on: false };
function ecouterInclinaison() { if (incline.on) return; const poser = () => { incline.on = true; addEventListener('devicemotion', e => { const g = e.accelerationIncludingGravity; if (!g || g.x === null) return; const o = ((screen.orientation && screen.orientation.angle) || 0) * PI / 180, x = g.x * Math.cos(o) - g.y * Math.sin(o), y = g.x * Math.sin(o) + g.y * Math.cos(o), s2 = IOS ? -1 : 1; incline.vu = true; incline.a = Math.atan2(-x * s2, Math.max(2.5, y * s2)); }); }; const M2 = window.DeviceMotionEvent; if (M2 && M2.requestPermission) M2.requestPermission().then(r => { if (r === 'granted') poser(); }).catch(() => { }); else poser(); }
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent); if (TACTILE && cfg.esquive === 'pencher' && !IOS) ecouterInclinaison();
function pencher() { if (cfg.esquive !== 'pencher' || !incline.vu) { vise.pen = 0; return; } if (phase !== 'charge') { incline.zero = incline.a; vise.pen = 0; return; } const d = incline.a - (incline.zero || 0); vise.pen = Math.sign(d) * doux((Math.abs(d) - 0.10) / 0.28); }
/* la garde de l'adversaire, dessinée en grand : rouge = à découvert */
const NOMS = { neutre: 'En garde', haute: 'Garde haute', basse: 'Garde basse', ouverte: 'Garde ouverte' }; let gardeVue = '';
function montrerGarde() {
  if ($('garde').hidden || !riv) return; { const m = $('mire'); m.style.transform = `translate(${(92 + vise.ax * 150) / 2}px,${(47 + (2.45 - 2.12 - vise.ay) * 200) / 2}px)`; m.style.visibility = L.bas ? '' : 'hidden'; m.className = vise.vif ? 'vif' : vise.or ? 'or' : ''; } const k = riv.garde, p = riv.ch.perdu, cle = riv.A.nom + k + p.ecu + (p.cimier || 0); if (cle === gardeVue) return; gardeVue = cle; const e = $('garde').firstChild, g = e.getContext('2d'), nu = p.ecu === 2; g.clearRect(0, 0, 184, 208); g.lineJoin = 'round';
  const forme = (f, ouvert) => { g.beginPath(); f(); g.closePath(); g.fillStyle = ouvert ? '#ff3b22' : 'rgba(243,230,198,.92)'; g.fill(); g.lineWidth = 5; g.strokeStyle = C.encre; g.stroke(); };
  forme(() => { g.moveTo(42, 208); g.lineTo(34, 128); g.quadraticCurveTo(36, 96, 66, 92); g.lineTo(118, 92); g.quadraticCurveTo(148, 96, 150, 128); g.lineTo(142, 208); }, nu || k === 'haute' || k === 'ouverte'); forme(() => { g.moveTo(66, 88); g.lineTo(62, 44); g.quadraticCurveTo(64, 12, 92, 10); g.quadraticCurveTo(120, 12, 122, 44); g.lineTo(118, 88); g.quadraticCurveTo(92, 102, 66, 88); }, k === 'basse' || (nu && k !== 'haute')); g.fillStyle = C.encre; g.fillRect(68, 46, 48, 7);
  if (!nu) { const [x, y] = { neutre: [98, 96], haute: [64, 18], basse: [92, 124], ouverte: [136, 92] }[k]; g.save(); if (p.ecu === 1) { g.beginPath(); g.moveTo(x - 9, y - 9); g.lineTo(x + 90, y - 9); g.lineTo(x + 78, y + 24); g.lineTo(x + 52, y + 44); g.lineTo(x + 38, y + 38); g.lineTo(x + 14, y + 74); g.lineTo(x - 9, y + 68); g.clip(); } g.lineWidth = 9; ecuPath(g, x, y, 72, 88); g.strokeStyle = C.encre; g.stroke(); ecu(g, x, y, 72, riv.A); g.restore(); }
  $('garde').lastChild.textContent = nu ? 'Sans écu' : NOMS[k];
}
const TOUCHES = { ArrowUp: -1, ArrowDown: 1, KeyW: -1, KeyS: 1 }; // positions de Z et S, quel que soit le clavier
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.key === 'Escape' && etat === 'jeu') { pause(); return; } if (TOUCHES[e.code] && etat === 'jeu' && !aPied() && phase !== 'revoir' && !enPause) { e.preventDefault(); if (!e.repeat) leverEcu(bouc.niv + TOUCHES[e.code]); return; } if (e.key === ' ' && etat === 'jeu' && !aPied() && phase !== 'fin' && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (e.repeat) return; if (phase === 'revoir') { const b = $('carte').querySelector('.fort'); if (b) b.click(); } else if (phase === 'arme' && !enPause) mode === 'duel' ? duel.dire(true) : riv && riv.salut && courante && courante.tac ? 0 : sonner(); else vise.esq = 1; } });
addEventListener('keyup', e => { if (e.key === ' ') vise.esq = 0; }); addEventListener('blur', () => { vise.esq = 0; });
addEventListener('resize', () => engine.resize()); document.addEventListener('visibilitychange', () => { if (document.hidden && etat === 'jeu' && !xrOn && !enPause && phase !== 'arme' && !tri.enLigne) pause(); });
