/* ============================================================
   LE JEU
   ============================================================ */
const REGL = {
  force: { nom: 'Adversaires', v: [['doux', 'Cléments'], ['franc', 'Francs'], ['rude', 'Rudes']] },
  repere: { nom: 'Repère de visée', v: [[1, 'Montré'], [0, 'Caché']] },
  main: { nom: 'Main de lance', v: [['right', 'Droite'], ['left', 'Gauche']], xr: 1 },
  prise: { nom: 'Prise de la lance', v: [['tenir', 'Serrer'], ['appui', 'Un appui']], xr: 1 },
  esquive: { nom: 'Esquive', v: [['non', 'Aucune'], ['pencher', 'Pencher le téléphone']], tactile: 1 },
  plein: { nom: 'Plein écran', v: [[1, 'Oui'], [0, 'Non']], tactile: 1 },
  vibre: { nom: 'Vibrations', v: [[0, 'Sans'], [0.6, 'Douces'], [1, 'Fortes']] },
  son: { nom: 'Sons', v: [[1, 'Oui'], [0, 'Non']] },
};
const cfg = { force: 'franc', repere: 1, prise: 'tenir', main: 'right', son: 1, vibre: 1, esquive: 'non', plein: 1 }, memo = { rang: 0, sacre: 0, lecon: 0, xr: 0, treb: 0, epee: 0, trebN: 0, epeeN: 0, sacreT: 0, tri: null };
try { const s = JSON.parse(localStorage.getItem('joute') || '{}'); for (const k in REGL) if (REGL[k].v.some(v => v[0] === s[k])) cfg[k] = s[k]; memo.rang = clamp(s.rang | 0, 0, 4); memo.sacre = s.sacre | 0; memo.lecon = s.lecon | 0; memo.xr = s.xr | 0; for (const k of ['treb', 'epee', 'trebN', 'epeeN', 'sacreT']) memo[k] = s[k] | 0; { const t = s.tri; if (t && t.n > 0 && t.n < 3 && Array.isArray(t.pts) && t.pts.length === 6 && Array.isArray(t.vus)) memo.tri = { n: t.n | 0, pts: t.pts.map(x => clamp(x | 0, 0, 99)), vus: t.vus.map(x => clamp(x | 0, 0, 4)).slice(0, 3) }; } } catch (e) { }
const garder = () => { try { localStorage.setItem('joute', JSON.stringify({ ...cfg, ...memo })); } catch (e) { } };
const DUR = { doux: { e: 1.7, t: 0.75, c: 0.7 }, franc: { e: 1, t: 1, c: 1 }, rude: { e: 0.6, t: 1.25, c: 1.2 } };
/* avant chaque charge, chacun choisit sa façon de courir */
const TAC = {
  simple: { v: 7.6, a: 3.4, f: 1, e: 1, r: 1 },
  fond: { nom: 'À fond', x: 'Frappe fort, encaisse plus', v: 9.6, a: 4.4, f: 1.28, e: 1.3, r: 0.8 },
  retenue: { nom: 'En retenue', x: 'Encaisse bien, frappe moins', v: 6.4, a: 3.0, f: 0.85, e: 0.5, r: 1.3 },
  feinte: { nom: 'En feinte', x: 'Trompe une garde fermée', v: 7.6, a: 3.4, f: 0.9, e: 1, r: 1 }
}, TACR = { simple: { v: 1, c: 1 }, fonce: { v: 1.2, c: 1.3, x: 'Il trépigne, il va foncer.' }, garde: { v: 0.92, c: 0.75, x: 'Il se tasse derrière son écu, prêt à suivre ta pointe.' }, ruse: { v: 1, c: 1, x: 'Il fait danser sa lance, il prépare une ruse.' } };
let maTac = TAC.simple;
const ECART = 74, V1 = 7.6, OEIL = 2.45, MATENUE = 1.6;

let Tj = 0, etat = 'accueil', mode = 'tournoi', phase = '', tp = 0, rang = 0, passe = 0, T = 0, xrOn = false, lent = 1, lentBut = 1, s = 0, v = 0, dernier = null, vu = false;
const tete = { p: V(0, OEIL, 0), q: new B.Quaternion(), f: V(0, 0, -1) };
const maTenue = { v: MATENUE }; let maTouche = null;

/* mon cheval, mon corps, mes mains, ma lance */
const mien = new Cheval(MOI, rig, { moi: true }), jambes = new Chevalier(MOI, mien.selle, { jambes: true });
/* à l'écran on joue derrière son chevalier : il a donc un corps entier, qui tombe pour de bon */
const corps = new Chevalier(MOI, mien.selle); corps.racine.setEnabled(false); let maChute = false;
/* l'écu, dans l'autre main : 0 entier, 1 fendu, 2 brisé */
const KE = 0.88, bouc = { coups: 0, niv: 1, tc: -9, g: V(), av: V(), vl: 0, k: 1, couvre: false, vise: -1 };
const HAUTEURS = [V(0.16, 0.30, -0.05), V(0.05, 0.02, -0.02), V(0.03, -0.28, 0)], NIV = { tete: 0, coeur: 1, epaule: 1, flanc: 2, hanche: 2 };
function leverEcu(n) { n = clamp(n, 0, 2); if (n === bouc.niv || xrOn) return; bouc.niv = n; bouc.tc = Tj; son.fer(null, 0.25); }
const targe = noeud('targe', rig); targe.rotationQuaternion = new B.Quaternion(); const targes = [0, 1].map(i => porte(paveMesh(MOI, targe, KE, i)));
{ const cuir = mat('dos écu', { c: '#a9805c', t: boisTex, r: 0.85, deux: true }), sangle = mat('sangles', { c: '#2c1a10', r: 0.8 }); targes.forEach((t, i) => { const d = paveMesh(MOI, t, KE * 0.985, i); d.material = cuir; d.position.z = 0.012; const u = d.getVerticesData('uv'); for (let q = 0; q < u.length; q += 2) { const a = u[q]; u[q] = u[q + 1] * 0.3; u[q + 1] = a * 0.55; } d.setVerticesData('uv', u); for (const [x, y] of [[-0.075, 0.02], [0.060, 0.055]]) { const s = B.MeshBuilder.CreateTorus('sangle', { diameter: 0.115, thickness: 0.012, tessellation: 18 }, scene); s.material = sangle; s.parent = t; s.position.set(x * KE, y * KE, 0.040); s.rotation.z = PI / 2; s.scaling.set(1.5, 3.2, 1); if (i && fissure(x, y) < 0) s.setEnabled(false); } }); }
const etatEcu = () => mode === 'duel' ? duel.ecu : bouc.coups >= 4 ? 2 : bouc.coups >= 2 ? 1 : 0, monEcu = () => { const e = etatEcu(); targes[0].setEnabled(e === 0); targes[1].setEnabled(e === 1); if (corps.perdu.ecu !== e) corps.voirEcu(e); return e; };
const lance = new Lance(MOI, rig);
const mains = ['left', 'right'].map((c, i) => ({ cote: c, d: i ? -1 : 1, gant: porte(gant(rig, i ? -1 : 1)), av: porte(membre('avant-bras', [[0, 0.050, 0.052], [0.08, 0.054, 0.056], [0.20, 0.042, 0.044], [0.27, 0.036, 0.036]], M.acier, 12, { p: rig })), cd: porte(boule('coude', 0.10, 0.10, 0.11, M.acier, rig, 10)), ok: false, p: V(), q: new B.Quaternion(), ro: V(), rd: V(), sq: false, tr: false, tient: false, src: null, chaud: null }));
for (const h of mains) h.gant.rotationQuaternion = new B.Quaternion();
const L = { dir: V(0.10, 0.97, -0.2).normalize(), w: V(), p: V(0.42, 1.62, -0.35), arr: null, du: null, deux: 0, te: -9, pv: 0, tip: V(), prev: V(), vt: 0, calme: 1, touche: false };
const DEBOUT = V(0.10, 0.97, -0.2).normalize(), FOURREAU = V(0.42, 1.62, -0.35);

/* l'adversaire */
const face = noeud('face', monde); face.rotation.y = PI; let riv = null; const quint = new Quintaine(monde); quint.racine.setEnabled(false);
const cache = {};
function appeler(i, ami) { // le chevalier i entre en lice, ou un ami
  ramasser(); if (riv) { riv.ch.remettre(); riv.face.setEnabled(false); }
  let r = cache[i]; if (!r) { const A = ami || RIVAUX[i], f = noeud('face' + i, face), c = new Cheval(A, f), k = new Chevalier(A, c.selle), l = new Lance(A, c.selle); r = cache[i] = { A, face: f, c, ch: k, l, tip: V(), prev: V(), but: V(), err: V(), dev: V(), dir: V(0, 0.93, -0.36).normalize(), dv: V(), gd: V(), garde: 'neutre' }; c.pas = () => son.sabot(posRival(V(0, 0, 0)), 0.9); }
  r.face.setEnabled(true); r.s = 0; r.v = 0; r.tenue = r.max = r.A.tenue * DUR[cfg.force].t * ((xrOn ? [1.3, 1.6, 1.4, 1.7, 1.8] : [2.0, 2.3, 2.2, 2.3, 2.4])[i] || 1); r.vaincu = ''; r.heaume = 0; r.ch.reparer(); return riv = r;
}
const posRival = o => o.set(COULOIR, 1.2, monde.position.z + face.position.z);
mien.pas = j => { son.sabot(null, 0.42); if (xrOn) for (const h of mains) vibrer(h, (j.av ? 0.26 : 0.16) * clamp(mien.g + 0.2), 45); else if (j.av && phase === 'charge') vibrerTout(0.05, 14); };

/* repère de visée : là où la pointe croisera l'adversaire */
const mR0 = lumi('repère', '#fff6df', 0.9), mR1 = lumi('repère or', '#ffb400', 1); for (const m of [mR0, mR1]) { m.imageProcessingConfiguration = new B.ImageProcessingConfiguration(); m.backFaceCulling = false; m.disableDepthWrite = true; m.depthFunction = B.Constants.ALWAYS; }
const repere = B.MeshBuilder.CreateTorus('repère', { diameter: 1, thickness: 0.17, tessellation: 28 }, scene); repere.rotation.x = PI / 2; repere.bakeCurrentTransformIntoVertices(); repere.scaling.z = 0.1; repere.parent = rig; repere.material = mR0; repere.renderingGroupId = 1; repere.setEnabled(false);

