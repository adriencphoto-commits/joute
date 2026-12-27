/* ============================================================
   OUTILS. Repère : x à droite, y en haut, on charge vers -z
   (celui de WebXR). Une unité = un mètre.
   ============================================================ */
const B = BABYLON, V = (x = 0, y = 0, z = 0) => new B.Vector3(x, y, z), PI = Math.PI, TAU = PI * 2;
const $ = id => document.getElementById(id);
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, doux = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const vers = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);          // rapprochement amorti
let graine = 7; const alea = (a = 1, b) => { graine = (graine * 16807) % 2147483647; const r = graine / 2147483647; return b === undefined ? r * a : a + r * (b - a); }; // décor toujours identique
const hasard = (a, b) => a + Math.random() * (b - a);
const TITRE = '"Abril Fatface",Didot,Georgia,serif', TEXTE = 'Jost,Futura,system-ui,sans-serif';
const C = { gueules: '#8e1b26', sombre: '#6d121c', os: '#f3e6c6', or: '#e8b84a', encre: '#21140f', doux: '#e9c9b4' };

const toile = $('vue');
const engine = new B.Engine(toile, true, { stencil: false, audioEngine: false, xrCompatible: true });
const TACTILE = matchMedia('(pointer:coarse)').matches, NET = 1 / Math.min(TACTILE ? 1.6 : 2, devicePixelRatio || 1);
engine.setHardwareScalingLevel(NET);
const scene = new B.Scene(engine);
scene.useRightHandedSystem = true; scene.skipPointerMovePicking = true; scene.autoClear = true;
const lin = h => B.Color3.FromHexString(h).toLinearSpace();
const HORIZON = [0.86, 0.72, 0.55]; // brume dorée de fin de journée
scene.fogMode = B.Scene.FOGMODE_EXP2;
const SOLEIL = V(0.58, 0.55, 0.52).normalize(); // dans le dos, à droite : l’adversaire est en pleine lumière
const cam = new B.TargetCamera('cam', V(0, 2.45, 0), scene); cam.minZ = 0.05; cam.maxZ = 900; cam.fov = 0.95; cam.rotationQuaternion = null;

const noeud = (n, p) => { const t = new B.TransformNode(n, scene); if (p) t.parent = p; return t; };
const rig = noeud('rig');       // le cavalier : tout le jeu vit dans son repère
const monde = noeud('monde', rig); // la lice, qui défile sous le cheval

function tex(n, w, h, dessin, mip = true) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d', { willReadFrequently: true }); const t = new B.DynamicTexture(n, cv, scene, mip); dessin(t.getContext(), w, h); t.update(); t.wrapU = t.wrapV = 1; t.anisotropicFilteringLevel = 8; return t; }
function mat(n, o) {
  const m = new B.PBRMaterial(n, scene); m.albedoColor = o.c ? lin(o.c) : B.Color3.White(); m.metallic = o.m || 0; m.roughness = o.r === undefined ? 0.8 : o.r;
  if (o.t) m.albedoTexture = o.t; if (o.deux) { m.backFaceCulling = false; m.twoSidedLighting = true; } if (o.a) { m.transparencyMode = 1; m.alphaCutOff = 0.4; if (o.t) o.t.hasAlpha = true; }
  if (o.env !== undefined) m.environmentIntensity = o.env; return m;
}
const lumi = (n, h, a = 1) => { const m = new B.StandardMaterial(n, scene); m.disableLighting = true; m.emissiveColor = B.Color3.FromHexString(h); m.alpha = a; m.fogEnabled = false; return m; };
const grain = (n => { const g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = alea(); return (x, y, p) => { const X = Math.floor(x), Y = Math.floor(y), a = doux(x - X), b = doux(y - Y), q = (i, j) => g[((j % p + p) % p % n) * n + (i % p + p) % p % n]; return mix(mix(q(X, Y), q(X + 1, Y), a), mix(q(X, Y + 1), q(X + 1, Y + 1), a), b); }; })(128);
const fbm = (x, y, p, o = 4) => { let s = 0, a = 0.5, n = 0; for (let i = 0; i < o; i++) { s += a * grain(x, y, p); n += a; x *= 2; y *= 2; p *= 2; a *= 0.5; } return s / n; };

