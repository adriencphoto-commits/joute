/* ============================================================
   À PIED : le socle des épreuves sans cheval (trébuchet, épée).
   Un chevalier debout, une épée, des consignes dans l'axe du
   regard, et une boucle à part qui laisse la joute tranquille.
   ============================================================ */
const AUSOL = 1.66, FWD = V(0, 0, -1), ARR = V(0, 0, 1);
const aPied = () => etat === 'jeu' && (mode === 'treb' || mode === 'epee');
const oeil = () => aPied() ? AUSOL : OEIL;

const LAME = mat('lame', { c: '#dfe3e8', m: 1, r: 0.24, env: 1.2 });
/* ---------- l'épée : 1,20 m, poignée à l'origine, lame le long de y ---------- */
class Epee {
  constructor(p) {
    this.racine = noeud('épée', p); this.racine.rotationQuaternion = new B.Quaternion(); this.dir = V(0, 1, 0);
    const l = peau('lame', [[0.10, 0.029, 0.0065], [0.55, 0.024, 0.0055], [0.90, 0.018, 0.0045], [1.00, 0.010, 0.003], [1.04, 0.001, 0.001]].map(r => ({ c: [0, r[0], 0], a: r[1], b: r[2] })), 8, { mat: LAME, p: this.racine });
    const g = [boite('quillon', 0.23, 0.020, 0.024, 0, 0.09, 0), boule('q', 0.030, 0.030, 0.030, null, null, 8), boule('q', 0.030, 0.030, 0.030, null, null, 8), boule('pommeau', 0.052, 0.046, 0.034, null, null, 12)]; g[1].position.set(-0.118, 0.09, 0); g[2].position.set(0.118, 0.09, 0); g[3].position.y = -0.165;
    const q = cyl('fusée', 0.23, 0.030, 0.027, M.cuir, this.racine, 10); q.position.y = -0.032; for (const x of [l, fondre(g, M.laiton, this.racine), q]) porte(x);
  }
  poser(p, d, plat = ARR) { this.dir.copyFrom(d); _d1.copyFrom(p).addInPlace(d); tendre(this.racine, p, _d1, plat); }
  bout(o, k = 1.02) { const p = this.racine.position, d = this.dir; return o.set(p.x + d.x * k, p.y + d.y * k, p.z + d.z * k); }
}
/* la traînée d'une lame */
class Sillage {
  constructor(c, p) { const n = this.n = 16, P = new Float32Array(n * 6), I = [], K = new Float32Array(n * 8), k = B.Color3.FromHexString(c); this.k = k; for (let i = 0; i < n - 1; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const m = this.m = new B.Mesh('sillage', scene), d = new B.VertexData(); d.positions = P; d.indices = I; d.colors = K; d.applyToMesh(m, true); m.hasVertexAlpha = true; m.parent = p; m.alwaysSelectAsActiveMesh = true; m.isPickable = false; const a = new B.StandardMaterial('sillage', scene); a.disableLighting = true; a.emissiveColor = B.Color3.White(); a.backFaceCulling = false; a.disableDepthWrite = true; a.fogEnabled = false; m.material = a; this.L = []; this.P = P; this.K = K; m.setEnabled(false); }
  noter(a, b, f) { this.L.unshift([a.x, a.y, a.z, b.x, b.y, b.z, f]); if (this.L.length > this.n) this.L.pop(); }
  vivre(dt) { for (const q of this.L) q[6] -= dt * 3.4; while (this.L.length && this.L[this.L.length - 1][6] <= 0) this.L.pop(); const on = this.L.length > 1; this.m.setEnabled(on); if (!on) return; for (let i = 0; i < this.n; i++) { const q = this.L[Math.min(i, this.L.length - 1)], a = clamp(q[6]) * (1 - i / this.n); this.P.set(q.slice(0, 6), i * 6); this.K.set([this.k.r, this.k.g, this.k.b, a * 0.18, this.k.r, this.k.g, this.k.b, a * 0.85], i * 8); } this.m.updateVerticesData('position', this.P); this.m.updateVerticesData('color', this.K); }
  raz() { this.L.length = 0; this.m.setEnabled(false); }
}
/* ---------- un chevalier debout, tourné vers -z ---------- */
class Pieton {
  constructor(A, p) {
    this.A = A; this.racine = noeud('piéton', p || monde); this.corps = noeud('piéton', this.racine); this.ch = new Chevalier(A, this.corps); this.ch.pave.setEnabled(false); this.epee = new Epee(this.corps); this.av = 0; this.tw = 0; this.bas = 0; this.co = 0; this.vr = 0; this.rc = 0; this.main = V(0.10, 1.12, -0.36); this.dir = V(-0.1, 0.8, -0.55).normalize(); this.g2 = null;
  }
  montrer(v) { this.racine.setEnabled(v); }
  remettre() { this.ch.remettre(); this.ch.reparer(); this.ch.pave.setEnabled(false); this.epee.racine.setEnabled(true); this.av = this.tw = this.bas = this.co = this.vr = this.rc = 0; this.ch.regard = null; }
  /* main : poignet droit, dir : la lame ; deux : l'autre main tient aussi la fusée */
  poser(t, deux = true) {
    if (this.ch.libre) return;
    const c = this.ch, q = c.q, b = 0.38 * this.bas, r = Math.sin(t * 2.1) * 0.006, A = -(this.av + this.rc), cy = Math.cos(A), sy = Math.sin(A), ct = Math.cos(this.tw), st = Math.sin(this.tw), Y = 0.98 - b, set = (k, x, y, z) => { const y2 = y * cy - z * sy, z2 = y * sy + z * cy; return q[k].set(x * ct + z2 * st + this.co * y, Y + y2 + r, -x * st + z2 * ct); };
    q.P.set(0, Y, 0); set('C', 0, 0.52, -0.01); set('H', 0, 0.735, -0.03); set('SL', -0.215, 0.43, 0); set('SR', 0.215, 0.43, 0); q.HL.set(-0.11, Y - 0.04, 0); q.HR.set(0.11, Y - 0.04, 0); q.FL.set(-0.17, 0.09, -0.20); q.FR.set(0.20, 0.09, 0.22);
    plier(q.HL, _c.copyFrom(q.FL), 0.45, 0.45, FWD, q.KL); plier(q.HR, _c.copyFrom(q.FR), 0.45, 0.45, FWD, q.KR);
    q.WR.copyFrom(this.main); plier(q.SR, q.WR, 0.29, 0.27, COUDE_D, q.ER); if (deux) q.WL.copyFrom(q.WR).addInPlace(_w.copyFrom(this.dir).scaleInPlace(-0.11)); else if (this.g2) q.WL.copyFrom(this.g2); else q.WL.set(-0.30, Y + 0.02, -0.10); plier(q.SL, q.WL, 0.29, 0.27, COUDE_G, q.EL); c.placer(); _d1.set(this.dir.z, 0.2, -this.dir.x).normalize(); if (deux) tendre(c.m.gtL, q.WL, _w.copyFrom(q.WL).addInPlace(_d1), ARR); tendre(c.m.gtR, q.WR, _w.copyFrom(q.WR).addInPlace(_d1), ARR); this.epee.poser(q.WR, this.dir);
  }
  reculer(f) { this.vr += f; }
  vivre(dt) { this.vr += (-this.rc * 60 - this.vr * 8) * dt; this.rc += this.vr * dt; }
  tomber(x, z) { this.epee.racine.setEnabled(false); this.ch.tomber(V(0, 0.4, 0), V(x, 1.2, z)); }
}
const pietons = {}; const pieton = (cle, A) => pietons[cle] || (pietons[cle] = new Pieton(A));

/* ---------- les mots en l'air, peints une fois pour toutes ---------- */
class Mots {
  constructor(L, l = 1.9) { // L : [mot, couleur]
    const n = this.n = L.length, k = this.k = Math.pow(2, Math.ceil(Math.log2(n))); this.t = tex('mots', 1024, 128 * k, g => { g.clearRect(0, 0, 1024, 128 * k); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = `400 84px ${TITRE}`; L.forEach(([m, c], i) => { const y = i * 128 + 62; g.strokeStyle = C.encre; g.lineWidth = 17; g.strokeText(m, 512, y, 980); g.fillStyle = c; g.fillText(m, 512, y, 980); }); }); this.t.vScale = 1 / k;
    const m = this.m = B.MeshBuilder.CreatePlane('mots', { width: l, height: l / 8, sideOrientation: B.Mesh.DOUBLESIDE }, scene); m.material = plat('mots', this.t); m.material.disableDepthWrite = true; m.material.depthFunction = B.Constants.ALWAYS; m.renderingGroupId = 1; m.parent = rig; m.isPickable = false; m.setEnabled(false); this.i = -1;
  }
  dire(i) { this.i = i; const v = i >= 0 && i < this.n; this.m.setEnabled(v); if (v) this.t.vOffset = 1 - (i + 1) / this.k; }
}
const lumT = (n, c, a, dessus = true) => { const m = lumi(n, c, a); m.imageProcessingConfiguration = new B.ImageProcessingConfiguration(); m.backFaceCulling = false; m.disableDepthWrite = true; if (dessus) m.depthFunction = B.Constants.ALWAYS; return m; };
const ruban = (n, a, b, N = 48, h = 0) => { const p = r => Array.from({ length: N + 1 }, (_, i) => h ? V(Math.cos(i / N * TAU) * r, 0, Math.sin(i / N * TAU) * r) : V(Math.cos(i / N * TAU) * r, Math.sin(i / N * TAU) * r, 0)); const m = B.MeshBuilder.CreateRibbon(n, { pathArray: [p(a), p(b)], sideOrientation: B.Mesh.DOUBLESIDE }, scene); m.isPickable = false; return m; }; // anneau debout, ou couché si h

/* ---------- la boucle à pied ---------- */
const EPREUVES = {}; // treb et epee s'y inscrivent
function pasPied(dt) {
  const E = EPREUVES[mode], arretee = enPause && !E.ligne; T += dt; if (phase !== vPhase) { vPhase = phase; drawRang(); } if (!arretee) tp += dt; lent = vers(lent, lentBut, 14, dt); const d = arretee ? 0 : dt * lent; Tj += d;
  E.vivre(d, arretee ? 0 : dt); if (!xrOn) { E.camera(dt); viserCam(dt); } else mesMains();
  debris(d); if (E.gens) E.gens(d); secouer(); voiler(dt); vivreLice(d || dt * 0.5, T); if (ditT > 0) { ditT -= dt; if (ditT <= 0) dits.setEnabled(false); }
  pM.emitRate = pR.emitRate = 0; pM.updateSpeed = pR.updateSpeed = 0.0167; pC.updateSpeed = 0.0167 * (arretee ? 0 : lent) * clamp(dt * 60, 0.3, 3); if (foule.but > 0.2) foule.but = Math.max(0.16, foule.but - dt * 0.16);
  son.ambiance(foule.joie, 0, T); const c = scene.activeCamera; son.oreille(c.globalPosition || c.position, B.Vector3.TransformNormal(tete.f, rig.getWorldMatrix()));
}
const camP = V(), camC = V(), camV = V(0, 0, -1); let camSaut = true; // position voulue, cible voulue
function viserCam(dt) {
  const port = engine.getRenderWidth() < engine.getRenderHeight(), k = camSaut ? 1 : 1 - Math.exp(-6 * dt); cam.fovMode = port ? B.Camera.FOVMODE_HORIZONTAL_FIXED : B.Camera.FOVMODE_VERTICAL_FIXED; cam.fov = EPREUVES[mode].fov(port); if (camSaut) vuC.copyFrom(camP); else B.Vector3.LerpToRef(vuC, camP, k, vuC); voulu.copyFrom(camC).subtractInPlace(vuC).normalize(); B.Vector3.LerpToRef(camV, voulu, k, camV); camV.normalize(); camSaut = false; regard.copyFrom(camV);
  secousse = Math.max(0, secousse - dt * 2.4); const q = secousse * secousse * 0.05; cam.position.set(vuC.x + Math.sin(T * 61) * q, vuC.y + Math.sin(T * 53 + 1) * q, vuC.z); cam.setTarget(_w.copyFrom(cam.position).addInPlace(camV)); tete.p.set(0, AUSOL - 0.55 * (EPREUVES[mode].abri || 0), 0); tete.f.set(0, 0, -1);
}
/* on descend de cheval : la lice se vide pour l'épreuve */
function descendre(m, amb, x, z, barriere, sable) {
  film.ranger(); ramasser(); eteindre(); lire.cacher(); taire(); mode = m; etat = 'jeu'; phase = 'arme'; tp = 0; lent = lentBut = 1; s = v = 0; dernier = null; maChute = false; L.touche = false; if (riv) { riv.ch.remettre(); riv.face.setEnabled(false); } riv = null; corps.remettre(); corps.racine.setEnabled(false); mien.racine.setEnabled(false); lance.racine.setEnabled(false); targe.setEnabled(false); quint.racine.setEnabled(false); plaqueAmi.placer(false); repere.setEnabled(false); cercle.setEnabled(false); troncon.t = 0; troncon.m.setEnabled(false); for (const h of mains) h.tient = false;
  ambiancer(amb); monde.position.set(x, 0, z); lices.barriere.setEnabled(barriere); lices.sable.setEnabled(sable); foule.but = 0.3; camSaut = true; recaler = 2; rig.position.y = base.y; for (const k in EPREUVES) if (k !== m) EPREUVES[k].ranger(); lices.fond.setEnabled(true); aTerre = true;
}
let aTerre = false;
function remonter() { aTerre = false; lices.fond.setEnabled(true); for (const k in EPREUVES) EPREUVES[k].ranger(); monde.position.x = 0; lices.barriere.setEnabled(true); lices.sable.setEnabled(true); recaler = 2; }