/* le bon moment de l'estoc : un cercle se referme sur le repère */
const mR2 = lumi('repère sang', '#ff3b22', 1), mR3 = lumi('cercle', '#fff6df', 0.75); for (const m of [mR2, mR3]) { m.imageProcessingConfiguration = new B.ImageProcessingConfiguration(); m.backFaceCulling = false; m.disableDepthWrite = true; m.depthFunction = B.Constants.ALWAYS; }
const cercle = B.MeshBuilder.CreateTorus('cercle', { diameter: 1, thickness: 0.07, tessellation: 36 }, scene); cercle.rotation.x = PI / 2; cercle.bakeCurrentTransformIntoVertices(); cercle.scaling.z = 0.1; cercle.parent = rig; cercle.material = mR3; cercle.renderingGroupId = 1; cercle.setEnabled(false);
/* postures de garde : décalage de l'écu [droite, haut, avant] */
const GARDES = { neutre: [0, 0, 0], haute: [0.13, 0.27, -0.04], basse: [0.01, -0.25, 0], ouverte: [-0.27, -0.06, 0.12] };
function estoquer() { if (phase !== 'charge' || Tj - L.te < 0.8 || L.touche) return; L.te = Tj; L.w.x += hasard(-0.5, 0.5); L.w.y += hasard(-0.4, 0.6); son.estoc(); vibrerTout(0.45, 60); }
const estoc = () => { const q = Tj - L.te; return q > 1 ? [0.88, 0] : q < (xrOn ? 0.32 : TACTILE ? 0.27 : 0.21) ? [1.35, 1] : q < (xrOn ? 0.55 : 0.42) ? [1.05, 2] : [0.78, 3]; }; // [force, 0 aucun, 1 parfait, 2 un peu tôt, 3 trop tôt]
const GESTE = () => xrOn ? 'Pousse la lance vers l’avant' : TACTILE ? 'Touche « Frappe »' : 'Clique';
const DITS = ['', ' Et l’estoc est parfait.', ' Ton estoc est parti un peu tôt.', ' Ton estoc est parti bien trop tôt, le bras était déjà mou.'];
/* pièces d'armure qui volent */
const pieces = [];
function detacher(m, vx, vy, vz) { if (pieces.some(p => p.m === m)) return; m.computeWorldMatrix(true); pieces.push({ m, pere: m.parent, p: m.position.clone(), q: m.rotationQuaternion && m.rotationQuaternion.clone(), r: m.rotation.clone(), v: V(vx, vy, vz), w: V(hasard(-9, 9), hasard(-6, 6), hasard(-9, 9)), sol: false }); m.setParent(monde); m.rotationQuaternion = m.rotationQuaternion || B.Quaternion.FromEulerVector(m.rotation); }
function ramasser() { for (const p of pieces) { p.m.parent = p.pere; p.m.position.copyFrom(p.p); p.m.scaling.setAll(1); p.m.rotationQuaternion = p.q; if (!p.q) p.m.rotation.copyFrom(p.r); } pieces.length = 0; }
function volerPieces(dt) { for (const o of pieces) { if (o.sol) continue; const p = o.m.position; o.v.y -= 9.81 * dt; p.addInPlace(_w.copyFrom(o.v).scaleInPlace(dt)); B.Quaternion.RotationYawPitchRollToRef(o.w.y * dt, o.w.x * dt, o.w.z * dt, _q1); _q1.multiplyToRef(o.m.rotationQuaternion, o.m.rotationQuaternion); if (p.y < 0.10) { p.y = 0.10; if (o.v.y < -1.2) { _c.copyFrom(p); _c.z += monde.position.z; son.fer(_c, 0.7); } o.v.y *= -0.35; o.v.x *= 0.6; o.v.z *= 0.6; o.w.scaleInPlace(0.5); if (Math.abs(o.v.y) < 0.4) o.sol = true; } } }
/* abîme son armure ; renvoie ce qui s'est passé */
function abimer(z, f) {
  const c = riv.ch, m = c.m, vz = riv.v; if (z === 'ecu' && c.perdu.ecu < 2) { if (c.perdu.ecu === 0) { c.voirEcu(1); c.ecus[2].setEnabled(true); detacher(c.ecus[2], hasard(0.4, 1.4), 2.6, vz * 0.4 - 2); if (f < 1.05) return 'Son écu est fendu, le bas de son corps est à découvert.'; } c.voirEcu(2); c.ecus[1].setEnabled(true); detacher(c.ecus[1], hasard(0.5, 1.6), 3.2, vz * 0.4 - 2); return 'Son écu vole en éclats. Il n’a plus rien pour se couvrir.'; }
  if ((z === 'bras' || z === 'torse') && !c.perdu.epL) { c.perdu.epL = 1; detacher(m.epL, hasard(0.3, 1.5), 3.4, vz * 0.5 - 1.5); return 'Son épaulière a sauté.'; } return '';
}
function decoiffer(f) { // au heaume : le cimier, puis le heaume entier
  const c = riv.ch, vz = riv.v; if (!c.perdu.cimier) { c.perdu.cimier = 1; detacher(c.m.cimier, hasard(-1, 1), 4.2, vz * 0.3 - 2); } riv.heaume++; if (xrOn ? f < 1.0 && riv.heaume < 2 : riv.heaume < (rang > 2 ? 3 : 2)) return false; c.perdu.heaume = 1; c.m.visage.setEnabled(true); detacher(c.m.heaume, hasard(-1.2, 0.8), 3.6, vz * 0.4 - 3.4); return true;
}

/* éclats et poussière */
const eclats = []; { const m = mat('éclats', { c: '#d9b07a', r: 0.9 }), b = cyl('é', 0.24, 0.022, 0.002, m, monde, 4); b.setEnabled(false); for (let i = 0; i < 26; i++) { const e = b.createInstance('é' + i); e.parent = monde; e.setEnabled(false); e.rotationQuaternion = new B.Quaternion(); eclats.push({ m: e, v: V(), w: V(), t: 0 }); } }
const troncon = { m: lance.bout.clone('tronçon'), v: V(), w: V(), t: 0 }; troncon.m.parent = monde; troncon.m.setEnabled(false); troncon.m.setPivotPoint(V(0, 2.1, 0)); troncon.m.rotationQuaternion = new B.Quaternion();
function eclater(pRig, dir, vz) { // pRig : point dans le repère du cavalier
  const p = pRig.clone(); p.z -= monde.position.z; for (const e of eclats) { e.t = 2.2; e.m.setEnabled(true); e.m.position.copyFrom(p); e.m.scaling.set(hasard(0.6, 1.5), hasard(0.3, 1.5), hasard(0.6, 1.5)); e.v.set(hasard(-3.2, 3.2), hasard(0, 4.6), hasard(-3, 3) + vz * hasard(-0.6, 0.5)); e.w.set(hasard(-20, 20), hasard(-20, 20), hasard(-20, 20)); }
}
function volerBout(l, vz) { const t = troncon; t.m.material = l.bout.material; l.bout.computeWorldMatrix(true); const M2 = l.bout.getWorldMatrix().multiply(B.Matrix.Invert(monde.computeWorldMatrix(true))); const p = V(), q = new B.Quaternion(); M2.decompose(undefined, q, undefined); B.Vector3.TransformCoordinatesToRef(V(0, 0, 0), M2, p); t.m.setPivotPoint(V(0, 2.1, 0)); t.m.position.copyFrom(p); t.m.rotationQuaternion.copyFrom(q); t.v.set(hasard(-1.5, 1.5), hasard(3, 4.5), vz); t.w.set(hasard(-7, 7), hasard(-2, 2), hasard(-7, 7)); t.t = 4; t.m.setEnabled(true); }
const _q1 = new B.Quaternion();
function debris(dt) { for (const e of [...eclats, troncon]) if (e.t > 0) { e.t -= dt; e.v.y -= 9.81 * dt; const p = e.m.position; p.x += e.v.x * dt; p.y += e.v.y * dt; p.z += e.v.z * dt; const sol = e === troncon ? -1.9 : 0.02; if (e !== troncon && p.y < sol) { p.y = sol; e.v.scaleInPlace(0.3); e.v.y = Math.abs(e.v.y); e.w.scaleInPlace(0.4); } B.Quaternion.RotationYawPitchRollToRef(e.w.y * dt, e.w.x * dt, e.w.z * dt, _q1); _q1.multiplyToRef(e.m.rotationQuaternion, e.m.rotationQuaternion); if (e.t <= 0 || p.y < -2.2) { e.t = 0; e.m.setEnabled(false); } } }
const poudre = tex('poudre', 64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }); poudre.hasAlpha = true;
const pPous = noeud('p', null), emet = new B.Mesh('émetteur', scene); emet.parent = monde; pPous.dispose();
function poussiere(n, taille, vie) { const p = new B.ParticleSystem('poussière', n, scene); p.particleTexture = poudre; p.emitter = emet; p.isLocal = true; p.color1 = new B.Color4(0.86, 0.72, 0.54, 0.34); p.color2 = new B.Color4(0.76, 0.62, 0.45, 0.24); p.colorDead = new B.Color4(0.8, 0.66, 0.5, 0); p.blendMode = B.ParticleSystem.BLENDMODE_STANDARD; p.minSize = taille; p.maxSize = taille * 2; p.minLifeTime = vie * 0.6; p.maxLifeTime = vie; p.emitRate = 0; p.gravity = V(0, 0.25, 0); p.direction1 = V(-0.6, 0.3, -0.4); p.direction2 = V(0.6, 1.2, 0.4); p.minAngularSpeed = -1; p.maxAngularSpeed = 1; p.addSizeGradient(0, taille * 0.5, taille); p.addSizeGradient(1, taille * 1.7, taille * 2.6); p.ou = V(); p.large = 0.5; p.startPositionFunction = (w, pos) => { pos.set(p.ou.x + hasard(-p.large, p.large), 0.08 + Math.random() * 0.15, p.ou.z + hasard(-0.8, 0.8)); }; p.start(); return p; }
const pR = poussiere(150, 0.32, 1.3), pM = poussiere(60, 0.28, 0.9), pC = poussiere(80, 0.6, 1.8);
function souffler(p) { pC.ou.copyFrom(p); pC.manualEmitCount = 34; }

/* voile noir pour les changements de place (jamais de rotation forcée) */
const voile = boule('voile', 0.7, 0.7, 0.7, null, null, 12); voile.material = lumi('voile', '#120b08', 1); voile.material.backFaceCulling = false; voile.material.disableDepthWrite = true; voile.material.depthFunction = B.Constants.ALWAYS; voile.renderingGroupId = 3; voile.setEnabled(false); voile.isPickable = false;
const noir = { a: 0, but: 0, fn: null, eclair: 0 };
const fondu = fn => { if (noir.fn) return; noir.but = 1; noir.fn = fn; };
function voiler(dt) { if (noir.fn && noir.a >= 1) { const f = noir.fn; noir.fn = null; noir.but = 0; f(); } noir.a = clamp(noir.a + Math.sign(noir.but - noir.a) * Math.min(dt, 0.05) * 3.4); noir.eclair = Math.max(0, noir.eclair - dt * 3); const e = noir.eclair > noir.a; voile.material.alpha = e ? noir.eclair : noir.a; voile.material.emissiveColor.set(...(e ? [0.55, 0.07, 0.06] : [0.07, 0.043, 0.03])); voile.setEnabled(voile.material.alpha > 0.004); voile.position.copyFrom(scene.activeCamera.globalPosition || scene.activeCamera.position); }

/* ---------- déroulé ---------- */
/* Au casque, une vibration en remplace une autre : le petit coup de sabot coupait celui du choc.
   On garde donc toutes les secousses en cours, et on envoie la plus forte, vingt fois par seconde. */
