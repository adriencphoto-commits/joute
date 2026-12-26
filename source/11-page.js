/* ============================================================
   PAGE ET PANNEAUX : la même carte s'affiche sur l'écran
   ou, dans le casque, sur une bannière devant l'encolure
   ============================================================ */
let courante = null, dansReglages = false;
const PX = { w: 1200, h: 800 };
const bann = B.MeshBuilder.CreatePlane('bannière', { width: 1.5, height: 1.0, sideOrientation: B.Mesh.DOUBLESIDE }, scene), annT = tex('bannière', PX.w, PX.h, g => g.clearRect(0, 0, PX.w, PX.h)), annM = tex('annonce', 1024, 256, g => g.clearRect(0, 0, 1024, 256));
const plat = (n, t) => { const m = new B.StandardMaterial(n, scene); m.disableLighting = true; m.emissiveTexture = t; m.opacityTexture = t; t.hasAlpha = true; m.fogEnabled = false; m.backFaceCulling = true; m.imageProcessingConfiguration = new B.ImageProcessingConfiguration(); return m; };
bann.material = plat('bannière', annT); bann.parent = rig; bann.position.set(0, 2.62, -2.15); bann.rotation.x = 0.08; bann.renderingGroupId = 1; bann.setEnabled(false);
const dits = B.MeshBuilder.CreatePlane('annonce', { width: 1.9, height: 0.475, sideOrientation: B.Mesh.DOUBLESIDE }, scene); dits.material = plat('annonce', annM); dits.parent = rig; dits.position.set(0, 2.95, -3.1); dits.renderingGroupId = 1; dits.setEnabled(false);
const mRayon = lumi('rayon', '#f3e6c6', 0.6); for (const h of mains) { h.ray = B.MeshBuilder.CreateCylinder('rayon', { height: 1, diameterTop: 0.002, diameterBottom: 0.006, tessellation: 6 }, scene); h.ray.bakeTransformIntoVertices(B.Matrix.Translation(0, 0.5, 0)); h.ray.material = mRayon; h.ray.parent = rig; h.ray.renderingGroupId = 1; h.ray.setEnabled(false); }