/* Peau tendue sur des anneaux : c = centre, a/b = demi-axes selon u/v. */
function peau(n, anneaux, k, o = {}) {
  const pos = [], uv = [], ind = [], N = anneaux.length; let long = 0;
  anneaux.forEach((r, i) => {
    if (i) long += Math.hypot(r.c[0] - anneaux[i - 1].c[0], r.c[1] - anneaux[i - 1].c[1], r.c[2] - anneaux[i - 1].c[2]);
    const u = r.u || [1, 0, 0], v = r.v || [0, 0, 1], e = 2 / (r.e || 2);
    for (let j = 0; j <= k; j++) { const t = j / k * TAU, ct = Math.cos(t), st = Math.sin(t), p = Math.sign(ct) * Math.pow(Math.abs(ct), e) * r.a, q = Math.sign(st) * Math.pow(Math.abs(st), e) * r.b; pos.push(r.c[0] + u[0] * p + v[0] * q, r.c[1] + u[1] * p + v[1] * q, r.c[2] + u[2] * p + v[2] * q); uv.push(j / k * (o.ru || 1), long * (o.rv || 1)); }
  });
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; ind.push(a, b, a + 1, a + 1, b, b + 1); }
  for (const [i, s] of [[0, 1], [N - 1, -1]]) { const c = pos.length / 3; pos.push(...anneaux[i].c); uv.push(0.5, 0.5); for (let j = 0; j < k; j++) { const a = i * (k + 1) + j; s > 0 ? ind.push(c, a, a + 1) : ind.push(c, a + 1, a); } }
  // sens des faces : vers l'extérieur, quel que soit le sens de l'axe
  const A = anneaux[0], Z = anneaux[N - 1], u = A.u || [1, 0, 0], v = A.v || [0, 0, 1], d = [Z.c[0] - A.c[0], Z.c[1] - A.c[1], Z.c[2] - A.c[2]];
  const det = (u[1] * v[2] - u[2] * v[1]) * d[0] + (u[2] * v[0] - u[0] * v[2]) * d[1] + (u[0] * v[1] - u[1] * v[0]) * d[2];
  if (det < 0) for (let i = 0; i < ind.length; i += 3) { const t = ind[i]; ind[i] = ind[i + 1]; ind[i + 1] = t; }
  return maille(n, pos, ind, uv, o, k, N);
}
function maille(n, pos, ind, uv, o = {}, k, N) {
  const m = new B.Mesh(n, scene), d = new B.VertexData(), nor = []; B.VertexData.ComputeNormals(pos, ind, nor);
  if (k) for (let i = 0; i < N; i++) { const a = i * (k + 1) * 3, b = a + k * 3; for (let q = 0; q < 3; q++) nor[a + q] = nor[b + q] = (nor[a + q] + nor[b + q]) / 2; } // couture invisible
  d.positions = pos; d.indices = ind; d.uvs = uv; d.normals = nor; d.applyToMesh(m, !!o.vif); if (o.mat) m.material = o.mat; if (o.p) m.parent = o.p; return m;
}
/* anneaux lissés entre des repères */
function lisse(A, n) { const R = []; const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); for (let i = 0; i < A.length - 1; i++) for (let k = 0; k < n; k++) { const p = [A[Math.max(0, i - 1)], A[i], A[i + 1], A[Math.min(A.length - 1, i + 2)]]; R.push(A[0].map((_, q) => cr(p[0][q], p[1][q], p[2][q], p[3][q], k / n))); } R.push(A[A.length - 1]); return R; }
/* membre le long de y : [y, demi-largeur, demi-épaisseur] */
const membre = (n, A, m, k = 12, o = {}) => peau(n, lisse(A, o.n || 2).map(r => ({ c: [r[3] || 0, r[0], r[4] || 0], a: Math.max(0.001, r[1]), b: Math.max(0.001, r[2]) })), k, { mat: m, ...o });
/* les veines du bois suivent la longueur de la pièce, à la même échelle partout */
let graineBois = 0;
function veiner(b, D) { const p = b.getVerticesData('position'), n = b.getVerticesData('normal'), u = [], L = D.indexOf(Math.max(...D)), o = (graineBois += 0.377); for (let i = 0; i < p.length; i += 3) { const f = [0, 1, 2].reduce((a, k) => Math.abs(n[i + k]) > Math.abs(n[i + a]) ? k : a, 0), t = f === L ? (L + 1) % 3 : 3 - f - L; u.push(p[i + (f === L ? t : L)] / 2.2 + o * 1.7, (f === L ? p[i + (L + 2) % 3] : p[i + t]) / 1.1 + o); } b.setVerticesData('uv', u); }
const boite = (n, w, h, d, x, y, z, m, p) => { const b = B.MeshBuilder.CreateBox(n, { width: w, height: h, depth: d }, scene); veiner(b, [w, h, d]); b.position.set(x, y, z); if (m) b.material = m; if (p) b.parent = p; return b; };
const boule = (n, dx, dy, dz, m, p, s = 12) => { const b = B.MeshBuilder.CreateSphere(n, { diameterX: dx, diameterY: dy, diameterZ: dz, segments: s }, scene); if (m) b.material = m; if (p) b.parent = p; return b; };
const cyl = (n, h, d0, d1, m, p, t = 14) => { const b = B.MeshBuilder.CreateCylinder(n, { height: h, diameterBottom: d0, diameterTop: d1, tessellation: t }, scene); if (m) b.material = m; if (p) b.parent = p; return b; };
function fondre(L, m, p) { const r = B.Mesh.MergeMeshes(L, true, true); r.material = m; if (p) r.parent = p; r.isPickable = false; r.alwaysSelectAsActiveMesh = false; return r; }