const vibrer = (h, a, ms) => { if (!cfg.vibre) return; (h.sec = h.sec || []).push({ a: clamp(a), t: performance.now(), ms: Math.max(30, ms) }); if (h.sec.length > 12) h.sec.shift(); h.vt = 0; };
const moteur = h => { const g = h.src && h.src.gamepad; if (!g) return null; const k = g.hapticActuators && g.hapticActuators[0]; if (k && k.pulse) return (a, ms) => k.pulse(a, ms); const w = g.vibrationActuator; if (w && w.pulse) return (a, ms) => w.pulse(a, ms); return w && w.playEffect ? (a, ms) => w.playEffect('dual-rumble', { duration: ms, strongMagnitude: a, weakMagnitude: a }) : null; };
const tel = { fin: 0, a: 0 };
const vibrerTout = (a, ms) => { if (!cfg.vibre) return; if (xrOn) { for (const h of mains) vibrer(h, a, ms); return; } if (!navigator.vibrate) return; const n = performance.now(); if (n < tel.fin && a <= tel.a) return; const k = cfg.vibre, m = a >= 0.9 ? [Math.round(ms * k), 35, 70 * k, 35, 45 * k] : a >= 0.5 ? [Math.round(Math.max(45, ms) * k)] : Math.max(10, Math.round(ms * k)); try { navigator.vibrate(m); } catch (e) { } tel.a = a; tel.fin = n + (a >= 0.9 ? ms + 185 : ms); };
function secouer() { // une fois par image, casque seulement
  const n = performance.now(); for (const h of mains) { h.sec = (h.sec || []).filter(q => n - q.t < q.ms); let a = h.fond || 0; for (const q of h.sec) { const k = (n - q.t) / q.ms; a = Math.max(a, q.a * (k < 0.35 ? 1 : 1 - (k - 0.35) / 0.65)); } h.fond = 0; if (!h.ok || n - (h.vt || 0) < 45) continue; a = clamp(a * cfg.vibre); if (a < 0.04) continue; h.vt = n; const m = moteur(h); if (m) try { const r = m(a, 70); if (r && r.catch) r.catch(() => { }); } catch (e) { } }
}
function entrer(m, i = 0) { son.init(); pleinEcran(true); fondu(() => { film.ranger(); if (aTerre) remonter(); ambiancer(m === 'quintaine' ? 'jour' : RIVAUX[i].amb); mode = m; etat = 'jeu'; rang = i; passe = 0; dernier = null; maTenue.v = MATENUE; bouc.coups = 0; mien.racine.setEnabled(true); lance.racine.setEnabled(true); quint.racine.setEnabled(m === 'quintaine'); vu = false; if (m === 'quintaine') { if (riv) riv.face.setEnabled(false); riv = null; } else appeler(i); placer(); }); }
function placer() { // chacun à son bout de lice
  taire(); lance.racine.setEnabled(true); film.vider(); L.te = -9; L.pv = 0; monEcu();
  maTac = TAC.simple; L.bas = false; L.tb = 0; L.cue = 0; L.las = 0; L.clac = 0; L.tj = Tj; if (riv) { riv.salut = mode === 'tournoi'; riv.ecarte = false; riv.frot = 1; choisirTactique(); }
  s = v = 0; phase = 'arme'; tp = 0; lent = lentBut = 1; L.touche = false; L.coup = null; lance.reparer(); L.w.setAll(0); L.dir.copyFrom(DEBOUT); L.p.copyFrom(FOURREAU); for (const h of mains) h.tient = false; L.arr = null; L.du = null; bouc.niv = 1; bouc.tc = -9; maChute = false; corps.remettre(); mien.racine.setEnabled(true); rig.position.y = base.y; pM.reset(); pR.reset(); troncon.t = 0; troncon.m.setEnabled(false); foule.but = 0.14; vise.ax = 0.22; vise.ay = -0.05; vise.bouge = -9;
  monde.position.z = 0; quint.racine.position.set(COULOIR, 0, -46); if (riv) { riv.ch.remettre(); riv.l.reparer(); riv.l.racine.setEnabled(true); riv.l.racine.parent = riv.c.selle; riv.s = riv.v = 0; riv.dev.setAll(0); riv.dv.setAll(0); riv.touche = false; riv.dir.set(0.05, 0.95, -0.3).normalize(); const D = DUR[cfg.force], a = Math.random() * TAU, r = Math.sqrt(Math.random()) * riv.A.ecart * D.e * 1.5; riv.err.set(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.4, 0); riv.garde = 'neutre'; riv.gd.setAll(0); { const G = riv.A.gardes; riv.g1 = G[Math.floor(Math.random() * G.length)]; if (riv.tac === 'garde') riv.g1 = 'neutre'; else if (riv.A.memoire && riv.mem) riv.g1 = riv.mem === 'heaume' ? 'haute' : 'neutre'; riv.verrou = 0; riv.lu = 0; L.accroc = 0; riv.g2 = riv.tac === 'ruse' ? G.filter(g => g !== riv.g1)[Math.floor(Math.random() * (G.length - 1))] : ''; } if (mode !== 'duel') choisirCibles(); else riv.m1 = riv.m2 = ''; riv.sens = Math.random() < 0.5 ? -1 : 1; riv.ch.regard = null; face.position.set(COULOIR, 0, riv.salut ? -8.5 : -ECART); }
  L.lp = L.zp = undefined; if (riv) { riv.lp = riv.tz = undefined; riv.pl = 0; riv.but.y = 0; riv.pare = 0; } maTouche = null;
  carteArme();
}
const genre = t => riv && riv.A.elle ? t.replace(/\bIl\b/g, 'Elle').replace(/\bil\b/g, 'elle').replace(/prêt\b/g, 'prête').replace('serait brisé ', 'serait brisée ').replace('aurait trompé', 'aurait trompée') : t;
function choisirTactique() { // chacun ses habitudes ; le champion ment parfois sur les siennes
  const T3 = riv.A.tac || { fonce: 1 }; let q = Math.random() * Object.values(T3).reduce((a, b) => a + b, 0); riv.tac = 'fonce'; for (const k in T3) { q -= T3[k]; if (q <= 0) { riv.tac = k; break; } }
  if (mode !== 'tournoi') riv.tac = 'simple'; else if (riv.A.contre && riv.vuTac && Math.random() < 0.65) riv.tac = { fond: 'fonce', retenue: 'garde', feinte: 'ruse', simple: 'fonce' }[riv.vuTac]; if (mode === 'tournoi' && (xrOn ? !memo.xr : !memo.lecon) && !passe && !rang) riv.tac = 'simple'; riv.montre = riv.A.ment && Math.random() < 0.3 ? ['fonce', 'garde', 'ruse'].filter(k => k !== riv.tac)[Math.floor(Math.random() * 2)] : riv.tac;
}
function choisir(k) { // la tactique est prise : chacun gagne son bout de lice
  if (noir.fn || !riv || !riv.salut) return; maTac = TAC[k]; riv.vuTac = k; if (k === 'fond' && riv.tac === 'ruse') { riv.garder = true; riv.g2 = ''; } fondu(() => { riv.salut = false; face.position.z = -ECART; xrOn ? carteArme() : sonner(); });
}
function sonner() { if (riv && riv.salut) return choisir('simple'); phase = 'sonne'; tp = 0; carte(null); lecon.debut(); lire.debut(); son.appel(); foule.but = 0.6; }
const tenues = () => [['Toi', maTenue.v / MATENUE], [riv.A.nom, riv.tenue / riv.max]];
function carteArme() {
  if (mode === 'duel') return duel.carte();
  const q = mode === 'quintaine', d = dernier, geste = xrOn ? `Serre la lance de la main ${cfg.main === 'left' ? 'gauche' : 'droite'}, ton cheval partira tout seul. ` + (q || memo.xr ? '' : 'L’écu est à ton autre bras. Le jeu te guide pendant la première charge.') : !q && !memo.lecon ? 'Le jeu te guide pendant la première charge.' : q ? (TACTILE ? 'Glisse le doigt pour viser, puis touche « Frappe ».' : 'La souris vise, un clic frappe.') : '';
  if (q) carte({ t: d ? d.t : 'La quintaine', x: (d ? d.x + ' ' : 'L’écu pivote, le sac de sable revient. Garde la pointe au centre. ' + (TACTILE && !xrOn ? '' : 'Donne l’estoc quand le cercle se referme. ')) + (d ? '' : geste), j: d && d.f ? [['Ton coup', clamp(d.f / 1.2)]] : null, b: [[d ? 'Recommencer' : 'Charger', sonner, 1], [xrOn ? 'Tournoi' : 'Quitter', xrOn ? () => entrer('tournoi', memo.rang) : quitter]], lance: 1 });
  else if (!riv.salut) carte({ t: maTac.nom || 'En selle', x: geste.trim(), a: riv.A, b: [['Charger', sonner, 1]], lance: 1 });
  else { const A = riv.A, k = monEcu(), base2 = riv.tac === 'simple', indice = base2 ? '' : rang < 2 ? genre(TACR[riv.montre].x) : 'Observe-le bien avant de choisir.'; if (base2) { carte({ t: A.nom + ' ' + A.dit, x: A.aide + ' Le jeu te guide pendant la première charge.', a: A, b: [['Charger', () => choisir('simple'), 1]], cote: 1 }); return; }
    carte({ t: A.nom + ' ' + A.dit, x: (d ? '' : (A.cond ? A.cond + ' ' : '') + A.aide + ' ') + indice + (k === 2 ? ' Ton écu est en morceaux.' : k === 1 ? ' Ton écu est fendu.' : ''), a: A, j: passe ? tenues() : null, cote: 1, tac: 1, b: ['fond', 'retenue', 'feinte'].map(k2 => [TAC[k2].nom, () => choisir(k2), 1, TAC[k2].x]) }); return; carte({ t: d ? d.t : A.nom + ' ' + A.dit, x: d ? d.x + (k === 2 ? ' Ton écu est en morceaux.' : k === 1 ? ' Ton écu est fendu.' : '') : (A.cond ? A.cond + ' ' : '') + A.aide + ' ' + geste, a: A, j: passe ? tenues() : null, b: [[passe ? 'Charger encore' : 'Charger', sonner, 1]], lance: 1 }); }
}
function finPasse() { // après le croisement
  const q = mode === 'quintaine'; if (q) { fondu(placer); return; } if (mode === 'duel') return duel.finir();
  if (maTenue.v <= 0) return; passe++; fondu(film.n > 20 ? revoir : riv.vaincu ? suivant : placer);
}
function suivant() { if (tri.on) { phase = 'fin'; tri.fini(true, maTenue.v > MATENUE * 0.7, ''); return; } film.ranger(); if (rang === 4) { memo.sacre++; memo.rang = 0; garder(); sacre(); return; } rang++; memo.rang = rang; garder(); passe = 0; dernier = null; maTenue.v = MATENUE; bouc.coups = 0; ambiancer(RIVAUX[rang].amb); appeler(rang); placer(); drawRang(); }
/* après chaque passe : les deux coups rejoués, avec ce que chacun a donné */
const COTES = ['à la tête', 'au buste', 'au ventre'], PARADE = ['Monte l’écu sur « Tête »', 'Garde l’écu sur « Buste »', 'Descends l’écu sur « Ventre »'];
function bilan() {
  const a = L.coup, m = maTouche, o = film.moi || {}, fini = riv.vaincu, moi = !a ? ['Dans le vide', 0] : a[0] === 'cheval' ? ['Sur le cheval, coup interdit', 0] : a[0] === 'glisse' ? ['Glisse sans pousser', 0] : [fini === 'heaume' ? 'Lui arrache le heaume' : fini ? 'Le jette à terre' : { ecu: 'Sur son écu', heaume: 'Au heaume', torse: 'En pleine poitrine', bras: 'Au bras', jambe: 'À la cuisse' }[a[0]], a[0] === 'ecu' && !fini ? 1 : 2], lui = !m ? [fini ? 'N’a pas eu le temps' : 'Dans le vide', 2] : m.z === 'ecu' ? [m.f2 && !m.e ? 'Ton écu l’arrête, mais tu es ébranlé' : m.b ? 'Se brise sur ton écu, il vacille' : m.e === 2 ? 'Ton écu l’arrête et se brise' : m.e ? 'Ton écu l’arrête et se fend' : 'Ton écu l’arrête', 2] : m.z === 'devie' ? ['Déviée, il vacille', 2] : m.z === 'rien' ? [m.p ? 'Tu l’écartes de ta lance' : 'Esquivée', 2] : ['Te touche ' + (xrOn ? m.ou : COTES[m.n]), 0];
  let x = ''; if (m && m.f && !(fini && maTenue.v > 0)) x = xrOn ? 'Porte l’écu sur la forme rouge avant le choc.' : etatEcu() === 2 && !m.e ? 'Ton écu est brisé, fais-le tomber avant qu’il ne te touche encore.' : PARADE[m.n] + ' quand il vise là.'; else if (fini) x = ''; else if (!a) x = dernier ? dernier.x : ''; else if (a[0] === 'ecu' && o.rouge) x = o.rouge; else if (a[0] !== 'cheval' && o.es !== 1) x = o.es ? 'Tu as frappé trop tôt. Attends que le cercle se referme.' : GESTE() + ' quand le cercle se referme, le coup sera bien plus fort.'; else if (a[0] === 'cheval') x = 'Vise plus haut.'; else if (riv.tenue / riv.max < 0.35) x = `${riv.A.nom} ne tient plus que par les étriers.`;
  const G2 = riv.A, gd = riv.tac, cle = G2.roc && !fini && a && a[0] === 'ecu' && riv.ch.perdu.ecu < 2 ? 'Son écu s’abîme. Frappe-le encore, son armure ne tiendra plus.' : o.roc && !fini ? 'Son armure tient bon. Brise d’abord son écu, le corps viendra après.' : !a && G2.lit && riv.lu === 1 ? 'Elle a vu ta lance trop tôt. Baisse-la plus tard, elle n’aura pas le temps de se coucher.' : L.fat > 0.3 && (!a || a[1] < 0.6) ? 'Ton bras a fatigué. Garde la lance levée plus longtemps.' : o.feinte ? 'Ta feinte a ouvert sa garde.' : m && m.b ? 'Il fonçait, ta retenue l’a fait se briser sur ton écu.' : gd === 'garde' && a && a[0] === 'ecu' && maTac !== TAC.feinte ? (o.recul ? 'Tu t’es cogné à fond contre son écu fermé. ' : 'Son écu suivait ta pointe. ') + 'Une feinte l’aurait trompé.' : G2.memoire && a && a[0] === 'ecu' && passe > 1 ? 'Il protège l’endroit que tu as touché à la passe d’avant. Change de cible.' : gd === 'fonce' && m && (m.f || m.f2) && maTac !== TAC.retenue ? 'Il fonçait. En retenue, avec l’écu en place, il se serait brisé sur toi.' : gd === 'ruse' && m && m.f && maTac !== TAC.fond ? 'Il a changé de cible au dernier moment. À fond, il n’en aurait pas eu le temps.' : ''; if (cle && !(fini && !o.feinte && !(m && m.b))) x = genre(cle);
  if (a && a[0] !== 'cheval' && a[0] !== 'glisse' && o.es === 1) moi[0] += ', estoc parfait'; return { moi, lui, x };
}
function revoir() {
  const perdu = maTenue.v <= 0, B3 = bilan(); taire(); lecon.fin(); lire.fin(); phase = 'revoir'; tp = 0; s = v = 0; lent = lentBut = 1; noir.but = 0; monde.position.z = 0; eteindre(); repere.setEnabled(false); cercle.setEnabled(false); lance.racine.setEnabled(false); if (!xrOn) mien.racine.setEnabled(false); foule.but = perdu ? 0.7 : 0.3; film.monter(B3);
  carte({ t: perdu ? Verdict.tirer('tp', TITRES.perdu) : riv.vaincu === 'heaume' ? 'Heaume arraché' : riv.vaincu ? Verdict.tirer('tg', TITRES.gagne) : dernier && L.coup ? dernier.t.replace(' !', '') : 'Dans le vide', c: [['Ta lance', ...B3.moi], ['Sa lance', ...B3.lui]], x: B3.x, j: tenues(), temps: 1,
    b: tri.on && (perdu || riv.vaincu) ? [['Continuer', () => tri.fini(!perdu, !perdu && maTenue.v > MATENUE * 0.7, perdu ? `${riv.A.nom} t’a mis à terre.` : `${riv.A.nom} est à terre.`), 1]] : perdu ? [['Reprendre ce duel', () => entrer('tournoi', rang), 1], ['Quitter', quitter]] : riv.vaincu ? [[rang === 4 ? 'Recevoir la couronne' : 'Duel suivant', () => fondu(suivant), 1], ['Quitter', quitter]] : [['Passe suivante', () => fondu(() => { film.ranger(); placer(); }), 1], ['Quitter', quitter]] });
}
function sacre(txt) { taire(); phase = 'sacre'; tp = 0; s = v = 0; monde.position.z = 39; if (riv) { ramasser(); riv.ch.remettre(); riv.face.setEnabled(false); } lance.reparer(); foule.but = 1; son.victoire(); drawRang(); carte(txt || { t: 'Champion de la lice', x: 'Cinq chevaliers à terre. La tribune est debout, la couronne est pour toi.', b: [['Nouveau tournoi', () => entrer('tournoi', 0), 1], ['Quitter', quitter]] }); }
/* je vide les étriers : mon corps tombe pour de bon, dans le casque l'image se ferme avant */
const FINS = { // les mots changent selon le duel : dès la première charge, à bout de forces, ou entre les deux
  gagne: { normal: [n => `${n} vide les étriers`, n => `${n} roule dans le sable`, n => `${n} a perdu sa selle`, () => 'La tribune se lève'], large: [() => 'Dès la première charge', n => `${n} n’a rien vu venir`], serre: [() => 'Tu ne tenais plus que d’un étrier', () => 'Il était temps'] },
  perdu: { normal: [n => `${n} t’envoie au sol`, () => 'Le sable est dur, aujourd’hui', n => `${n} salue la tribune`], large: [n => `${n} t’a eu dès la première charge`, () => 'À peine le temps de baisser la lance'], serre: [n => `${n} ne tenait plus qu’à un fil`, () => 'Il s’en est fallu d’un coup'] },
};
const TITRES = { gagne: ['Victoire', 'Jeté à bas', 'Belle lance', 'La lice est à toi'], perdu: ['Désarçonné', 'Dans le sable', 'Selle vide'] };
const issue = (k, tenue) => { const g = !passe ? 'large' : tenue < 0.4 ? 'serre' : 'normal'; return Verdict.tirer('j' + k + g, FINS[k][g])(riv.A.nom); }; // tenue : ce qui restait au vainqueur ou au vaincu d'en face
function terre() {
  taire(); son.chute(null, 5); vibrerTout(1, 400); foule.but = 0.9; son.defaite();
  if (mode === 'duel') { phase = 'terre'; tp = 0; noir.a = 1; noir.but = 0; lent = lentBut = 1; mien.racine.setEnabled(false); lance.racine.setEnabled(false); rig.position.y = base.y + 1.75; targe.setEnabled(false); return; }
  maChute = true; tp = 0; lentBut = 0.16; eteindre(); drawRang(); if (xrOn) { noir.a = noir.but = 1; lentBut = lent = 1; poserCorps(1e-3, ecuCorps()); } corps.tomber(V(0, 0.4, -v), V(hasard(0.3, 0.9), 2.3, v + 3.2)); lance.racine.setEnabled(false); setTimeout(() => { if (son.c) son.jouer('stupeur', son.sortie, 0.9, hasard(0.95, 1.05)); }, 250); if (!xrOn) dire('Désarçonné', issue('perdu', riv.tenue / riv.max), 2.4); }
