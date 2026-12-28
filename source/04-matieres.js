/* ============================================================
   CIEL, LUMIÈRE, MATIÈRES
   ============================================================ */
/* une ambiance par duel : h horizon, z zénith, nu nuages clairs et sombres, sol direction de la lumière */
const AMB = {
  jour: { h: HORIZON, z: [0.30, 0.47, 0.68], nu: [[1, 0.93, 0.82], [0.74, 0.66, 0.63]], couv: 0.50, sol: SOLEIL, sc: [1, 0.84, 0.62], si: 4.1, fog: [0.80, 0.69, 0.56], fd: 0.0034, exp: 1.18, env: 0.95, halo: 1 },
  orage: { h: [0.52, 0.53, 0.52], z: [0.17, 0.21, 0.27], nu: [[0.60, 0.62, 0.64], [0.20, 0.22, 0.26]], couv: 0.38, sol: SOLEIL, sc: [0.80, 0.88, 1], si: 1.7, fog: [0.36, 0.38, 0.39], fd: 0.0060, exp: 1.12, env: 0.85, halo: 0.12 },
  rasant: { h: [1, 0.70, 0.38], z: [0.36, 0.42, 0.62], nu: [[1, 0.78, 0.50], [0.78, 0.42, 0.38]], couv: 0.52, sol: V(-0.13, 0.17, -0.97).normalize(), sc: [1, 0.62, 0.32], si: 4.4, fog: [0.92, 0.56, 0.28], fd: 0.0052, exp: 1.12, env: 0.72, halo: 2.4 },
  soir: { h: [1, 0.74, 0.46], z: [0.28, 0.40, 0.64], nu: [[1, 0.84, 0.60], [0.80, 0.52, 0.46]], couv: 0.48, sol: V(0.60, 0.42, 0.66).normalize(), sc: [1, 0.74, 0.46], si: 4.2, fog: [0.90, 0.66, 0.42], fd: 0.0040, exp: 1.14, env: 0.88, halo: 1.4 },
  siege: { h: [1, 0.56, 0.27], z: [0.17, 0.20, 0.42], nu: [[1, 0.62, 0.36], [0.52, 0.28, 0.34]], couv: 0.46, sol: V(-0.70, 0.27, -0.66).normalize(), sc: [1, 0.60, 0.32], si: 4.6, fog: [0.62, 0.36, 0.24], fd: 0.0052, exp: 1.22, env: 0.92, halo: 1.05, feux: 0.55 },
  nuit: { h: [0.13, 0.14, 0.22], z: [0.020, 0.032, 0.085], nu: [[0.17, 0.19, 0.27], [0.07, 0.08, 0.13]], couv: 0.56, sol: V(0.45, 0.62, 0.42).normalize(), sc: [0.62, 0.72, 1], si: 1.7, fog: [0.030, 0.036, 0.066], fd: 0.0058, exp: 1.5, env: 1.35, halo: 0.05, nuit: 1 },
};
function ciel(x, y, z, n, A) { // couleur du ciel dans une direction ; n : densité de nuage
  const S = A.sol, H = A.h, s = Math.max(0, x * S.x + y * S.y + z * S.z), k = Math.pow(clamp(y), 0.55); let r = mix(H[0], A.z[0], k), g = mix(H[1], A.z[1], k), b = mix(H[2], A.z[2], k);
  if (n >= 0 && y > 0.01) { const c = doux((n - A.couv) / 0.20) * doux(y / 0.10) * 0.9, o = doux((n - A.couv - 0.10) / 0.22), [p, q] = A.nu; r = mix(r, mix(p[0], q[0], o), c); g = mix(g, mix(p[1], q[1], o), c); b = mix(b, mix(p[2], q[2], o), c); }
  const l = (Math.pow(s, 8) * 0.28 + Math.pow(s, 90) * 0.5) * A.halo; return [r + l, g + l * 0.82, b + l * 0.55];
}
function reflets(A) { // reflets : même ciel, sol sableux, flambeaux la nuit
  const S = 64, F = [(u, v) => [1, -v, -u], (u, v) => [-1, -v, u], (u, v) => [u, 1, v], (u, v) => [u, -1, -v], (u, v) => [u, -v, 1], (u, v) => [-u, -v, -1]], K = B.Constants, so = A.nuit ? 0.22 : A === AMB.orage ? 0.55 : 1, faces = F.map(f => {
    const d = new Uint8Array(S * S * 4); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { let [x, y, z] = f((i + 0.5) / S * 2 - 1, (j + 0.5) / S * 2 - 1); const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l; const c = ciel(x, y, z, -1, A); if (y < 0.05) { const t = doux((0.05 - y) / 0.10), q = (0.30 - 0.1 * y) * so; c[0] = mix(c[0], q * 1.15, t); c[1] = mix(c[1], q * 0.92, t); c[2] = mix(c[2], q * 0.66, t); }
      if (A.nuit || A.feux) { const a = Math.atan2(x, z), e = (A.feux || 1) * Math.exp(-((y - 0.10) * (y - 0.10)) / 0.030) * (0.22 + 0.9 * Math.pow(Math.max(0, Math.cos(a * 5)), 6)) * (0.35 + 0.65 * Math.abs(x)); c[0] += 1.05 * e; c[1] += 0.52 * e; c[2] += 0.17 * e; }
      const o = (j * S + i) * 4; for (let q = 0; q < 3; q++) d[o + q] = clamp(c[q]) * 255; d[o + 3] = 255; } return d;
  });
  const t = new B.RawCubeTexture(scene, faces, S, K.TEXTUREFORMAT_RGBA, K.TEXTURETYPE_UNSIGNED_BYTE, true, false, B.Texture.TRILINEAR_SAMPLINGMODE); t.gammaSpace = true;
  t.sphericalPolynomial = B.CubeMapToSphericalPolynomialTools.ConvertCubeMapToSphericalPolynomial({ size: S, right: faces[0], left: faces[1], up: faces[2], down: faces[3], front: faces[4], back: faces[5], format: K.TEXTUREFORMAT_RGBA, type: K.TEXTURETYPE_UNSIGNED_BYTE, gammaSpace: true }); return t;
}
{ const ip = scene.imageProcessingConfiguration; ip.toneMappingEnabled = true; ip.toneMappingType = 1; ip.contrast = 1.22; }
const voute = B.MeshBuilder.CreateSphere('ciel', { diameter: 1200, segments: 24, sideOrientation: B.Mesh.BACKSIDE }, scene); voute.parent = rig;
const CW = 1024, CH = 512, nuees = new Float32Array(CW * CH), voutT = tex('ciel', CW, CH, () => { }); // les nuages sont calculés une fois, seules les couleurs changent
{
  for (let j = 0, i = 0; j < CH; j++) { const y = Math.sin((1 - j / CH) * PI / 2 * 1.02 - 0.03), q = Math.sqrt(Math.max(0, 1 - y * y)), e = 1 / (y + 0.13); for (let k = 0; k < CW; k++, i++) { const a = k / CW * TAU; nuees[i] = y > 0.01 ? fbm(Math.cos(a) * q * e * 2.1 + 40, Math.sin(a) * q * e * 2.1 + 40, 128, 5) : 0; } }
  voute.convertToFlatShadedMesh(); const p = voute.getVerticesData('position'), u = []; for (let i = 0; i < p.length; i += 9) { const az = [0, 3, 6].map(q => { const v = Math.atan2(p[i + q + 2], p[i + q]) / TAU; return v < 0 ? v + 1 : v; }), mx = Math.max(...az); [0, 3, 6].forEach((q, n) => { const y = p[i + q + 1] / 600; u.push(az[n] < mx - 0.5 ? az[n] + 1 : az[n], clamp(Math.asin(clamp(y, -1, 1)) / (PI / 2) * 0.985 + 0.012, 0.004, 1)); }); } voute.setVerticesData('uv', u);
  voutT.wrapU = 1; voutT.wrapV = 0; const m = new B.StandardMaterial('ciel', scene); m.disableLighting = true; m.emissiveTexture = voutT; m.fogEnabled = false; m.backFaceCulling = false; m.disableDepthWrite = true; m.imageProcessingConfiguration = new B.ImageProcessingConfiguration(); voute.material = m; voute.isPickable = false;
}
function peindreCiel(A) {
  const g = voutT.getContext(), d = g.createImageData(CW, CH); for (let j = 0, i = 0; j < CH; j++) { const y = Math.sin((1 - j / CH) * PI / 2 * 1.02 - 0.03), q = Math.sqrt(Math.max(0, 1 - y * y)); for (let k = 0; k < CW; k++, i++) { const a = k / CW * TAU, c = ciel(Math.cos(a) * q, y, Math.sin(a) * q, nuees[i], A), o = i * 4; d.data[o] = clamp(c[0]) * 255; d.data[o + 1] = clamp(c[1]) * 255; d.data[o + 2] = clamp(c[2]) * 255; d.data[o + 3] = 255; } } g.putImageData(d, 0, 0);
  if (A.nuit) { for (let i = 0; i < 700; i++) { const x = hasard(0, CW), y = hasard(0, CH * 0.88), n = nuees[(y | 0) * CW + (x | 0)]; if (n > A.couv - 0.02) continue; g.fillStyle = `rgba(235,240,255,${hasard(0.25, 0.95)})`; const r = Math.random() < 0.08 ? 1.5 : 0.8; g.fillRect(x, y, r / Math.max(0.35, Math.cos((1 - y / CH) * PI / 2)), r); } const L = V(-0.42, 0.40, -0.82).normalize(), x = (Math.atan2(L.z, L.x) / TAU + 1) % 1 * CW, y = (1 - Math.asin(L.y) / (PI / 2)) * CH, w = 1 / Math.sqrt(1 - L.y * L.y); g.save(); g.translate(x, y); g.scale(w * 0.62, 1.25); const h = g.createRadialGradient(0, 0, 4, 0, 0, 40); h.addColorStop(0, 'rgba(210,222,255,.5)'); h.addColorStop(1, 'rgba(210,222,255,0)'); g.fillStyle = h; g.fillRect(-40, -40, 80, 80); g.fillStyle = '#f4f1e2'; g.beginPath(); g.arc(0, 0, 6.5, 0, TAU); g.fill(); g.restore(); }
  voutT.update();
}
const sun = new B.DirectionalLight('soleil', SOLEIL.scale(-1), scene); sun.parent = rig; sun.position = SOLEIL.scale(30);
sun.autoUpdateExtends = false; sun.autoCalcShadowZBounds = false; sun.orthoLeft = -9; sun.orthoRight = 9; sun.orthoTop = 9; sun.orthoBottom = -9; sun.shadowMinZ = 5; sun.shadowMaxZ = 70;
const ombre = new B.ShadowGenerator(TACTILE ? 1024 : 1536, sun); ombre.usePercentageCloserFiltering = true; ombre.filteringQuality = 1; ombre.bias = 0.004; ombre.normalBias = 0.02; ombre.darkness = 0.12;
const porte = m => { ombre.addShadowCaster(m, false); return m; };

