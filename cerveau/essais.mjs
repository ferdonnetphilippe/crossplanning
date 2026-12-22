// node cerveau/essais.mjs            tout
// node cerveau/essais.mjs plats      les plats et les régimes seulement
// node cerveau/essais.mjs palais     l'apprentissage seulement
import assert from 'node:assert/strict';
await import('./data.js'); await import('./cuisson.js'); await import('./gestes.js'); await import('./fiche.js'); await import('./engine.js');
const partie = process.argv[2] || 'tout';
const { INGREDIENTS, CERVEAUX, FAMILLES, GOUTS } = SAVOIR, CATS = new Set(INGREDIENTS.map(i => i.cat));
assert.equal(CERVEAUX.length, 20);
assert.equal(new Set(INGREDIENTS.map(i => i.nom)).size, INGREDIENTS.length, 'noms en double');
for (const i of INGREDIENTS) { assert(i.cer.length, i.nom); for (const x of i.cer) assert(CERVEAUX.some(c => c.id === x), i.nom); for (const f in i.ar) assert(f in FAMILLES, i.nom + f); for (const g in i.go) assert(g in GOUTS, i.nom + g); assert(/^[HGLAPKD]+$/.test(i.roles), i.nom); assert(/^[1-4]+$/.test(i.sai), i.nom + i.sai); assert(/^[A-Zrvobhxws]*$/.test(i.fl), i.nom + i.fl); }
for (const c of CERVEAUX) for (const a of c.aime) { const i = INGREDIENTS.find(i => i.nom === a); assert(i, c.nom + ' : ' + a); assert(i.cer.includes(c.id), c.nom + ' : hors garde-manger ' + a); }
// Intuitions : héros, cuissons et partenaires existent, et chacune peut vraiment apparaître
if (partie !== 'palais') for (const c of CERVEAUX) for (const x of c.idees) {
  assert(/[.]$/.test(x.dit), 'phrase coupée : ' + x.dit);
  const H = INGREDIENTS.filter(i => i.roles.includes('H') && (x.h.includes(i.nom) || x.h.includes(i.cat)));
  for (const h of x.h) assert(CATS.has(h) || INGREDIENTS.some(i => i.nom === h), c.nom + ' : héros ' + h);
  for (const a of x.p) { const i = INGREDIENTS.find(i => i.nom === a); if (!i || !i.cer.includes(c.id) || !/[GLAPK]/.test(i.roles)) { console.log('À CORRIGER', c.nom, a, i ? 'hors garde-manger' : 'absent'); process.exitCode = 1; } }
  if (!H.some(h => x.t.some(t => CUISSON.pour(h).includes(t)))) { console.log('CUISSON IMPOSSIBLE', c.nom, x.dit); process.exitCode = 1; }
  let vu = false; for (let g = 0; g < 40 && !vu; g++) vu = new Pollen().reflechir([H[g % H.length]], { cerveau: c.id, graine: g, saison: g % 4 + 1, tours: 1 }).plats.some(p => p.idee === x.dit);
  if (!vu) { console.log('JAMAIS VUE', c.nom, x.dit); process.exitCode = 1; }
}
const T = new Pollen(), nom = t => T.lire(t).trouves.map(i => i.nom);
assert.deepEqual(nom('Carottes, œufs et tomates'), ['carotte', 'œuf', 'tomate']);
assert.deepEqual(nom('patate douce et citron vert'), ['patate douce', 'citron vert']);
assert.deepEqual(nom('un bœuf au poivre de Sichuan'), ['bœuf', 'poivre de sichuan']);
assert.equal(T.lire('steak au poivre de Sichuan').classique.nom, 'steak au poivre'); assert.deepEqual(nom('steak au poivre de Sichuan'), ['poivre de sichuan']);
assert.deepEqual(nom('blanquette de veau revue'), []); assert.equal(T.reflechir('mafé de crevettes', { graine: 1 }).plats[0].heros.nom, 'crevette');
assert.deepEqual(T.lire('agneau et salsifis').inconnus, ['salsifis']);
if (partie !== 'palais') {
// Fiche technique : complète, à l'échelle, et rien d'interdit n'y rentre par les denrées ajoutées
const vusG = new Set();
function fiches(p, r) {
  const f = p.recette; assert(f.phases.length >= 4 && f.denrees.length >= 2, p.nom); f.gestes.forEach(g => vusG.add(g.nom));
  for (const x of f.phases) { assert(x.etapes.length && x.controle && x.titre, p.nom); for (const e of x.etapes) assert(/^[A-ZÉÀŒ].*[.)]$/.test(e), p.nom + ' : ' + e); }
  { const u = f.phases.findIndex(x => x.etapes.some(e => /et la sauce|ajouter la sauce|(Porter|Réduire) la sauce/.test(e))), s = f.phases.findIndex(x => /^Réaliser la sauce/.test(x.titre)); if (u >= 0) assert(s >= 0 && s < u, 'sauce utilisée avant d\'être faite : ' + p.nom); }
  const txt = JSON.stringify(f.phases), K = p.roles.K; if (K?.cat === 'legsec') assert(/ébullition/.test(txt), 'croquant jamais cuit : ' + p.nom);
  if (p.o.dessert && p.tech !== 'four' && p.roles.G?.cat === 'pate') assert(/Garnir (la|le|les)/.test(txt), 'pâte jamais garnie : ' + p.nom);
  for (const [, l] of f.denrees) assert.equal(new Set(l.map(x => x[0])).size + (l.filter((x, n) => l.findIndex(y => y[0] === x[0]) < n && /huile|eau|sel|oignon|bouquet/.test(x[0])).length), l.length, 'denrée en double : ' + p.nom + JSON.stringify(l));
  for (const n of [1, 4, 8]) for (const [, l] of f.denrees) for (const [a, q] of l) assert(/^([\d,]+ ?[¼½¾]?|[¼½¾]) \S/.test(FICHE.qte(q, n)), p.nom + ' : ' + a + ' ' + q);
  const I = { 'végan': /[DEFCM]/, 'sans œuf': /E/, 'sans lait': /D/, 'sans fruits à coque': /N/, 'sans arachide': /P/, 'sans sésame': /Z/, 'sans gluten': /G/ }; if (I[r]) assert(!I[r].test(f.codes), r + ' ' + p.nom + ' ' + f.codes);
}
// Classiques : reconnus par leur nom, âme conservée, régimes respectés, rang exact
let trois = 0;
for (const [n, cl] of SAVOIR.CLASSIQUES.entries()) {
  for (const a of [...cl.h, ...cl.ame]) assert(T.trouve(a), cl.nom + ' : ' + a); assert(CERVEAUX.some(c => c.id === cl.c));
  for (const a of cl.alias) assert.equal(T.lire(a + ' revue').classique, cl, a);
  const q = T.reflechir(cl.nom + ' revue', { graine: n, saison: n % 4 + 1, exigeant: n % 9 === 0, tours: n % 9 ? 1 : undefined }); assert(q.plats.length, cl.nom); for (const p of q.plats) assert(p.rang >= 0 && p.rang < 1, 'rang ' + cl.nom); trois += q.plats.length === 3; assert.deepEqual(q.lu.inconnus, [], cl.nom);
  for (const p of q.plats) { const l = [p.heros, ...p.partenaires].map(i => i.nom); for (const a of cl.ame) assert(l.includes(a), cl.nom + ' perd ' + a); if (q.o.exigeant && !q.faute) assert(p.rang >= .9); assert(!/undefined|NaN/.test(JSON.stringify([p.recette, p.classique, p.nom]))); fiches(p); }
  const v = T.reflechir(cl.nom, { graine: n, regimes: ['végan'], saison: 3, tours: 1 }); assert(v.plats.length, 'végan ' + cl.nom);
  for (const p of v.plats) fiches(p, 'végan');
  for (const p of v.plats) for (const i of [p.heros, ...p.partenaires]) assert(!/[vwDE]/.test(i.fl), 'végan ' + cl.nom + ' ' + i.nom);
}
console.log(trois + ' classiques sur', SAVOIR.CLASSIQUES.length, 'reçoivent trois versions'); assert(trois > SAVOIR.CLASSIQUES.length * .9);
// Familles : n'importe quel ingrédient dans n'importe quelle forme, salée ou sucrée
for (const [n, f] of SAVOIR.FORMES.entries()) for (const m of f.mots) for (const i of ['poireau', 'lotte', 'mangue', '']) {
  const q = T.reflechir(m + ' ' + i, { graine: n, saison: 2, tours: 1 }); assert(q.lu.classique, m); assert(q.plats.length, m + ' ' + i); assert.deepEqual(q.lu.inconnus, [], m + ' ' + i);
  if (i) for (const p of q.plats) assert([p.heros, ...p.partenaires].some(x => x.nom === i), m + ' perd ' + i); for (const p of q.plats) assert(!/undefined|NaN/.test(JSON.stringify([p.recette, p.classique, p.nom])), p.nom);
}
// Un plat inconnu s'apprend, se réinterprète et survit à la sauvegarde
{ const X = new Pollen(); assert.deepEqual(X.lire('fricandeau du pays').classique, null); assert(X.apprendrePlat({ nom: 'Truc', texte: 'zzz' }).erreur); assert(X.apprendrePlat({ nom: 'Pot-au-feu', texte: 'bœuf, carotte' }).erreur);
  assert(X.apprendrePlat({ nom: 'Fricandeau du pays', texte: 'veau, lard, oseille, vin blanc', cuit: 'en cocotte' }).plat); const Y = Pollen.charger(JSON.stringify(X.m)); assert.equal(JSON.stringify(Y.m.plats), JSON.stringify(X.m.plats));
  const p = Y.reflechir('fricandeau du pays revu', { graine: 1 }).plats[0]; assert.equal(p.classique.nom, 'Fricandeau du pays'); assert(p.partenaires.some(i => i.nom === 'lard')); }