function quitter() { pleinEcran(false); if (ligne.on && tri.enLigne) ligne.tell({ k: 'la', v: false }); duel.pret = false; tri.lacher(); fondu(() => { film.ranger(); if (aTerre) remonter(); ambiancer('jour'); taire(); etat = 'accueil'; phase = ''; carte(null); if (xrOn) { menuXR(); } vitrine(); drawRang(); }); }
function vitrine() { plaqueAmi.placer(false); ambiancer('jour'); appeler(memo.sacre ? 4 : 3); riv.ch.remettre(); riv.l.reparer(); riv.s = 8; riv.dir.set(-0.42, 0.10, -0.9).normalize(); quint.racine.setEnabled(false); lent = lentBut = 1; rig.position.y = base.y; const x = xrOn; face.position.x = x ? COULOIR : 0; maChute = false; corps.remettre(); mien.racine.setEnabled(x); lance.racine.setEnabled(false); targe.setEnabled(x); s = v = 0; foule.but = 0.5; troncon.m.setEnabled(false); troncon.t = 0; }

/* ---------- la lance dans mes mains ---------- */
const vise = { ax: 0.22, ay: -0.05, bouge: -9, souris: null, esq: 0, pen: 0 }, base = V(), _t = V(), _u = V(), _w = V(), _r = V(), _c = V();
const EPD = V(), EPG = V();
/* ---------- la lance pèse et se cogne ---------- */
const baissee = () => L.dir.y < 0.50;
function baisser() { if (L.bas || !['sonne', 'charge'].includes(phase) || maChute) return; L.bas = true; L.tbas = Tj; son.estoc(); vibrerTout(0.3, 40); }
const seuil = () => riv && riv.A.lit ? 22.5 : 33; // quand la baisser ; contre qui la guette, plus tard
const REPIT = 2.3; // secondes de bras ferme
function peser(but, dt) { // baissée trop tôt, elle tremble puis tombe
  const dj = Tj - L.tj; L.tj = Tj; const course = phase === 'charge' || phase === 'sonne'; if (course && baissee() && !L.touche) L.tb += dj; else L.tb = Math.max(0, L.tb - 1.6 * dj);
  const lourd = etat === 'jeu' && riv && riv.A.lourd ? 0.8 : 1, f = clamp((L.tb - REPIT * maTac.r * lourd) / 2.4); L.fat = f; if (phase === 'charge' && !L.cue && L.D < seuil()) { L.cue = 1; if (!baissee()) { son.trompe([[523, 0, 0.20], [659, 0.16, 0.30]], 0.06);  } }
  if (!f) return; if (f > 0.25 && !L.las) { L.las = 1; dire('Ton bras fatigue', 'tu l’as baissée trop tôt', 1.5); } but.x += f * (0.045 * Math.sin(T * 21) + 0.030 * Math.sin(T * 34 + 1)); but.y += f * 0.040 * Math.sin(T * 26 + 2) - 0.24 * f * f; but.normalize(); if (xrOn) maLance().fond = Math.max(maLance().fond || 0, 0.12 + 0.38 * f * (0.6 + 0.4 * Math.sin(T * 40))); else if (Math.random() < dt * 9 * f) vibrerTout(0.10, 22);
}
/* les solides que la hampe rencontre : encolure et tête de mon cheval, barrière, sable, cavalier d'en face */
const _n = V(), _qa = V(), _qb = V(), solides = [];
function approche(p, d, t0, t1, a, b) { // point de la hampe et du solide les plus proches ; renvoie [t, distance], écart dans _n
  let k = 0, t = t0; const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, uu = ux * ux + uy * uy + uz * uz || 1, du = d.x * ux + d.y * uy + d.z * uz, wx = p.x - a.x, wy = p.y - a.y, wz = p.z - a.z, dw = d.x * wx + d.y * wy + d.z * wz, uw = ux * wx + uy * wy + uz * wz, den = uu - du * du; t = den > 1e-5 ? clamp((du * uw - uu * dw) / den, t0, t1) : t0; k = clamp((uw + t * du) / uu); t = clamp(k * du - dw, t0, t1); k = clamp((uw + t * du) / uu);
  _n.set(wx + d.x * t - ux * k, wy + d.y * t - uy * k, wz + d.z * t - uz * k); return [t, _n.length()];
}
/* au galop, l'encolure s'allonge et s'abaisse : la hampe passe au-dessus */
const encol = (i, o) => { const a = 0.30 * clamp(mien.g), c = Math.cos(a), d = Math.sin(a), y = ENC[i].y - 1.34, z = ENC[i].z + 0.56; return o.set(0, 1.34 + y * c + z * d + mien.corps.position.y, -0.56 + z * c - y * d); };
function dresser() { // une fois par image
  solides.length = 0; if (etat !== 'jeu') return; const S = (a, b, r, n) => solides.push([a, b, r, n]); if (!dresser.v) dresser.v = Array.from({ length: 12 }, () => V()); const q = dresser.v; S(encol(0, q[0]), encol(1, q[1]), 0.135, 'cheval'); S(q[1], encol(2, q[2]), 0.12, 'cheval');
  if (riv && !riv.ch.libre && !riv.vaincu) { const D = -(monde.position.z + face.position.z); if (D < 5 && D > -2.5 && !riv.salut) { const y2 = riv.c.corps.position.y, R = (o, v2) => o.set(COULOIR - v2.x, v2.y + y2, -D - v2.z), Q = riv.ch.q; S(R(q[3], Q.P), R(q[4], Q.C), 0.20, 'lui'); S(R(q[5], ENC[0]), R(q[6], ENC[1]), 0.12, 'sien'); S(R(q[7], ENC[3]), R(q[8], ENC[4]), 0.32, 'sien'); } }
}
const pousser = (nx, ny, nz, pen, t) => { const k = pen / Math.max(0.35, t); L.dir.x += nx * k; L.dir.y += ny * k; L.dir.z += nz * k; L.dir.normalize(); const w = L.w.x * nx + L.w.y * ny + L.w.z * nz; if (w < 0) { L.w.x -= nx * w * 1.3; L.w.y -= ny * w * 1.3; L.w.z -= nz * w * 1.3; return -w * t; } return 0; };
function buter() {
  const len = lance.brisee ? CASSE : LP; let qui = '', f = 0, tt = 0;
  for (const [a, b, r, n] of solides) { if ((n === 'lui' || n === 'sien') && L.touche && n === 'sien') continue; const [t, d] = approche(L.p, L.dir, 0.30, n === 'lui' || n === 'sien' ? len - 0.30 : len, a, b); if (d >= r || d < 1e-4) continue; f = Math.max(f, pousser(_n.x / d, _n.y / d, _n.z / d, r - d, t)); qui = n; tt = t; }
  { const h = 1.27, x = L.p.x + L.dir.x * len; if (L.p.x > TILT && x < TILT) { const t = (TILT - L.p.x) / L.dir.x, y = L.p.y + L.dir.y * t; if (y < h) { f = Math.max(f, pousser(0, 1, 0, h - y, t)); qui = 'bois'; tt = t; } } }
  { const y = L.p.y + L.dir.y * len; if (y < 0.05) { f = Math.max(f, pousser(0, 1, 0, 0.05 - y, len)); qui = 'sable'; tt = len; } }
  if (qui) { L.cogne = Math.max(L.cogne || 0, f + 0.02); L.contre = qui; L.tt = tt; }
}
function cogner() { // le bruit et la secousse de ce que la hampe vient de toucher
  const f = L.cogne || 0, n = L.contre; L.cogne = 0; if (!f) { L.pose = Math.max(0, (L.pose || 0) - 1); return; } const neuf = !L.pose; L.pose = 6; const h = maLance(); if (xrOn) h.fond = Math.max(h.fond || 0, 0.16 + Math.min(0.3, L.vt * 0.08)); if (!neuf && f < 0.8) return; if (Tj - (L.tc || -9) < 0.12) return; L.tc = Tj;
  _c.copyFrom(L.dir).scaleInPlace(L.tt).addInPlace(L.p); const g = clamp(0.25 + f * 0.35); if (n === 'bois' || n === 'sable') son.bois(_c, g); else son.mou(_c, g); if (xrOn) vibrer(h, 0.4 + 0.6 * g, 110); else vibrerTout(0.35, 30); if (n === 'cheval' && f > 0.9 && T - (L.peur || -9) > 2.5) { L.peur = T; mien.sursaut = 1; son.souffle(V(0, 1.7, -1.6)); }
  if (n === 'lui' && !L.touche && !L.accroc) { L.accroc = 1; riv.tenue -= 0.06; riv.ch.vr += 1.5; vibrerTout(0.7, 120); son.fer(_c, 0.9); }
}
const maLance = () => mains[xrOn && cfg.main === 'left' ? 0 : 1], monBras = () => mains[xrOn && cfg.main === 'left' ? 1 : 0];
function porterLance(dt) {
  const but = _t, main = _u; let w0 = 14, z = 0.75, n = 0; const lourd = etat === 'jeu' && riv && riv.A.lourd ? 0.70 : 1, nerf = etat === 'jeu' && riv && riv.A.nerveux ? 2.6 : 1; const g = mien.g, ph = mien.ph * TAU;
  if (xrOn) {
    const h = maLance(), peut = etat === 'jeu' && ['arme', 'sonne', 'charge', 'passe'].includes(phase); monBras().tient = false;
    if (!h.ok || !peut) h.tient = false; else { const veut = cfg.prise === 'tenir' ? h.sq : h.sqDown ? !h.tient : h.tient; if (veut && !h.tient) { _w.copyFrom(h.p).subtractInPlace(L.p); const k = clamp(B.Vector3.Dot(_w, L.dir), -0.5, 1.4); _w.subtractInPlace(_r.copyFrom(L.dir).scaleInPlace(k)); if (_w.length() < 0.7) { h.tient = true; h.pp = null; vibrer(h, 0.5, 40); } } else if (!veut) h.tient = false; }
    if (h.tient) { n = 1; L.arr = h; main.copyFrom(h.p); but.copyFrom(h.rd).normalize(); w0 = 13; z = 0.82; // elle va où pointe la main
      const q = h.pp ? ((h.p.x - h.pp.x) * L.dir.x + (h.p.y - h.pp.y) * L.dir.y + (h.p.z - h.pp.z) * (L.dir.z - 1)) / 1.9 / dt : 0; (h.pp = h.pp || V()).copyFrom(h.p); L.pv = vers(L.pv, Math.max(0, q), 38, dt); if (L.pv > 0.75 && L.D < 9) estoquer(); lire.aider(but, main, L.D, dt); }
    else { L.arr = null; main.copyFrom(FOURREAU); but.copyFrom(DEBOUT); if (cfg.main === 'left') { main.x *= -1; but.x *= -1; } w0 = 7; z = 0.9; }
  } else {
    main.set(0.27 + tete.p.x * 0.6, 1.90 + (tete.p.y - OEIL) * 0.7, -0.24); const bas = phase === 'charge' || phase === 'passe' || phase === 'sonne'; n = 1; w0 = 12.5; z = 0.80;
    if (bas && L.bas) { pointer(dt); cibleC(_r); _r.x += vise.ax - main.x; _r.y += vise.ay - main.y; but.set(_r.x, _r.y, -Math.sqrt(Math.max(1, LP * LP - _r.x * _r.x - _r.y * _r.y))).normalize(); } else but.copyFrom(DEBOUT);
    { const q = Tj - L.te, e = q > 0.75 ? 0 : q < 0.09 ? q / 0.09 : 1 - doux((q - 0.22) / 0.45); main.z -= 0.30 * e; } }
  // galop et poids : la pointe balance
  peser(but, dt); w0 *= lourd * (1 - 0.3 * L.fat); dresser(); const a = (xrOn ? 0.55 : 0.7) * g * nerf; if (nerf > 1 && phase === 'charge' && Math.random() < dt * 0.9 * (xrOn ? lent : 1)) { L.w.x += hasard(0.5, 1.1) * (Math.random() < 0.5 ? -1 : 1); L.w.y += hasard(-0.3, 0.9); mien.sursaut = 1; vibrerTout(0.5, 70); son.souffle(V(0, 1.7, -1.6)); if (Math.random() < 0.5) son.tonnerre(); } but.y += Math.sin(ph) * 0.014 * a - (lourd < 1 ? 0.026 : 0.006); but.x += Math.sin(ph * 0.5 + 1) * 0.010 * a; but.normalize();
  if (L.du && (L.touche || L.D < 2.5)) { L.w.x += L.du[0]; L.w.y += L.du[1]; L.du = null; }
  const sub = Math.max(1, Math.ceil(dt / 0.006)), h = dt / sub; for (let i = 0; i < sub; i++) { L.w.x += ((but.x - L.dir.x) * w0 * w0 - 2 * z * w0 * L.w.x) * h; L.w.y += ((but.y - L.dir.y) * w0 * w0 - 2 * z * w0 * L.w.y) * h; L.w.z += ((but.z - L.dir.z) * w0 * w0 - 2 * z * w0 * L.w.z) * h; L.dir.addInPlace(_w.copyFrom(L.w).scaleInPlace(h)); L.dir.normalize(); buter(); }
  B.Vector3.LerpToRef(L.p, main, 1 - Math.exp(-28 * dt), L.p); if (xrOn) lance.poser(L.p, L.dir); else { poserCorps(dt); _c.copyFrom(corps.q.WR); _c.y += mien.corps.position.y; lance.poser(_c, L.dir); } L.deux = n; L.prev.copyFrom(L.tip); lance.pointe(L.tip); L.vt = dt > 0 ? Math.hypot(L.tip.x - L.prev.x, L.tip.y - L.prev.y) / dt : 0; cogner(); L.calme = vers(L.calme, 1 - 0.45 * clamp(((xrOn ? lire.vs : L.vt) - 0.7) / 2.5), 9, dt);
  porterEcu(dt); mesMains();
}
/* à l'écran : le milieu de sa silhouette, et le point visé dessus */
const cibleC = o => mode === 'quintaine' ? o.set(COULOIR + quint.ecu.position.x, 2.36 + quint.ecu.position.y, 0) : o.set(COULOIR, 2.12, 0);
const ouvertures = () => { if (!riv) return []; const q = riv.ch.q, e = riv.ch.eg, dy = riv.c.corps.position.y, g = riv.garde, nu = riv.ch.perdu.ecu === 2, O = []; const pt = (p, rouge) => O.push([COULOIR - p.x, p.y + dy, rouge]); pt(q.H, g !== 'haute' || nu); { const k = g === 'haute' && !nu ? 0.28 : 0.55; pt({ x: mix(q.P.x, q.C.x, k), y: mix(q.P.y, q.C.y, k) }, nu || g === 'haute' || g === 'ouverte'); } if (!nu) pt(e, false); return O; };
function pointer(dt) {
  cibleC(_r); if (vise.souris) { const D = Math.max(3, L.D || 46), f = Math.tan(cam.fov / 2), asp = engine.getAspectRatio(cam), port = cam.fovMode === B.Camera.FOVMODE_HORIZONTAL_FIXED, tx = port ? f : f * asp, ty = port ? f / asp : f; _w.set(_r.x - cam.position.x, _r.y - cam.position.y, -D - cam.position.z); const Z = Math.max(0.5, -(_w.x * camM.m[8] + _w.y * camM.m[9] + _w.z * camM.m[10])), X = (_w.x * camM.m[0] + _w.y * camM.m[1] + _w.z * camM.m[2]) / Z, Y = (_w.x * camM.m[4] + _w.y * camM.m[5] + _w.z * camM.m[6]) / Z, k = Math.min(Z, 9); vise.ax = (vise.souris[0] * tx - X) * k; vise.ay = (vise.souris[1] * ty - Y) * k; }
  else if (T - vise.bouge > 0.10 && phase === 'charge') { let m = 0.20, b = null; for (const o of ouvertures()) { const d = Math.hypot(o[0] - _r.x - vise.ax, o[1] - _r.y - vise.ay) - (o[2] ? 0.05 : 0); if (d < m) { m = d; b = o; } } if (b) { vise.ax = vers(vise.ax, b[0] - _r.x, 5, dt); vise.ay = vers(vise.ay, b[1] - _r.y, 5, dt); } }
  vise.ax = clamp(vise.ax, -0.6, 0.65); vise.ay = clamp(vise.ay, -0.75, 0.6); vise.vit = vers(vise.vit || 0, Math.hypot(vise.ax - (vise.xx ?? vise.ax), vise.ay - (vise.yy ?? vise.ay)) / dt, 25, dt); vise.xx = vise.ax; vise.yy = vise.ay;
}
function poserCorps(dt, garde) { if (corps.libre) return; corps.pench = Math.atan2(tete.p.x, 0.72); _c.copyFrom(L.p); _c.y -= mien.corps.position.y; corps.asseoir(dt, { t: T, w: mien.ph * TAU, g: mien.g, poing: _c, dir: L.dir, garde: garde || bouc.g }); }
/* l'écu : au bras dans le casque, à trois hauteurs à l'écran */
function porterEcu(dt) {
  if (!xrOn) { targe.setEnabled(false); B.Vector3.LerpToRef(bouc.g, HAUTEURS[bouc.niv], 1 - Math.exp(-15 * dt), bouc.g); return; }
  const h = monBras(), on = (etat === 'accueil' || etat === 'jeu' && ['arme', 'sonne', 'charge', 'passe'].includes(phase)) && h.ok && !maChute; if (h.ok) { const k = 1 - Math.exp(-45 * dt); _c.copyFrom(h.rd).scaleInPlace(0.10).addInPlace(h.p); { for (const [i, r] of [[0, 0.25], [1, 0.24]]) { encol(i, _qa); encol(i + 1, _qb); _n.copyFrom(_qb).subtractInPlace(_qa); const t = clamp(B.Vector3.Dot(_w.copyFrom(_c).subtractInPlace(_qa), _n) / _n.lengthSquared()); _n.scaleInPlace(t).addInPlace(_qa); _w.copyFrom(_c).subtractInPlace(_n); const d = _w.length(); if (d < r && d > 1e-3) { _c.addInPlace(_w.scaleInPlace((r - d) / d)); h.fond = Math.max(h.fond || 0, 0.25); } } if (_c.x < TILT + 0.12 && _c.y < 1.27 + 0.28) { _c.x = TILT + 0.12; h.fond = Math.max(h.fond || 0, 0.25); } } B.Vector3.LerpToRef(targe.position, _c, k, targe.position); B.Quaternion.SlerpToRef(targe.rotationQuaternion, h.rq, k, targe.rotationQuaternion); }
  targe.setEnabled(on); _c.copyFrom(targe.position); bouc.vl = vers(bouc.vl, dt > 0 ? Math.hypot(_c.x - bouc.av.x, _c.y - bouc.av.y) / dt : 0, 30, dt); bouc.av.copyFrom(_c);
}
/* un point du repère du cavalier, vu depuis l'écu : [x, y, distance devant la surface] */
const _iq = new B.Quaternion(), _le = V();
function dansEcu(p) { _le.copyFrom(p).subtractInPlace(targe.position); B.Quaternion.InverseToRef(targe.rotationQuaternion, _iq); _le.applyRotationQuaternionInPlace(_iq); const k = KE * bouc.k, x = _le.x / k, y = _le.y / k, v = (0.31 - y) / 0.62; _le.scaleInPlace(1); const e = etatEcu(), m = 0.012 / bouc.k; return { x, y, z: _le.z - 0.62 * x * x * k, dans: e < 2 && targe.isEnabled() && v > -0.03 && v < 1.03 && Math.abs(x) < LARGE(clamp(v)) * 0.255 + m && (e === 0 || fissure(x, y) > -0.02) }; }
function mesMains() {
  EPD.set(tete.p.x * 0.85 + 0.20, tete.p.y - 0.31, tete.p.z * 0.85 + 0.06); EPG.set(tete.p.x * 0.85 - 0.20, tete.p.y - 0.31, tete.p.z * 0.85 + 0.06); const hl = maLance(), hb = monBras();
  mains.forEach((h, i) => {
    const vis = xrOn && h.ok; h.gant.setEnabled(vis); h.av.setEnabled(vis); h.cd.setEnabled(vis); if (!vis) return;
    if (h === hl && lance.racine.isEnabled() && h.tient) { _c.copyFrom(L.p); _x.copyFrom(L.dir).scaleInPlace(h.d); _z.set(-0.35 * h.d, -0.94, 0); _z.subtractInPlace(_w.copyFrom(L.dir).scaleInPlace(B.Vector3.Dot(_z, L.dir))).normalize(); B.Vector3.CrossToRef(_z, _x, _y); _y.normalize(); axes(_x, _y, _z, h.gant.rotationQuaternion); h.gant.position.copyFrom(_c).addInPlace(_w.copyFrom(_z).scaleInPlace(0.030)).subtractInPlace(_w.copyFrom(_y).scaleInPlace(0.075)); }
    else if (h === hb && targe.isEnabled()) { // le poing serre la sangle, l'avant-bras en travers de l'écu
      B.Matrix.FromQuaternionToRef(targe.rotationQuaternion, _mm); const X = B.Vector3.TransformNormal(AX, _mm), Y = B.Vector3.TransformNormal(AY, _mm), Z = B.Vector3.TransformNormal(AZ, _mm); _x.copyFrom(Y).scaleInPlace(h.d); _y.copyFrom(X).scaleInPlace(h.d * 0.94).addInPlace(_w.copyFrom(Y).scaleInPlace(0.30)).normalize(); B.Vector3.CrossToRef(_x, _y, _z); _z.normalize(); B.Vector3.CrossToRef(_y, _z, _x); axes(_x, _y, _z, h.gant.rotationQuaternion); h.gant.position.copyFrom(targe.position).addInPlace(Z.scale(0.050)).subtractInPlace(_w.copyFrom(_y).scaleInPlace(0.06)); }
    else { h.gant.position.copyFrom(h.p); const m = _mm; B.Matrix.FromQuaternionToRef(h.q, m); const X = B.Vector3.TransformNormal(AX, m), Y = B.Vector3.TransformNormal(AY, m), Z = B.Vector3.TransformNormal(AZ, m); _z.copyFrom(X).scaleInPlace(-h.d); _x.copyFrom(Z).scaleInPlace(-h.d); _y.copyFrom(Y).scaleInPlace(-1); axes(_x, _y, _z, h.gant.rotationQuaternion); h.gant.position.addInPlace(Y.scaleInPlace(0.07)); }
    const ep = i ? EPD : EPG, W = _t.copyFrom(h.gant.position); plier(ep, W, 0.31, 0.30, i ? COUDE_D : COUDE_G, _u); tendre(h.av, _u, W, ARRIERE); h.cd.position.copyFrom(_u);
  });
}
const AX = V(1, 0, 0), AY = V(0, 1, 0), AZ = V(0, 0, 1), _mm = new B.Matrix(), camM = new B.Matrix();