let ditH = 0, ditT = 0; const taire = () => { ditT = 0; dits.setEnabled(false); $('dit').classList.remove('on'); };
function dire(t, x = '', d = 1.7) {
  if (xrOn) { const g = annM.getContext(); g.clearRect(0, 0, 1024, 256); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; for (const [f, y, m] of [[`700 118px ${TITRE}`, x ? 92 : 128, t], [`600 50px ${TEXTE}`, 200, x]]) { g.font = f; g.strokeStyle = C.encre; g.lineWidth = 16; g.strokeText(m, 512, y); g.fillStyle = C.os; g.fillText(m, 512, y); } annM.update(); dits.setEnabled(true); ditT = d; }
  else { const e = $('dit'); e.replaceChildren(Object.assign(document.createElement('b'), { className: 'g', textContent: t }), x); e.classList.add('on'); clearTimeout(ditH); ditH = setTimeout(() => e.classList.remove('on'), d * 1000); }
}
function carte(o) {
  courante = o; if (xrOn) { bann.setEnabled(!!o); if (o) { bann.position.y = o.temps ? 3.02 : 2.62; peindre(); } return; }
  const e = $('carte'); e.hidden = !o || etat === 'accueil'; bann.setEnabled(false); if (e.hidden) return; e.replaceChildren();
  const h = document.createElement('header'); if (o.a) { const c = document.createElement('canvas'); c.width = 174; c.height = 216; ecu(c.getContext('2d'), 5, 4, 164, o.a); h.append(c); } h.append(Object.assign(document.createElement('h2'), { textContent: o.t })); e.append(h);
  if (o.x) e.append(Object.assign(document.createElement('p'), { textContent: o.x }));
  for (const [n, k] of o.j || []) { const d = Object.assign(document.createElement('div'), { className: 'jauge' }), i = document.createElement('i'); i.style.setProperty('--v', clamp(k) * 100 + '%'); d.append(n, i); e.append(d); }
  if (o.temps) { const i = Object.assign(document.createElement('input'), { type: 'range', id: 'temps', min: 0, max: 1000, value: 0 }); i.setAttribute('aria-label', 'Remonter le temps'); i.oninput = () => film.aller(i.value / 1000); e.append(i); }
  const p = Object.assign(document.createElement('div'), { className: 'pile' }); for (const [t, f, fort] of o.b || []) { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: t, className: fort ? 'fort' : '' }); b.onclick = () => { son.init(); son.clic(); f(); }; p.append(b); } e.append(p);
}
let zones = [];
function peindre() { // la carte, version casque
  const o = courante, g = annT.getContext(), W = PX.w, H = PX.h, X = 74; if (!o) return; zones = []; g.clearRect(0, 0, W, H); g.fillStyle = C.gueules; g.beginPath(); g.moveTo(10, 0); g.lineTo(W - 10, 0); g.lineTo(W - 10, H - 6); g.lineTo(W / 2, H - 46); g.lineTo(10, H - 6); g.fill(); g.strokeStyle = 'rgba(243,230,198,.4)'; g.lineWidth = 3; g.strokeRect(34, -10, W - 68, H - 64);
  let x = X, y = 112; if (o.a) { ecu(g, X, 44, 118, o.a); x += 156; } g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = C.os; let z = 104; g.font = `700 ${z}px ${TITRE}`; while (g.measureText(o.t).width > W - x - X && z > 50) g.font = `700 ${z -= 4}px ${TITRE}`; g.fillText(o.t, x, y); y = o.a ? 250 : 220;
  if (o.x) { g.font = `400 50px ${TEXTE}`; let l = ''; for (const m of o.x.split(' ')) { if (g.measureText(l + m).width > W - 2 * X) { g.fillText(l, X, y); y += 58; l = ''; } l += m + ' '; } g.fillText(l, X, y); y += 66; }
  for (const [i, [n, k]] of (o.j || []).entries()) { g.font = `600 42px ${TEXTE}`; g.fillStyle = C.os; g.fillText(n, X, y); g.fillStyle = C.sombre; g.fillRect(X + 260, y - 15, W - 2 * X - 260, 28); g.fillStyle = i ? C.or : C.os; g.fillRect(X + 260, y - 15, (W - 2 * X - 260) * clamp(k), 28); y += 58; }
  const bt = (x, y, w, h, t, f, fort, on) => { const i = zones.length, c = mains.some(m => m.chaud === i); g.fillStyle = fort || on ? (c && !on ? '#fff' : C.os) : c ? '#b52a38' : C.sombre; g.fillRect(x, y, w, h); g.fillStyle = fort || on ? C.encre : C.os; g.textAlign = 'center'; let z = 46; g.font = `600 ${z}px ${TEXTE}`; while (g.measureText(t).width > w - 24 && z > 26) g.font = `600 ${z -= 2}px ${TEXTE}`; g.fillText(t, x + w / 2, y + h / 2 + 2); g.textAlign = 'left'; zones.push({ x, y, w, h, f }); };
  if (o.r) { y = 200; for (const k in REGL) { const r = REGL[k]; g.fillStyle = C.doux; g.font = `400 42px ${TEXTE}`; g.fillText(r.nom, X, y + 42); const w = (W - 2 * X - 380) / r.v.length; r.v.forEach((v, i) => bt(X + 380 + i * w, y, w - 6, 84, v[1], () => { cfg[k] = v[0]; appliquer(); peindre(); }, 0, cfg[k] === v[0])); y += 102; } }
  const B2 = o.lance && xrOn ? [['Me recentrer', recentrer], ...o.b.slice(1), ['Quitter', quitter]].filter((b, i, a) => a.findIndex(q => q[0] === b[0]) === i) : o.b || [], n = B2.length, w = (W - 2 * X - 16 * (n - 1)) / n; B2.forEach((b, i) => bt(X + i * (w + 16), H - 196, w, 104, b[0], b[1], b[2] && !o.lance)); annT.update();
}
function menuXR() { carte({ t: 'Joute', x: memo.rang ? `Ton prochain adversaire est ${RIVAUX[memo.rang].nom} ${RIVAUX[memo.rang].dit}.` : 'Cinq chevaliers t’attendent. Lis leur garde, choisis ta cible et frappe au bon moment.', a: RIVAUX[memo.rang], b: [['Tournoi', () => entrer('tournoi', memo.rang), 1], ['Quintaine', () => entrer('quintaine')], ['Réglages', () => carte({ t: 'Réglages', r: 1, b: [['Retour', menuXR, 1], ['Me recentrer', recentrer], ['Quitter la VR', () => xr.baseExperience.exitXRAsync()]] })]] }); }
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
  const c = xr.baseExperience.camera; if (recaler && c.position.y > 0.2 && --recaler === 0) { const d = c.getForwardRay().direction, y = Math.atan2(-d.x, -d.z); rig.rotation.y = y; const co = Math.cos(y), si = Math.sin(y), dz = 0.06; base.set(c.position.x + si * dz * -1, c.position.y - OEIL, c.position.z - co * dz * -1); rig.position.copyFrom(base); if (phase === 'terre') rig.position.y += 1.75; }
  rig.computeWorldMatrix(true).invertToRef(_i); const inv = _i.clone(), a = -rig.rotation.y; B.Quaternion.RotationAxisToRef(AY, a, _q1); B.Vector3.TransformCoordinatesToRef(c.position, inv, tete.p); if (phase === 'terre') tete.p.y = OEIL; B.Vector3.TransformNormalToRef(c.getForwardRay().direction, inv, tete.f);
  for (const h of mains) { h.ok = false; h.src = null; } for (const s2 of f.session.inputSources) { if (s2.handedness === 'none' || !s2.gripSpace || s2.hand) continue; const h = mains[s2.handedness === 'left' ? 0 : 1]; h.src = s2; const p = f.getPose(s2.gripSpace, ref), r = f.getPose(s2.targetRaySpace, ref); if (p) { const o = p.transform.position, q = p.transform.orientation; h.p.set(o.x, o.y, o.z); B.Vector3.TransformCoordinatesToRef(h.p, inv, h.p); h.q.set(q.x, q.y, q.z, q.w); _q1.multiplyToRef(h.q, h.q); h.ok = true; } if (r) { const o = r.transform.position, m = r.transform.matrix; h.ro.set(o.x, o.y, o.z); B.Vector3.TransformCoordinatesToRef(h.ro, inv, h.ro); h.rd.set(-m[8], -m[9], -m[10]); B.Vector3.TransformNormalToRef(h.rd, inv, h.rd); }
    const b = s2.gamepad ? s2.gamepad.buttons : [], val = i => b[i] ? b[i].value || +b[i].pressed : 0, g0 = h.sq, t0 = h.tr; h.sq = val(1) > (g0 ? 0.35 : 0.55); h.sqDown = h.sq && !g0; h.tr = val(0) > 0.5; h.trDown = h.tr && !t0; const a0 = h.a, b0 = h.b; { const x = s2.gamepad && s2.gamepad.axes; h.jx = x ? (Math.abs(x[2] || 0) > 0.2 ? x[2] : 0) : 0; } h.a = !!(b[4] && b[4].pressed); h.b = !!(b[5] && b[5].pressed); if (h.a && !a0) recentrer(); if (h.b && !b0) pause(); }
}
async function entrerVR() {
  son.init(); $('err').textContent = ''; try {
    if (!xr) { xr = await B.WebXRDefaultExperience.CreateAsync(scene, { disableDefaultUI: true, disableTeleportation: true, disablePointerSelection: true, disableNearInteraction: true, disableHandTracking: true, ignoreNativeCameraTransformation: true, inputOptions: { doNotLoadControllerMeshes: true, disableOnlineControllerRepository: true }, optionalFeatures: false });
      xr.baseExperience.onStateChangedObservable.add(e => {
        if (e === B.WebXRState.IN_XR) { xrOn = true; document.body.classList.add('xr'); const k = xr.baseExperience.camera; k.minZ = 0.05; k.maxZ = 900; recaler = 4; film.ranger(); etat = 'accueil'; phase = ''; vitrine(); menuXR(); const ses = xr.baseExperience.sessionManager.session, fr = ses.supportedFrameRates; if (fr && ses.updateTargetFrameRate) ses.updateTargetFrameRate(Array.from(fr).includes(90) ? 90 : 72).catch(() => { }); try { ses.renderState.baseLayer.fixedFoveation = 0.5; } catch (x) { } mesure.raz(); }
        else if (e === B.WebXRState.NOT_IN_XR && xrOn) { xrOn = false; document.body.classList.remove('xr'); scene.activeCamera = cam; rig.position.setAll(0); base.setAll(0); rig.rotation.y = 0; dits.setEnabled(false); for (const h of mains) h.ray.setEnabled(false); film.ranger(); etat = 'accueil'; phase = ''; carte(null); vitrine(); drawRang(); mesure.raz(); } }); }
    await xr.baseExperience.enterXRAsync('immersive-vr', 'local-floor');
  } catch (e) { $('err').textContent = 'La VR n’a pas pu démarrer : ' + (e && e.message || e); }
}
let enPause = false;
function pause() { if (etat !== 'jeu' || !['arme', 'sonne', 'charge', 'passe'].includes(phase)) return; if (enPause) { reprendre(); return; } enPause = true; const av = courante; carte({ t: 'Pause', b: [['Reprendre', () => { reprendre(); if (av) carte(av); }, 1], ['Réessayer la passe', () => { reprendre(); fondu(placer); }], ['Quitter', () => { reprendre(); quitter(); }]] }); drawRang(); }
function reprendre() { enPause = false; carte(null); if (phase === 'arme') carteArme(); }

