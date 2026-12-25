/* ============================================================
   CIEL, LUMIÈRE, MATIÈRES
   ============================================================ */
function ciel(x, y, z, nuages) { // couleur du ciel dans une direction
  const s = Math.max(0, x * SOLEIL.x + y * SOLEIL.y + z * SOLEIL.z), h = clamp(y), k = Math.pow(h, 0.55);
  let r = mix(HORIZON[0], 0.30, k), g = mix(HORIZON[1], 0.47, k), b = mix(HORIZON[2], 0.68, k);
  if (nuages && y > 0.01) { const q = 1 / (y + 0.13), n = fbm(x * q * 2.1 + 40, z * q * 2.1 + 40, 128, 5), c = doux((n - 0.50) / 0.20) * doux(y / 0.10), o = doux((n - 0.60) / 0.22); r = mix(r, mix(1.0, 0.74, o), c * 0.9); g = mix(g, mix(0.93, 0.66, o), c * 0.9); b = mix(b, mix(0.82, 0.63, o), c * 0.9); }
  const l = Math.pow(s, 8) * 0.28 + Math.pow(s, 90) * 0.5; return [r + l, g + l * 0.82, b + l * 0.55, s];
}
{ // reflets : même ciel, sol sableux
  const S = 64, F = [(u, v) => [1, -v, -u], (u, v) => [-1, -v, u], (u, v) => [u, 1, v], (u, v) => [u, -1, -v], (u, v) => [u, -v, 1], (u, v) => [-u, -v, -1]], faces = F.map(f => {
    const d = new Uint8Array(S * S * 4); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { let [x, y, z] = f((i + 0.5) / S * 2 - 1, (j + 0.5) / S * 2 - 1); const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l; let c = ciel(x, y, z, false); if (y < 0.05) { const t = doux((0.05 - y) / 0.10), q = 0.30 - 0.1 * y; c = [mix(c[0], q * 1.15, t), mix(c[1], q * 0.92, t), mix(c[2], q * 0.66, t)]; } const o = (j * S + i) * 4; for (let q = 0; q < 3; q++) d[o + q] = clamp(c[q]) * 255; d[o + 3] = 255; } return d;
  });
  const K = B.Constants, t = new B.RawCubeTexture(scene, faces, S, K.TEXTUREFORMAT_RGBA, K.TEXTURETYPE_UNSIGNED_BYTE, true, false, B.Texture.TRILINEAR_SAMPLINGMODE); t.gammaSpace = true;
  t.sphericalPolynomial = B.CubeMapToSphericalPolynomialTools.ConvertCubeMapToSphericalPolynomial({ size: S, right: faces[0], left: faces[1], up: faces[2], down: faces[3], front: faces[4], back: faces[5], format: K.TEXTUREFORMAT_RGBA, type: K.TEXTURETYPE_UNSIGNED_BYTE, gammaSpace: true });
  scene.environmentTexture = t; scene.environmentIntensity = 0.95;
  const ip = scene.imageProcessingConfiguration; ip.toneMappingEnabled = true; ip.toneMappingType = 1; ip.exposure = 1.18; ip.contrast = 1.22;
}
const voute = B.MeshBuilder.CreateSphere('ciel', { diameter: 1200, segments: 24, sideOrientation: B.Mesh.BACKSIDE }, scene); voute.parent = rig; voute.infiniteDistance = false;
{
  const W = 1024, H = 512, t = tex('ciel', W, H, g => { const d = g.createImageData(W, H); // projection : u = azimut, v = hauteur
    for (let j = 0, i = 0; j < H; j++) { const y = Math.sin((1 - j / H) * PI / 2 * 1.02 - 0.03), q = Math.sqrt(Math.max(0, 1 - y * y)); for (let k = 0; k < W; k++, i += 4) { const a = k / W * TAU, c = ciel(Math.cos(a) * q, y, Math.sin(a) * q, true); d.data[i] = clamp(c[0]) * 255; d.data[i + 1] = clamp(c[1]) * 255; d.data[i + 2] = clamp(c[2]) * 255; d.data[i + 3] = 255; } } g.putImageData(d, 0, 0); });
  const P = voute.getVerticesData('position'), U = [], I = voute.getIndices(); for (let i = 0; i < P.length; i += 3) { const l = Math.hypot(P[i], P[i + 1], P[i + 2]), y = P[i + 1] / l; let a = Math.atan2(P[i + 2], P[i]) / TAU; if (a < 0) a += 1; U.push(a, clamp(Math.asin(clamp(y, -1, 1)) / (PI / 2) * 0.985 + 0.012, 0.004, 1)); }
  voute.convertToFlatShadedMesh(); { const p = voute.getVerticesData('position'), u = []; for (let i = 0; i < p.length; i += 9) { const az = [0, 3, 6].map(q => { const v = Math.atan2(p[i + q + 2], p[i + q]) / TAU; return v < 0 ? v + 1 : v; }), mx = Math.max(...az); [0, 3, 6].forEach((q, n) => { const y = p[i + q + 1] / 600; u.push(az[n] < mx - 0.5 ? az[n] + 1 : az[n], clamp(Math.asin(clamp(y, -1, 1)) / (PI / 2) * 0.985 + 0.012, 0.004, 1)); }); } voute.setVerticesData('uv', u); }
  t.wrapU = 1; t.wrapV = 0; const m = new B.StandardMaterial('ciel', scene); m.disableLighting = true; m.emissiveTexture = t; m.fogEnabled = false; m.backFaceCulling = false; m.disableDepthWrite = true; m.imageProcessingConfiguration = new B.ImageProcessingConfiguration(); voute.material = m; voute.isPickable = false;
}
const sun = new B.DirectionalLight('soleil', SOLEIL.scale(-1), scene); sun.parent = rig; sun.diffuse = new B.Color3(1, 0.84, 0.62); sun.intensity = 4.1; sun.position = SOLEIL.scale(30);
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