/* ---------- touches ---------- */
const dSeg = (p, a, b) => { const x = b.x - a.x, y = b.y - a.y, z = b.z - a.z, k = clamp(((p.x - a.x) * x + (p.y - a.y) * y + (p.z - a.z) * z) / (x * x + y * y + z * z || 1)); return Math.hypot(p.x - a.x - x * k, p.y - a.y - y * k, p.z - a.z - z * k); };
const ENC = [V(0, 1.42, -0.72), V(0, 1.90, -1.16), V(0, 1.68, -1.62), V(0, 1.22, -0.72), V(0, 1.22, 0.85)];
function zoneRival(p) { // p dans le repère de sa selle ; renvoie [zone, centrage]
  const q = riv.ch.q, e = riv.ch.eg, n = riv.ch.en; { const x = p.x - e.x, y = p.y - e.y, z = p.z - e.z, d = x * n.x + y * n.y + z * n.z; if (Math.abs(d) < 0.11) { const X = riv.ch.ex, Y = riv.ch.ey, r = Math.hypot((x - n.x * d) / 0.27, (y - n.y * d) / 0.33), k = riv.ch.perdu.ecu; if (r < 1 && (!k || (k === 1 && fissure(x * X.x + y * X.y + z * X.z, x * Y.x + y * Y.y + z * Y.z) > 0))) return ['ecu', 1 - 0.45 * Math.pow(r, 1.6)]; } }
  let d = B.Vector3.Distance(p, q.H); if (d < 0.165) return ['heaume', 1 - 0.3 * d / 0.165]; if (dSeg(p, q.P, q.C) < 0.205) return ['torse', 1]; if (Math.min(dSeg(p, q.SL, q.EL), dSeg(p, q.EL, q.WL), dSeg(p, q.SR, q.ER), dSeg(p, q.ER, q.WR)) < 0.09) return ['bras', 1]; if (Math.min(dSeg(p, q.HL, q.KL), dSeg(p, q.HR, q.KR)) < 0.10) return ['jambe', 1];
  if (dSeg(p, ENC[0], ENC[1]) < 0.115 || dSeg(p, ENC[1], ENC[2]) < 0.10 || dSeg(p, ENC[3], ENC[4]) < 0.32) return ['cheval', 1]; return null;
}
const POIDS = { ecu: 0.80, heaume: 1.25, torse: 1.3, bras: 0.5, jambe: 0.4 };
const MOTS = { ecu: ['En plein écu', 'Sur l’écu, trop au bord'], heaume: ['Au heaume !', 'Au heaume'], torse: ['En pleine poitrine', 'Au buste'], bras: ['Touché au bras', 'Touché au bras'], jambe: ['Touché à la cuisse', 'Touché à la cuisse'] };
const _i = new B.Matrix(), pa = V(), pb = V(), pc = V();
function frapper() { // ma pointe balaie la distance parcourue depuis l'image précédente
  if (L.touche || lance.brisee) return; const vrel = v + (riv ? riv.v : 0), al = Math.max(0, -L.dir.z);
  if (mode === 'quintaine') { const e = quint.ecu.position, ex = COULOIR + e.x, ey = 2.36 + e.y, ez = monde.position.z + quint.racine.position.z + e.z + 0.2, z0 = L.zp === undefined ? 9 : L.zp, z1 = L.tip.z - ez; L.zp = z1; if (z0 > 0 && z1 <= 0) { const r = Math.hypot((L.tip.x - ex) / 0.34, (L.tip.y - ey) / 0.41); L.touche = true; if (r < 1) { const c = 1 - 0.45 * Math.pow(r, 1.6), f = clamp(v / V1) * al / 0.86 * c * L.calme * (L.deux ? 1 : 0) * estoc()[0]; const es = estoc()[1]; quint.frapper(f); impact(f, 'ecu', c, L.tip); dernier = { f, t: f > 1.05 ? 'Coup de maître' : c < 0.75 ? 'Trop au bord' : L.calme < 0.8 ? 'La pointe a bougé' : 'Bien frappé', x: f > 1.05 ? 'Au centre, sans trembler, et l’estoc au bon moment. Tu es prêt pour la lice.' : c < 0.75 ? 'Le bord de l’écu dévie la lance. Vise la croix.' : L.calme < 0.8 ? 'Place la pointe tôt, puis ne corrige plus.' : es === 0 ? 'Il manque l’estoc. ' + GESTE() + ' quand le cercle se referme sur le repère.' : es > 1 ? 'Ton estoc est parti trop tôt. Attends que les deux cercles se touchent.' : 'Encore un peu plus au centre et tu feras tomber n’importe qui.' }; } else { dernier = { t: 'Dans le vide', x: L.tip.x > ex ? 'Ta pointe est passée à droite de l’écu. Croise davantage la lance vers la gauche.' : L.tip.y > ey + 0.3 ? 'Ta pointe est passée au-dessus.' : L.tip.y < ey - 0.3 ? 'Ta pointe est passée en dessous. Elle pèse, soutiens-la.' : 'Ta pointe est passée à gauche de l’écu.' }; dire('Dans le vide'); } } return; }
  riv.c.selle.computeWorldMatrix(true).invertToRef(_i); const W = rig.computeWorldMatrix(true); B.Vector3.TransformCoordinatesToRef(L.tip, W, pa); B.Vector3.TransformCoordinatesToRef(pa, _i, pa); if (!L.lp) { L.lp = pa.clone(); return; } const N = 14; let hit = null;
  if (pa.z < 0.6 && L.lp.z > -3 || true) for (let i = 1; i <= N && !hit; i++) { B.Vector3.LerpToRef(L.lp, pa, i / N, pb); if (Math.abs(pb.z) < 2.4) hit = zoneRival(pb); if (hit && hit[0] === 'cheval' && !xrOn && pb.y > 1.60) hit = null; } if (L.lp.z < -0.30 && pa.z >= -0.30) L.passe = L.tip.clone(); L.lp.copyFrom(pa); if (!hit || riv.vaincu) return;
  L.touche = true; const [z, c] = hit; L.coup = [z, 0]; riv.mem = z; if (z === 'cheval') { riv.tenue = Math.min(riv.max, riv.tenue + 0.3); lance.briser(); eclater(L.tip, L.dir, -v); son.choc(L.tip, 0.6); vibrerTout(0.8, 260); riv.c.sursaut = 1; son.souffle(L.tip); foule.but = 0; dernier = { t: 'Coup bas', x: 'Tu as touché le cheval. La foule gronde et ton adversaire se remet en selle. Lève la pointe ou croise davantage.' }; dire('Coup bas', 'le cheval est sacré'); return; }
  const [ke, es] = estoc(), rg = riv.garde; film.p1.set(L.tip.x, L.tip.y, L.tip.z - s); film.moi = { es, rouge: rg === 'haute' ? 'Son écu couvrait sa tête. Vise le buste, il était à découvert.' : rg === 'basse' ? 'Son écu était bas. Vise la tête, elle était à découvert.' : rg === 'ouverte' ? 'Son écu était écarté. Vise le buste, il était à découvert.' : '' }; const ruseOk = maTac === TAC.feinte && riv.tac === 'garde' && z !== 'ecu', roc = riv.A.roc && riv.ch.perdu.ecu < 2 && z !== 'ecu'; film.moi.feinte = ruseOk; film.moi.roc = roc; const decouvert = (z === 'torse' && (riv.garde !== 'neutre' || riv.ch.perdu.ecu === 2) ? 1.12 : 1) * maTac.f * (ruseOk ? 1.75 : 1) * (roc ? 0.35 : riv.A.roc && z !== 'ecu' ? 1.5 : 1) * (L.clac ? 0.92 : 1), f = clamp(vrel / (V1 + riv.A.v), 0, 1.1) * al / 0.86 * c * L.calme * (L.deux ? 1 : 0) * POIDS[z] * ke * decouvert * (mode === 'duel' && z === 'ecu' ? 0.6 : 1); L.coup[1] = f; if (f < 0.22) { L.coup[0] = 'glisse'; son.fer(L.tip, 0.8); vibrerTout(0.4, 50); dire('La lance glisse'); dernier = { t: 'La lance glisse', x: 'Un coup de côté ne pousse personne. Vise le centre, pointe droite et stable.' }; return; }
  const mur = riv.tac === 'garde' && z === 'ecu'; film.moi.mur = mur; if (mur && maTac === TAC.fond) { maTenue.v = Math.max(0.05, maTenue.v - 0.22); corps.vr += 3; film.moi.recul = 1; } riv.tenue -= z === 'heaume' ? f * 0.5 : mur ? f * 0.35 : f; riv.ch.vr += 7 * f; film.choc = Tj; const arrache = z === 'heaume' && !roc && decoiffer(f), trace = roc ? 'Son armure tient bon. Brise d’abord son écu.' : z === 'heaume' ? '' : f > 0.45 ? abimer(z, f) : ''; impact(f, z, c, L.tip); const net = c > 0.76, nom = riv.A.nom;
  if (!arrache && riv.tenue <= 0) riv.vaincu = 'chute'; else if (arrache) riv.vaincu = 'heaume';
  dernier = { t: MOTS[z][net ? 0 : 1], x: (z === 'heaume' && !roc ? 'Son cimier a volé et son heaume ne tient plus qu’à une sangle.' : trace || (f < 0.45 ? 'Le coup manque de force.' : '')) + (es ? DITS[es] : ' Il manquait l’estoc. ' + GESTE() + ' juste avant le choc.') + (riv.tenue / riv.max < 0.35 ? ` ${nom} ne tient plus que par les étriers.` : '') };
  if (riv.vaincu) abattre(f, arrache); else dire(MOTS[z][net ? 0 : 1], es === 1 ? 'estoc parfait' : '');
}
function abattre(f, arrache) { drawRang(); tp = 0; lentBut = lent = 0.16; foule.but = 1; vu = true; setTimeout(() => son.victoire(), 700); if (arrache) dire('Heaume arraché !', `${riv.A.nom} reconnaît sa défaite`, 2.6); else { const p = V(hasard(-0.9, -0.3), 1.7 + Math.min(1.2, f), -(riv.v + 2.2 + 2.6 * Math.min(1.2, f))); riv.ch.tomber(V(0, 0.4, riv.v), p); riv.l.racine.setEnabled(false); volerBout(riv.l, 1); dire('Désarçonné !', issue('gagne', maTenue.v / MATENUE), 2.6); } }
function impact(f, z, c, p) { if (f > 0.24) { lance.briser(); eclater(p, L.dir, -v * 0.4); volerBout(lance, -v * 0.3); } son.choc(p, clamp(0.5 + f * 0.6, 0, 1.2), z === 'heaume' || z === 'bras'); if (xrOn) { vibrer(maLance(), 1, 420 + 260 * f); vibrer(monBras(), 0.45, 220); } else vibrerTout(1, 130 + 140 * f); foule.but = clamp(0.5 + f * 0.6); L.w.x += 1.4 * f; L.w.y += 1.8 * f; if (!xrOn) secousse = 0.5 + f * 0.6; lent = Math.min(lent, 0.25); }
let secousse = 0;