/* ---------- écran ---------- */
function appliquer() { son.regler(!!cfg.son); garder(); }
function drawRang() {
  $('menu').hidden = etat !== 'accueil'; $('stop').hidden = etat !== 'jeu' || phase === 'terre' || phase === 'sacre' || phase === 'revoir' || enPause; $('esq').hidden = $('est').hidden = !(etat === 'jeu' && TACTILE && ['sonne', 'charge', 'passe'].includes(phase));
  $('v-accueil').hidden = dansReglages; $('v-regl').hidden = !dansReglages; $('rang').hidden = dansReglages; $('titre').textContent = dansReglages ? 'Réglages' : 'Joute';
  $('sous').textContent = dansReglages ? '' : memo.sacre && !memo.rang ? 'La couronne est à toi. Remets-la en jeu.' : memo.rang ? `Prochain adversaire : ${RIVAUX[memo.rang].nom} ${RIVAUX[memo.rang].dit}.` : 'Une lance, une barrière, un cavalier qui arrive en face. Cinq chevaliers à désarçonner.';
  $('rang').replaceChildren(...RIVAUX.map((A, i) => { const f = document.createElement('figure'), c = document.createElement('canvas'); c.width = 124; c.height = 154; ecu(c.getContext('2d'), 4, 3, 116, A); if (i < memo.rang) f.className = 'ko'; f.append(c, Object.assign(document.createElement('figcaption'), { textContent: A.nom })); return f; }));
  $('opts').replaceChildren(...Object.keys(REGL).filter(k => !REGL[k].xr).map(k => { const f = document.createElement('fieldset'), d = document.createElement('div'); REGL[k].v.forEach((v, i) => { const b = Object.assign(document.createElement('button'), { type: 'button', id: `r-${k}-${i}`, textContent: v[1] }); b.setAttribute('aria-pressed', cfg[k] === v[0]); b.onclick = () => { cfg[k] = v[0]; appliquer(); drawRang(); $(b.id).focus(); }; d.append(b); }); f.append(Object.assign(document.createElement('legend'), { textContent: REGL[k].nom }), d); return f; }));
}
$('b-tournoi').onclick = () => entrer('tournoi', memo.rang); $('b-quintaine').onclick = () => entrer('quintaine'); $('b-vr').onclick = entrerVR; $('b-regl').onclick = () => { dansReglages = true; drawRang(); }; $('b-retour').onclick = () => { dansReglages = false; drawRang(); }; $('stop').onclick = pause;
const doigt = { id: null, x: 0, y: 0 };
toile.addEventListener('pointerdown', e => { son.init(); if (phase === 'revoir') film.tenu = e.pointerId; else if (e.pointerType === 'mouse' && e.button === 0) estoquer(); if (e.pointerType !== 'mouse' || phase === 'revoir') { doigt.id = e.pointerId; doigt.x = e.clientX; doigt.y = e.clientY; try { toile.setPointerCapture(e.pointerId); } catch (x) { } } });
toile.addEventListener('pointermove', e => { if (phase === 'revoir') { if (film.tenu === e.pointerId) { film.tourner((e.clientX - doigt.x) * 0.009, (e.clientY - doigt.y) * 0.006); doigt.x = e.clientX; doigt.y = e.clientY; } return; } if (e.pointerType === 'mouse') { vise.x = e.clientX / innerWidth * 2 - 1; vise.y = 1 - e.clientY / innerHeight * 2; } else if (e.pointerId === doigt.id) { const k = 2.6 / Math.min(innerWidth, innerHeight); vise.x = clamp(vise.x + (e.clientX - doigt.x) * k * Math.min(1, innerHeight / innerWidth * 1.2), -1, 1); vise.y = clamp(vise.y - (e.clientY - doigt.y) * k * Math.min(1, innerWidth / innerHeight * 1.2), -1, 1); doigt.x = e.clientX; doigt.y = e.clientY; } });
for (const n of ['pointerup', 'pointercancel']) toile.addEventListener(n, e => { if (e.pointerId === doigt.id) doigt.id = null; if (film.tenu === e.pointerId) film.tenu = null; });
$('est').addEventListener('pointerdown', e => { e.preventDefault(); estoquer(); });
$('esq').addEventListener('pointerdown', e => { e.preventDefault(); vise.esq = 1; }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $('esq').addEventListener(n, () => { vise.esq = 0; });
addEventListener('keydown', e => { if (e.key === 'Escape' && etat === 'jeu') { pause(); return; } if (e.key === ' ' && etat === 'jeu' && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (phase === 'arme' && !e.repeat && !enPause) sonner(); else vise.esq = 1; } }); addEventListener('keyup', e => { if (e.key === ' ') vise.esq = 0; });
addEventListener('resize', () => engine.resize()); document.addEventListener('visibilitychange', () => { if (document.hidden && etat === 'jeu' && !xrOn && !enPause && phase !== 'arme') pause(); });