const usure = tex('usure', 512, 512, (g, w, h) => { const d = g.createImageData(w, h); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const k = 0.70 + 0.28 * fbm(x / 32, y / 32, 16, 4) + (fbm(x / 8, y / 128, 64, 2) - 0.5) * 0.14; d.data[i] = 255 * clamp(k); d.data[i + 1] = 255 * clamp(k * 0.985); d.data[i + 2] = 255 * clamp(k * 0.96); d.data[i + 3] = 255; } g.putImageData(d, 0, 0); g.globalAlpha = 0.12; for (let i = 0; i < 90; i++) { g.strokeStyle = i % 2 ? '#fff' : '#201812'; g.lineWidth = 0.8; const x = alea(w), y = alea(h), a = alea(TAU), l = alea(10, 60); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
const M = {
  acier: mat('acier', { c: '#cfd0d2', t: usure, m: 1, r: 0.30, env: 1.35 }), sombre: mat('acier sombre', { c: '#6a6765', t: usure, m: 1, r: 0.42 }), laiton: mat('laiton', { c: '#e0ab4f', t: usure, m: 1, r: 0.30 }),
  noir: mat('noir', { c: '#0c0a09', r: 1, env: 0.1 }), cuir: mat('cuir', { c: '#5b3420', t: usure, r: 0.55 }), sabot: mat('sabot', { c: '#2a211b', r: 0.6 }), bois: null,
};
const boisTex = tex('bois', 512, 512, (g, w, h) => { const d = g.createImageData(w, h); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const pl = Math.floor(y / 128), n = fbm(x / 128 + pl * 3.3, y / 6, 64, 3), k = (0.62 + 0.5 * n) * (0.88 + 0.12 * ((pl * 7) % 3)) * (y % 128 < 3 ? 0.35 : 1); d.data[i] = 176 * k; d.data[i + 1] = 134 * k; d.data[i + 2] = 92 * k; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); });
M.bois = mat('bois', { t: boisTex, r: 0.75 });
/* creux assombris : on tâte le volume un peu au-dessus de la peau */
function ombrage(f, P, N, e = [0.03, 0.09], k = 0.85) { const A = []; for (let i = 0; i < P.length; i += 3) { let o = 0; for (const h of e) o += clamp((h - f(P[i] + N[i] * h, P[i + 1] + N[i + 1] * h, P[i + 2] + N[i + 2] * h)) / h) / e.length; A.push(1 - k * o); } return A; }
/* relief tiré de la clarté d'une image */
function relief(t, force = 1.5, n = 'relief') { const s = t.getSize(), w = s.width, h = s.height, a = t.getContext().getImageData(0, 0, w, h).data, H = new Float32Array(w * h); for (let i = 0; i < H.length; i++) H[i] = (a[i * 4] + a[i * 4 + 1] + a[i * 4 + 2]) / 765; const r = tex(n, w, h, g => { const d = g.createImageData(w, h); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const X = H[y * w + (x + 1) % w] - H[y * w + (x + w - 1) % w], Y = H[((y + 1) % h) * w + x] - H[((y + h - 1) % h) * w + x], nx = -X * force * 4, ny = Y * force * 4, l = Math.hypot(nx, ny, 1); d.data[i] = 127.5 + 127.5 * nx / l; d.data[i + 1] = 127.5 + 127.5 * ny / l; d.data[i + 2] = 127.5 + 127.5 / l; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }); r.uScale = t.uScale; r.vScale = t.vScale; r.wrapU = t.wrapU; return r; }
const avecRelief = (m, t, k = 1) => { m.bumpTexture = t; t.level = k; return m; };
const gris = (n, f) => tex('gris', n, n, g => { const d = g.createImageData(n, n); for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 255 * clamp(f(x, y)); d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }, false);
const TISSU_R = (() => { const a = gris(256, (x, y) => 0.5 + 0.14 * Math.sin(x * PI / 2) * Math.sin(y * PI / 2) + 0.55 * (fbm(x / 32, y / 32, 8, 3) - 0.5)), r = relief(a, 1.1, 'relief tissu'); a.dispose(); return r; })();
const ACIER_R = (() => { const a = gris(256, (x, y) => fbm(x / 32, y / 32, 8, 3)), r = relief(a, 1.6, 'relief acier'); a.dispose(); return r; })();
const MAILLE_T = tex('mailles', 128, 128, (g, w, h) => { g.fillStyle = '#1a1817'; g.fillRect(0, 0, w, h); for (let j = -1; j < 9; j++) for (let i = -1; i < 9; i++) { const x = i * 16 + (j % 2 ? 8 : 0), y = j * 16; g.lineWidth = 4.5; g.strokeStyle = '#8f8d8b'; g.beginPath(); g.arc(x + 8, y + 8, 7.5, 0, TAU); g.stroke(); g.lineWidth = 1.8; g.strokeStyle = '#e8e6e2'; g.beginPath(); g.arc(x + 8, y + 8, 7.5, PI, PI * 1.7); g.stroke(); } });