/* ---------- l'adversaire ---------- */
/* les endroits de mon corps qu'il peut viser ; à l'écran, trois hauteurs seulement */
const CIBLES = { tete: [0, -0.02, 1], coeur: [0, -0.42, 0.85], epaule: [-0.21, -0.30, 0.85], flanc: [0.17, -0.52, 0.8], hanche: [-0.14, -0.70, 0.6] };
/* au casque, un peu plus haut, pour rester sous les yeux */
const CASQUE = { coeur: [0, -0.38, 0.85], hanche: [-0.06, -0.60, 0.7] };
const OU = { tete: 'au heaume', coeur: 'en pleine poitrine', epaule: 'à l’épaule', flanc: 'au flanc', hanche: 'à la hanche' };
function lieu(n, o) { const c = (xrOn && CASQUE[n]) || CIBLES[n], m = xrOn && cfg.main === 'left' ? -1 : 1; return o.set(tete.p.x * c[2] + c[0] * m, tete.p.y + c[1], tete.p.z * c[2] - 0.10); }
function choisirCibles() { const N = ['coeur', 'hanche'], pt = xrOn ? riv.A.tete : Math.max(0.3, riv.A.tete), t = () => Math.random() < pt ? 'tete' : N[Math.floor(Math.random() * N.length)]; riv.m1 = t(); if (!xrOn && !memo.lecon) riv.m1 = 'tete'; if (xrOn && !memo.xr) riv.m1 = 'coeur'; riv.m2 = ''; riv.garder = riv.tac !== 'ruse'; if (riv.A.memoire && riv.nivVu !== undefined) { const L3 = Object.keys(CIBLES).filter(n => NIV[n] !== riv.nivVu && ['tete', 'coeur', 'hanche'].includes(n)); riv.m1 = L3[Math.floor(Math.random() * L3.length)]; } riv.tete = Math.random() < riv.A.tete; }
function relancer() { // il a vu mon écu et change d'avis
  if (!xrOn) { const L3 = ['tete', 'coeur', 'hanche'].filter(n => NIV[n] !== bouc.niv); riv.m2 = NIV[riv.m1] !== bouc.niv && Math.random() < 0.5 ? riv.m1 : L3[Math.floor(Math.random() * L3.length)]; if (riv.m2 !== riv.m1) son.fer(posRival(_c), 0.35); return; }
  const p = V(), L2 = ['tete', 'coeur', 'hanche'].filter(n => n !== 'tete' || riv.A.tete > 0.3).map(n => { lieu(n, p); return [n, Math.hypot(p.x - targe.position.x, p.y - targe.position.y) + (n === 'tete' && riv.tete ? 0.25 : 0) + hasard(0, 0.22) + (n === riv.m1 ? -0.2 : 0)]; }).sort((a, b) => b[1] - a[1]); riv.m2 = L2[0][0]; son.fer(posRival(_c), 0.35); }
