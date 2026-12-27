/* ============================================================
   LES CHEVALIERS et leurs armes (toutes inventées)
   ============================================================ */
const MOI = { nom: 'Toi', c: ['#a3202c', '#f0e2c0'], m: 'pal', f: 'soleil', cimier: 'plume', robe: { c: '#7a4524', j: '#1d1512', crin: '#3b2a20' } };
/* les armes d'un joueur, tirées de sa couleur et de son couvre-chef */
const ARMES = [['pal', 'soleil'], ['bande', 'cornes'], ['chevron', 'etoile'], ['onde', 'croissant'], ['croix', 'tour'], ['losange', 'main']], ROBES = [{ c: '#7a4524', j: '#1d1512', crin: '#3b2a20' }, { c: '#241d1b', crin: '#15100f' }, { c: '#8d8c8b', j: '#4a4847', crin: '#cfcac2', p: 1 }, { c: '#9a5a2c', crin: '#d9b27a', b: 0.40, liste: 1 }, { c: '#cda565', crin: '#f3ead6', b: 0.36, liste: 1, nez: '#7d5a4a' }, { c: '#5a3422', j: '#15100e', crin: '#0f0b0a', b: 0.24, cote: -1 }];
const blason = q => ({ nom: q.nom, dit: '', c: [Id.hex(q), q.c === 2 ? '#231c19' : '#f0e2c0'], m: ARMES[q.c][0], f: ARMES[q.c][1], cimier: q.h, chef: q, robe: ROBES[q.c], gardes: ['neutre'], tenue: 1.5, v: 7.6, ecart: 0, tete: 0, coup: 1 });
const RIVAUX = [
  { nom: 'Guilhem', dit: 'l’écuyer', aide: 'Il baisse sa garde ou l’ouvre bien trop tôt. Regarde son écu, puis vise ce qu’il découvre.', c: ['#2f6d4c', '#efe4c8'], m: 'chevron', f: 'etoile', cimier: 'plume', robe: { c: '#9a5a2c', crin: '#d9b27a', b: 0.40, liste: 1 }, barde: 0, amb: 'jour', gardes: ['basse', 'ouverte'], tenue: 0.95, v: 6.4, ecart: 0.20, tete: 0, coup: 0.7, tac: { fonce: 1, garde: 1 } },
  { nom: 'Aliénor', dit: 'la Couleuvre', aide: 'Elle regarde ta lance et se couche dès qu’elle la voit venir. Ne la baisse qu’au dernier moment.', c: ['#d8a024', '#231c19'], m: 'onde', f: 'croissant', cimier: 'aigrette', robe: { c: '#241d1b', crin: '#15100f' }, amb: 'jour', lourd: 1, cond: 'Ta lance est en chêne, elle fatigue vite.', gardes: ['neutre', 'ouverte', 'haute'], tenue: 0.85, v: 7.4, ecart: 0.11, tete: 0.1, coup: 0.75, esquive: 0.24, lit: 1, elle: 1, tac: { ruse: 5, garde: 3, fonce: 2 } },
  { nom: 'Ogier', dit: 'le Taureau', aide: 'Un roc. Rien ne l’ébranle tant que son écu tient.', c: ['#2a2523', '#c9502b'], m: 'bande', f: 'cornes', cimier: 'cornes', barbe: '#8a4a22', robe: { c: '#5a3422', j: '#15100e', crin: '#0f0b0a', b: 0.24, cote: -1 }, amb: 'orage', nerveux: 1, cond: 'L’orage gronde et ton cheval est nerveux. Tiens bon la pointe.', gardes: ['basse', 'haute', 'neutre'], tenue: 1.35, v: 7.8, ecart: 0.12, tete: 0, coup: 0.90, gros: 1.1, roc: 1, tac: { fonce: 4, garde: 1 } },
  { nom: 'Thibaut', dit: 'la Main froide', aide: 'Il n’oublie rien. Il couvre l’endroit que tu as touché, et frappe là où ton écu n’était pas.', c: ['#24549a', '#f1ead6'], m: 'losange', f: 'main', cimier: 'aile', barbe: '#6a6560', robe: { c: '#8d8c8b', j: '#4a4847', crin: '#cfcac2', p: 1 }, amb: 'rasant', cond: 'Le soleil est bas, juste derrière lui. Lis sa silhouette.', gardes: ['haute', 'ouverte', 'neutre'], change: 1, memoire: 1, tac: { garde: 1, ruse: 1, fonce: 1 }, tenue: 1.15, v: 8.1, ecart: 0.05, tete: 0.75, coup: 0.85 },
  { nom: 'Enguerrand', dit: 'champion du roi', aide: 'Il garde sa lance cachée jusqu’au dernier moment, répond à ta tactique d’avant, et son attitude ment parfois.', c: ['#f1e6c8', '#6a2a6b'], m: 'croix', f: 'tour', cimier: 'tour', barbe: '#caa46a', robe: { c: '#cda565', crin: '#f3ead6', b: 0.36, liste: 1, nez: '#7d5a4a' }, amb: 'nuit', cond: 'La finale se court de nuit, aux flambeaux.', gardes: ['haute', 'basse', 'ouverte'], change: 1, cache: 1, contre: 1, ment: 1, tac: { fonce: 1, garde: 1, ruse: 1 }, tenue: 1.5, v: 8.6, ecart: 0.045, tete: 0.35, coup: 1.05, esquive: 0.14, feinte: 1 },
];
function champ(g, w, h, A) { // le fond de l'écu
  const [a, b] = A.c; g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.beginPath();
  if (A.m === 'chevron') for (const y of [0.52, 0.86]) { g.moveTo(0, h * (y + 0.2)); g.lineTo(w / 2, h * (y - 0.16)); g.lineTo(w, h * (y + 0.2)); g.lineTo(w, h * (y + 0.36)); g.lineTo(w / 2, h * y); g.lineTo(0, h * (y + 0.36)); }
  if (A.m === 'pal') for (const x of [0, 0.4, 0.8]) g.rect(w * x, 0, w * 0.2, h);
  if (A.m === 'bande') { g.moveTo(0, 0); g.lineTo(w * 0.42, 0); g.lineTo(w, h * 0.72); g.lineTo(w, h); g.lineTo(w * 0.72, h); g.lineTo(0, h * 0.3); }
  if (A.m === 'croix') { g.rect(w * 0.38, 0, w * 0.24, h); g.rect(0, h * 0.3, w, h * 0.2); }
  if (A.m === 'losange') { const n = 4, s = w / n, t = s * 1.35; for (let j = -1; j * t < h + t; j++) for (let i = 0; i <= n; i++) { const x = i * s, y = j * t + t / 2; g.moveTo(x, y - t / 2); g.lineTo(x + s / 2, y); g.lineTo(x, y + t / 2); g.lineTo(x - s / 2, y); } }
  if (A.m === 'onde') for (let j = 0; j < 4; j++) { const y = h * (0.1 + j * 0.27), e = h * 0.12; g.moveTo(0, y); for (let x = 0; x <= 20; x++) g.lineTo(w * x / 20, y + Math.sin(x / 20 * TAU * 1.5) * h * 0.045); for (let x = 20; x >= 0; x--) g.lineTo(w * x / 20, y + e + Math.sin(x / 20 * TAU * 1.5) * h * 0.045); }
  g.fill();
}
function meuble(g, x, y, r, f, c) { // la figure posée dessus
  g.save(); g.translate(x, y); g.scale(r, r); g.fillStyle = c; g.strokeStyle = c; g.lineCap = 'round'; g.beginPath();
  if (f === 'etoile') for (let i = 0; i < 12; i++) { const q = i % 2 ? 0.42 : 1, a = i / 12 * TAU - PI / 2; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
  if (f === 'soleil') { for (let i = 0; i < 24; i++) { const q = i % 2 ? 0.6 : 1, a = i / 24 * TAU; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } }
  if (f === 'croissant') { g.arc(0, 0, 1, 0.12 * PI - PI / 2 + 0.5, TAU - 0.12 * PI - PI / 2 - 0.5); g.arc(0, -0.38, 0.72, TAU - 0.12 * PI - PI / 2 - 0.25, 0.12 * PI - PI / 2 + 0.25, true); }
  if (f === 'cornes') { g.moveTo(-0.3, 0.2); g.quadraticCurveTo(-1, 0.1, -0.95, -0.9); g.quadraticCurveTo(-0.7, -0.3, 0, -0.32); g.quadraticCurveTo(0.7, -0.3, 0.95, -0.9); g.quadraticCurveTo(1, 0.1, 0.3, 0.2); g.lineTo(0.22, 0.85); g.quadraticCurveTo(0, 1.05, -0.22, 0.85); }
  if (f === 'tour') { g.rect(-0.55, -0.35, 1.1, 1.3); for (const q of [-0.72, -0.2, 0.32]) g.rect(q, -0.95, 0.4, 0.4); g.rect(-0.72, -0.6, 1.44, 0.3); }
  if (f === 'main') { g.ellipse(0, 0.35, 0.5, 0.55, 0, 0, TAU); for (let i = 0; i < 4; i++) { const q = -0.39 + i * 0.26; g.rect(q - 0.105, -0.85 + Math.abs(i - 1.5) * 0.13, 0.21, 1.1); } g.moveTo(0.4, 0.35); g.lineTo(0.95, -0.2); g.lineTo(0.78, -0.35); g.lineTo(0.3, 0.05); }
  g.fill(); g.restore();
}
const LARGE = v => v < 0.38 ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.38) / 0.62, 1.9))); // demi-largeur de l'écu selon la hauteur
function ecuPath(g, x, y, w, h) { g.beginPath(); for (let i = 0; i <= 30; i++) g.lineTo(x + w / 2 + w / 2 * LARGE(i / 30), y + h * i / 30); for (let i = 30; i >= 0; i--) g.lineTo(x + w / 2 - w / 2 * LARGE(i / 30), y + h * i / 30); g.closePath(); }
function armes(g, w, h, A) { champ(g, w, h, A); g.fillStyle = A.c[1]; g.beginPath(); g.arc(w / 2, h * 0.4, w * 0.3, 0, TAU); g.fill(); g.lineWidth = w * 0.02; g.strokeStyle = A.c[0]; g.stroke(); meuble(g, w / 2, h * 0.4, w * 0.2, A.f, A.c[0]); }
function ecu(g, x, y, w, A, bord = C.os) { const h = w * 1.22; g.save(); ecuPath(g, x, y, w, h); g.save(); g.clip(); g.translate(x, y); armes(g, w, h, A); g.restore(); ecuPath(g, x, y, w, h); g.lineWidth = w * 0.045; g.strokeStyle = bord; g.stroke(); g.restore(); return h; }
/* tissu de la housse : armes semées, usure légère */
function drap(A) {
  return tex('drap', 512, 512, (g, w, h) => {
    const [a, b] = A.c; g.fillStyle = a; g.fillRect(0, 0, w, h);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = (i + 0.5) * w / 4, y = (j + 0.5) * h / 4; if ((i + j) % 2) { g.fillStyle = b; g.beginPath(); g.moveTo(x, y - 62); g.lineTo(x + 62, y); g.lineTo(x, y + 62); g.lineTo(x - 62, y); g.fill(); meuble(g, x, y, 27, A.f, a); } else meuble(g, x, y, 24, A.f, b); }
    g.globalAlpha = 0.05; for (let i = 0; i < 512; i += 3) { g.fillStyle = i % 2 ? '#000' : '#fff'; g.fillRect(0, i, w, 1.5); g.fillRect(i, 0, 1.5, h); } g.globalAlpha = 1;
    const d = g.getImageData(0, 0, w, h); for (let i = 0, y = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const k = 0.78 + 0.34 * fbm(x / 64, y / 64, 8, 3); d.data[i] *= k; d.data[i + 1] *= k; d.data[i + 2] *= k; } g.putImageData(d, 0, 0);
  });
}