assert.equal(T.lire('veau, crème').classique, null); assert.equal(T.lire('tarte aux poireaux et chèvre').classique.h[0], 'poireau'); assert.deepEqual(nom('tarte aux poireaux et chèvre'), ['fromage de chèvre']); for (const q of ['quiche aux poireaux', 'gratin de panais', 'quiche lorraine']) for (const p of T.reflechir(q, { graine: 2, saison: 4 }).plats) assert.equal(p.tech, 'four'); assert.equal(T.lire('tarte à la mangue').classique.dessert, true);
for (const q of ['', 'veau', 'fraise', 'aubergine, tomate']) for (const c of [null, 'g']) { const x = T.reflechir(q, { graine: 5, saison: 3, exigeant: true, cerveau: c }); assert(x.plats.length, 'exigeant vide ' + q); if (!c) assert(!x.faute, 'trop peu d’idées ' + q); if (!x.faute) for (const p of x.plats) assert(p.rang >= .9 && p.rang < 1); }
// Tous les héros, tous les régimes : aucun interdit ne passe, aucune recette vide
const R = { 'végan': /[vwDE]/, 'végétarien': /v/, 'sans porc': /x/, 'sans gluten': /G/, 'sans lait': /D/, 'sans fruits à coque': /N/, 'sans arachide': /P/, 'sans alcool': /o/, 'sans sésame': /Z/ };
let n = 0;
for (const r of [null, ...Object.keys(R)]) for (const h of INGREDIENTS.filter(i => i.roles.includes('H'))) for (const audace of [0, 1, 2]) {
  const q = T.reflechir([h], { regimes: r ? [r] : [], audace, saison: 2, graine: ++n, tours: 1 });
  assert(q.plats.length, 'aucun plat ' + h.nom + r); for (const p of q.plats) assert(p.rang >= 0 && p.rang < 1);
  for (const p of q.plats) { if (r) for (const i of [p.heros, ...p.partenaires]) assert(!R[r].test(i.fl), r + ' ' + i.nom); assert(!/undefined|NaN/.test(JSON.stringify(p.recette) + p.nom + p.essai + p.objection), p.nom);
    fiches(p, r);
    assert(p.tech !== 'cru' || p.heros.fl.includes('r'), 'cru interdit ' + p.nom); }
}
console.log(vusG.size, 'gestes utilisés sur', GESTES.length, '| jamais cités :', GESTES.filter(g => !vusG.has(g.nom)).map(g => g.nom).join(', ') || 'aucun');
console.log(INGREDIENTS.length, 'ingrédients,', n, 'demandes : plats conformes');
}
if (partie !== 'plats') {
// Apprentissage : un accord aimé remonte, un accord raté descend
const A = new Pollen(), o = { saison: 3, graine: 7 }; const p = A.reflechir('agneau', o).plats[0];
const v0 = A.vote(p.cerveau, p.heros, p.partenaires, p.o).note; for (let i = 0; i < 4; i++) A.gouter(p, 1); assert(A.vote(p.cerveau, p.heros, p.partenaires, p.o).note > v0);
const B = new Pollen(), k = B.reflechir('agneau', o).plats[0]; for (let i = 0; i < 4; i++) B.gouter(k, 0); assert(B.vote(k.cerveau, k.heros, k.partenaires, k.o).note < v0);
// Personnes simulées aux goûts différents : 60 plats goûtés, puis jugement sur 180 plats jamais goûtés.
// tri = chance qu'un plat aimé soit mieux noté qu'un plat rejeté (0,5 = hasard).
const PALAIS = { 'aime le piquant': p => p.partenaires.some(i => i.go.p >= 2), 'fuit le très salé': p => !p.partenaires.some(i => i.go.l >= 3), 'aime les herbes': p => p.partenaires.some(i => i.cat === 'herbe'), 'fuit l’amer': p => !p.partenaires.some(i => i.go.m) };
const neufs = Array.from({ length: 60 }, (_, g) => new Pollen().reflechir('', { saison: 2, graine: 5000 + g, tours: 1 }).plats).flat();
const tri = (X, f) => { const a = neufs.filter(f).map(p => X.conseil(p)), b = neufs.filter(p => !f(p)).map(p => X.conseil(p)); let s = 0; a.forEach(x => b.forEach(y => s += x > y ? 1 : x === y ? .5 : 0)); return s / a.length / b.length; };
let C; for (const [n, f] of Object.entries(PALAIS)) {
  let avant = tri(new Pollen(), f), apres = 0, d = 0, z = 0; const N = 4;  // moyenne de 4 vies différentes
  for (let vie = 0; vie < N; vie++) { C = new Pollen();
    for (let g = 0; g < 60; g++) { const q = C.reflechir('', { saison: 2, graine: vie * 1000 + g, tours: 1 }).plats[0], y = f(q) ? 1 : 0; if (g < 15) d += y; if (g >= 45) z += y; C.gouter(q, y); }
    apres += tri(C, f) / N; }
  console.log(n.padEnd(20), 'tri', avant.toFixed(2), '->', apres.toFixed(2), '| plats aimés au début', Math.round(d / N / .15) + ' %, à la fin', Math.round(z / N / .15) + ' %');
  if (!(apres > avant + .1 && apres > .65 && z >= d)) { console.log('  trop faible'); process.exitCode = 1; }
}
assert(C.m.nuits === 12 && C.m.reve);
// Sauvegarde et restauration
C.apprendre({ nom: 'Salsifis', cat: 'legume', ar: { S: 2 }, go: { s: 1 }, al: 'Y' }); const D = Pollen.charger(JSON.stringify(C.m));
assert.equal(D.lire('salsifis').trouves[0].nom, 'salsifis'); assert.equal(D.trouve('salsifis').fl, 'Y'); assert.deepEqual(D.m.syn, C.m.syn); assert.deepEqual(D.m.palais, C.m.palais); assert(D.m.reve, 'rêve perdu'); assert.throws(() => Pollen.charger('{}'));
console.log('apprentissage et sauvegarde : tout passe');
}
if (partie === 'exemples') for (const q of ['agneau', 'aubergine et tomate', 'cabillaud', 'fraise', 'poulet, gingembre']) { console.log('\n##', q); for (const p of new Pollen().reflechir(q, { saison: 4, graine: 3 }).plats) console.log('-', p.cerveau.nom, Math.round(p.note * 100), p.nom, '|', p.objection); }