/* le cercle de menace : rouge à découvert, bleu quand l'écu est en place */
const mM0 = lumi('menace', '#ff3b22', 0.95), mM1 = lumi('menace couverte', '#9fd8ff', 0.95), mM2 = lumi('fil', '#ff8a70', 0.35), mM3 = lumi('fil couvert', '#bfe6ff', 0.28); for (const m of [mM0, mM1, mM2, mM3]) { m.imageProcessingConfiguration = new B.ImageProcessingConfiguration(); m.backFaceCulling = false; m.disableDepthWrite = true; } for (const m of [mM0, mM1]) m.depthFunction = B.Constants.ALWAYS;
const menace = B.MeshBuilder.CreateTorus('menace', { diameter: 1, thickness: 0.10, tessellation: 32 }, scene); menace.rotation.x = PI / 2; menace.bakeCurrentTransformIntoVertices(); menace.scaling.z = 0.1; menace.parent = rig; menace.renderingGroupId = 1; menace.rotationQuaternion = new B.Quaternion(); menace.setEnabled(false); const fil = B.MeshBuilder.CreateCylinder('fil', { height: 1, diameter: 0.012, tessellation: 6 }, scene); fil.rotation.x = PI / 2; fil.bakeCurrentTransformIntoVertices(); fil.parent = rig; fil.setEnabled(false); const _me = V();
const eteindre = () => { menace.setEnabled(false); fil.setEnabled(false); bouc.couvre = false; bouc.vise = -1; };
function menacer(tip, D) {
  const ami = mode === 'duel'; if (ami && tip && (Math.abs(tip.x - tete.p.x) > 0.75 || tip.y > tete.p.y + 0.5 || tip.y < tete.p.y - 1.15)) tip = null;
  if (!(etat === 'jeu' && phase === 'charge' && !riv.touche && !riv.vaincu && !maChute && D < (riv.A.cache ? 13 : xrOn ? 44 : 30) && D > 1.5 && tip)) return eteindre();
  const zc = xrOn ? clamp(targe.position.z - 0.06, -0.95, -0.30) : -0.42; let c; _me.set(tip.x, tip.y, zc);
  if (xrOn) { if (!ami) { lieu(riv.m2 || riv.m1, _t); const k = doux((14 - D) / 6); _me.x = mix(_t.x, tip.x, k); _me.y = mix(_t.y, tip.y, k); } bouc.vise = ami ? (_me.y > tete.p.y - 0.2 ? 0 : _me.y > tete.p.y - 0.49 ? 1 : 2) : NIV[riv.m2 || riv.m1]; const e = dansEcu(_me); c = e.dans && Math.abs(e.z) < 0.6; } else { if (!ami) { lieu(riv.m2 || riv.m1, _t); _me.x = _t.x; _me.y = _t.y; } bouc.vise = ami ? (tip.y > 2.24 ? 0 : tip.y > 1.90 ? 1 : 2) : NIV[riv.m2 || riv.m1]; c = etatEcu() < 2 && bouc.vise === bouc.niv; }
  if (c && !bouc.couvre && xrOn) vibrer(monBras(), 0.35, 25); bouc.couvre = c; if (!cfg.repere) { menace.setEnabled(false); fil.setEnabled(false); return; }
  const pr = clamp((27 - D) / 22), k = (xrOn ? 0.17 : 0.34) * mix(2.1, 1, pr) * (1 + 0.07 * Math.sin(T * 14)); menace.setEnabled(true); menace.position.copyFrom(_me); menace.scaling.set(k, k, k * 0.1); if (xrOn) { menace.setEnabled(false); lire.menace(c, D); } else B.Quaternion.FromRotationMatrixToRef(camM, menace.rotationQuaternion); menace.material = c ? mM1 : mM0; const l = Math.max(0.01, zc - tip.z), e = xrOn ? 1 : 2; fil.setEnabled(l > 0.3 && (!xrOn || D < 17)); fil.position.set(tip.x, tip.y, zc - l / 2); fil.scaling.set(e, e, l); fil.material = c ? mM3 : mM2;
}
/* avant la charge, son attitude trahit ce qu'il prépare */
function saluer(r, dt) {
  const m = r.montre; r.tell = (r.tell || 0) + dt; if (m === 'fonce') { _u.set(0.02, 0.34 + 0.16 * Math.sin(T * 5.5), -0.9).normalize(); if (r.tell > 1.7) { r.tell = 0; r.c.sursaut = 0.9; son.sabot(posRival(_c), 0.7); if (Math.random() < 0.4) son.souffle(posRival(_c)); } }
  else if (m === 'ruse') _u.set(0.62 * Math.sin(T * 2.3), 0.86, -0.32 + 0.2 * Math.cos(T * 2.3)).normalize(); else if (m === 'garde') { r.gd.x += (0.15 - r.gd.x) * 0.1; r.gd.y += (0.17 - r.gd.y) * 0.1; r.gd.z += (-0.07 - r.gd.z) * 0.1; }
}
function vivreRival(dt) {
  const r = riv, A = r.A, D = -(monde.position.z + face.position.z), k = DUR[cfg.force], c = r.ch;
  const galop = phase === 'charge' || etat === 'accueil'; const tr2 = TACR[r.tac] || TACR.simple; r.v = galop ? Math.min(A.v * tr2.v, r.v + 3.4 * tr2.v * dt) : phase === 'passe' ? (r.s < ECART - 6 ? Math.max(3.5, r.v - 1.2 * dt) : Math.max(0, r.v - 4.5 * dt)) : 0; if (etat === 'accueil') r.v = A.v; r.s += r.v * dt; r.c.vivre(dt, r.v);
  if (c.libre) { eteindre(); c.choir(dt, (p, e) => { _c.copyFrom(p); _c.z += monde.position.z; son.chute(_c, e); souffler(p); }); return; }
  // esquive et garde
  let pe = 0, gd = 0; if (phase === 'charge') { if (A.lit && !r.lu && D < 31) { r.lu = D > 23 && baissee() ? 1 : D < 21 ? 2 : 0; } if (A.esquive && D < 14 && D > -1) pe = r.sens * A.esquive * (A.lit ? r.lu === 1 ? 1.75 : 0.35 : 1.35); { let g = D < 15.5 && r.g2 ? r.g2 : D < 40 ? r.g1 : 'neutre'; if (r.tac === 'garde' && D < 30) { if (D > (maTac === TAC.feinte ? 12 : 6.5) && baissee()) { const veut = (xrOn ? lire.py : L.tip.y) - 2.27 > (r.garde === 'haute' ? -0.05 : 0.05) ? 'haute' : 'neutre'; if (veut !== r.garde && Tj - (r.tg || -9) > 0.28) { r.tg = Tj; r.verrou = veut; } } g = r.verrou || r.g1; } if (g !== r.garde && !r.vaincu) { r.garde = g; son.fer(posRival(_c), 0.5); } } } { const mou = 1 - clamp(r.tenue / r.max); if (etat === 'jeu') pe += Math.sin(T * 2.1) * 0.13 * mou * mou + mou * 0.05; } c.pench = vers(c.pench, pe, 7, dt); { const G = GARDES[r.vaincu ? 'neutre' : r.garde], k = 1 - Math.exp(-9 * dt); r.gd.x += (G[0] - r.gd.x) * k; r.gd.y += (G[1] - r.gd.y) * k; r.gd.z += (G[2] - r.gd.z) * k; }
  // où il vise : mon écu ou ma tête, avec un temps de retard
  if (phase === 'charge' && !r.m2 && D < { doux: 23, franc: 19.5, rude: 16.5 }[cfg.force] - (xrOn ? -6 : [0, 3, 4.5, 6, 7.5][rang])) { if (r.garder) r.m2 = r.m1; else relancer(); }
  { lieu(r.m2 || r.m1 || 'coeur', _c); r.zc = _c.z; r.pl = vers(r.pl || 0, tete.p.x, 3, dt); if (D > 4.3 || !r.but.y) { const kx = COULOIR - (_c.x - tete.p.x + r.pl), k7 = r.m2 && r.m2 !== r.m1 ? 7 : 12; r.but.x = vers(r.but.x, kx, k7, dt); r.but.y = r.but.y ? vers(r.but.y, _c.y, k7, dt) : _c.y; } } /* il suit mon buste avec retard, on peut l'esquiver */
  const G = _t.set(0.31, 1.95, -0.24), cp = Math.cos(c.pench), sp = Math.sin(c.pench); { const X = G.x, Y = G.y - 1.72; G.x = X * cp + Y * sp; G.y = 1.72 - X * sp + Y * cp; }
  const b0 = A.cache ? 13 : 34, bas = r.vaincu ? 0 : etat === 'accueil' ? 1 : phase === 'charge' ? doux((b0 - D) / (b0 * 0.5)) : phase === 'passe' ? doux(1 - tp / 1.2) : 0, tr = A.ecart * k.e * 0.45;
  if (etat === 'accueil') _u.set(-0.40, 0.03 + Math.sin(T * 1.7) * 0.02, -0.92).normalize(); else { const tx = r.but.x + r.err.x + r.dev.x + Math.sin(T * 5.1) * tr, ty = r.but.y + r.err.y + r.dev.y + Math.sin(T * 6.7 + 1) * tr; r.c.selle.computeWorldMatrix(true).invertToRef(_i); _c.set(COULOIR - tx, ty, r.tz === undefined ? -D + 3 : r.tz); rig.computeWorldMatrix(true); B.Vector3.TransformCoordinatesToRef(_c, rig.getWorldMatrix(), _c); B.Vector3.TransformCoordinatesToRef(_c, _i, _c); const dx = _c.x - G.x, dy = _c.y - G.y; /* son bras compense le galop */ _u.set(dx, dy, -Math.sqrt(Math.max(1, LP * LP - dx * dx - dy * dy))).normalize(); _w.set(0.03, 0.96, -0.27); B.Vector3.LerpToRef(_w, _u, bas, _u); _u.normalize(); if (r.salut) saluer(r, dt); }
  const k1 = mix(170, 760, bas), k2 = mix(20, 46, bas); r.dv.x += ((_u.x - r.dir.x) * k1 - k2 * r.dv.x) * dt; r.dv.y += ((_u.y - r.dir.y) * k1 - k2 * r.dv.y) * dt; r.dv.z += ((_u.z - r.dir.z) * k1 - k2 * r.dv.z) * dt; if (dt > 0.03) { r.dir.copyFrom(_u); r.dv.setAll(0); } else r.dir.addInPlace(_w.copyFrom(r.dv).scaleInPlace(dt)); r.dir.normalize();
  const w = r.c.ph * TAU; c.asseoir(dt, { t: T, w, g: r.c.g, poing: _r.copyFrom(G), dir: r.dir, garde: r.gd }); r.l.poser(c.q.WR, r.dir);
  // sa pointe contre moi
  if (phase !== 'charge' || r.vaincu) { menacer(null, D); return; } r.l.pointe(pa); B.Vector3.TransformCoordinatesToRef(pa, r.c.selle.computeWorldMatrix(true), pa); rig.computeWorldMatrix(true).invertToRef(_i); B.Vector3.TransformCoordinatesToRef(pa, _i, pa);
  r.tz = pa.z; parer(r, pa, D); menacer(r.l.brisee ? null : pa, D); if (r.touche || r.l.brisee) return; if (!r.lp) { r.lp = pa.clone(); r.le = dansEcu(pa).z; return; }
  let hit = null; for (let i = 1; i <= 14 && !hit; i++) { B.Vector3.LerpToRef(r.lp, pa, i / 14, pb); if (!xrOn) { hit = zoneMoi(pb); continue; } const e = dansEcu(pb); if (e.dans && r.le < 0.015 && e.z >= -0.015) hit = ['ecu', e]; r.le = e.z; if (!hit) hit = zoneMoi(pb); } r.lp.copyFrom(pa); if (!hit) return;
  r.touche = true; menacer(null, D); film.choc2 = Tj; film.p2.set(pb.x, pb.y, pb.z - s); const niv = NIV[r.m2 || r.m1]; r.nivVu = xrOn ? (targe.position.y > tete.p.y - 0.25 ? 0 : targe.position.y > tete.p.y - 0.49 ? 1 : 2) : bouc.niv; const dur = A.coup * k.c * (xrOn ? 1 : [1.1, 1.2, 1.3, 1.4, 1.5][rang]) * TACR[r.tac].c * maTac.e * r.frot, eclat = () => { r.l.briser(); eclater(pa, r.dir, r.v * 0.5); volerBout(r.l, 1); };
  if (hit[0] === 'rien') { maTouche = { z: 'rien', p: r.ecarte }; if (!L.touche && !r.ecarte) dire('Esquivé', 'sa lance passe à côté'); foule.but = 0.45; return; }
  if (hit[0] === 'ecu') { const av = etatEcu(); B.Matrix.FromQuaternionToRef(targe.rotationQuaternion, _mm); const n = B.Vector3.TransformNormal(AZ, _mm), biais = xrOn ? n.z < 0.84 || bouc.vl > 1.5 : Tj - bouc.tc < (A.cache ? 0.11 : 0.20); // n pointe vers moi quand l'écu fait face
    if (biais) { const s2 = xrOn && Math.hypot(n.x, n.y) > 0.3 ? [-n.x, -n.y] : [pb.x < tete.p.x ? -1 : 1, 0.4]; r.dev.x -= s2[0] * 0.9; r.dev.y += s2[1] * 0.7; r.tenue -= 0.16; c.vr += 1.8; son.fer(pa, 1.6); if (xrOn) vibrer(monBras(), 0.9, 240); else vibrerTout(0.6, 70); maTouche = { z: 'devie' }; if (!L.touche) dire('Dévié !', xrOn ? 'il en perd l’équilibre' : 'écu levé au dernier moment, il vacille'); foule.but = 0.7; return; }
    const belier = r.tac === 'fonce' && maTac !== TAC.retenue; bouc.coups += belier ? 2 : 1; eclat(); maTenue.v -= dur * (belier ? 0.38 : 0.20); const e = monEcu(); son.choc(pa, 0.8); if (e > av) son.choc(null, 0.7); if (xrOn) { vibrer(monBras(), 1, 420); vibrer(maLance(), 0.3, 160); } else vibrerTout(0.9, 120); if (!xrOn) secousse = 0.7; foule.but = 0.6; L.du = [hasard(0.3, 0.8), hasard(0.2, 0.7)]; maTouche = { z: 'ecu', e: e > av ? e : 0 }; if (maTac === TAC.retenue && r.tac === 'fonce') { r.tenue -= 0.45; c.vr += 4; maTouche.b = 1; } if (belier) maTouche.f2 = 1; if (maTenue.v > 0 && r.tenue <= 0 && !r.vaincu) { r.vaincu = 'chute'; dernier = { t: 'Il se brise sur toi', x: '' }; abattre(0.5, false); return; } if (maTenue.v <= 0) terre(); else if (!L.touche) dire('Paré !', e > av ? (e === 2 ? 'ton écu vole en éclats' : 'ton écu se fend') : ''); return; }
  const f = dur * hit[1] * hasard(0.80, 0.98); maTenue.v -= f; corps.vr += 6 * f; eclat(); son.choc(pa, 1, hit[0] === 'tete'); vibrerTout(1, xrOn ? 650 : 260); noir.eclair = 0.34; if (!xrOn) secousse = 1.3; L.du = xrOn ? [hasard(1.5, 3), hasard(1, 2.6)] : [hasard(0.8, 1.6), hasard(0.6, 1.4)]; foule.but = 0.8; const ou = xrOn ? OU[r.m2 || r.m1] : COTES[niv]; maTouche = { z: hit[0], f, ou, n: niv }; if (maTenue.v <= 0) terre(); else if (!L.touche) dire('Touché ' + ou, 'tu restes en selle');
}
function zoneMoi(p) { // l'écu a déjà été essayé : reste mon corps
  if (!xrOn) { if (p.z < -0.44) return null; const c = riv.m2 || riv.m1; lieu(c, pc); return Math.hypot(p.x - pc.x, p.y - pc.y) > 0.24 ? ['rien', 0] : etatEcu() < 2 && NIV[c] === bouc.niv ? ['ecu', 1] : [c === 'tete' ? 'tete' : 'buste', c === 'tete' ? 1.35 : 1]; }
  const h = tete.p; if (B.Vector3.Distance(p, h) < 0.175) return ['tete', 1.35]; pc.set(h.x * 0.9, h.y - 0.30, h.z + 0.02); if (dSeg(p, BASSIN, pc) < 0.235) return ['buste', 1]; return p.z > h.z + 0.25 ? ['rien', 0] : null; }