/* pose un membre de A vers B (axe y), « dos » = direction de l'axe z */
const _x = V(), _y = V(), _z = V();
function tendre(m, a, b, dos) { b.subtractToRef(a, _y); _y.normalize(); B.Vector3.CrossToRef(_y, dos, _x); if (_x.lengthSquared() < 1e-6) _x.set(1, 0, 0); _x.normalize(); B.Vector3.CrossToRef(_x, _y, _z); if (!m.rotationQuaternion) m.rotationQuaternion = new B.Quaternion(); axes(_x, _y, _z, m.rotationQuaternion); m.position.copyFrom(a); }
const _m = new B.Matrix();
function axes(x, y, z, q) { B.Matrix.FromValuesToRef(x.x, x.y, x.z, 0, y.x, y.y, y.z, 0, z.x, z.y, z.z, 0, 0, 0, 0, 1, _m); B.Quaternion.FromRotationMatrixToRef(_m, q); return q; }
/* deux os : renvoie le coude dans e */
const _d1 = V(), _pl = V();
function plier(a, c, l1, l2, coude, e) { c.subtractToRef(a, _d1); let d = _d1.length(); const D = clamp(d, 0.05, l1 + l2 - 0.002); _d1.scaleInPlace(1 / (d || 1)); if (d > D) a.addToRef(_d1.scaleToRef(D, _pl), c); const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); _pl.copyFrom(coude); const q = B.Vector3.Dot(_pl, _d1); _pl.subtractInPlace(_x.copyFrom(_d1).scaleInPlace(q)); _pl.normalize(); e.set(a.x + _d1.x * x + _pl.x * h, a.y + _d1.y * x + _pl.y * h, a.z + _d1.z * x + _pl.z * h); return e; }