const BASSIN = V(0, 1.72, 0);
/* parade : un revers de ma hampe sur la sienne écarte sa pointe */
const s1 = V(), s2 = V(), d1 = V(), d2 = V();
function parer(r, tipR, D) {
  if (r.pare > 0) { r.pare -= 0.016; } if (D > 7.5 || D < 0.5 || r.touche || !L.deux) return; r.c.selle.computeWorldMatrix(true); B.Vector3.TransformCoordinatesToRef(r.l.racine.position, r.c.selle.getWorldMatrix(), s2); B.Vector3.TransformCoordinatesToRef(s2, _i, s2); s1.copyFrom(L.p); L.tip.subtractToRef(s1, d1); tipR.subtractToRef(s2, d2);
  let best = 9, bi = 0; for (let i = 3; i <= 20; i++) { pc.copyFrom(d1).scaleInPlace(i / 20).addInPlace(s1); const d = dSeg(pc, s2, tipR); if (d < best) { best = d; bi = i / 20; } } const revers = !xrOn && vise.vit > 3.4 && D < 7 && D > 2.9 && Tj - (L.tbas || -9) > 0.45; if (revers) { best = 0; bi = 0.7; } const vv = revers ? 3 : L.vt * bi;
  if (best < 0.13 && vv > 1.0 && !(r.pare > 0)) { // un revers franc : sa pointe part au large
    r.pare = 1; r.ecarte = true; let dx = L.tip.x - L.prev.x, dy = L.tip.y - L.prev.y; if (revers) { dx = vise.dx || dx; dy = vise.dy || dy; } const q = Math.hypot(dx, dy) || 1, k = clamp(vv * 0.20, 0.34, 0.80); r.dev.x -= dx / q * k; r.dev.y += dy / q * k; L.w.x -= dx / q * 1.2; L.w.y -= dy / q * 1.2; pc.copyFrom(d1).scaleInPlace(bi).addInPlace(s1); son.bois(pc, 1.2); son.fer(pc, 0.6); eclater(pc, L.dir, 1); if (xrOn) { vibrer(maLance(), 1, 260); vibrer(monBras(), 0.3, 90); } else vibrerTout(0.8, 90); dire('Lance écartée'); foule.but = 0.6; }
  else if (best < 0.085 && !L.clac) { L.clac = 1; r.frot = 0.85; pc.copyFrom(d1).scaleInPlace(bi).addInPlace(s1); son.bois(pc, 0.9); L.w.y += (L.tip.y > tipR.y ? 1 : -1) * 0.8; if (xrOn) vibrer(maLance(), 0.75, 200); else vibrerTout(0.5, 50); }
}
