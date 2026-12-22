// Pollen : le moteur. Aucun serveur, aucune dépendance.
// Vingt cerveaux proposent, votent, puis apprennent de ce que la personne a goûté.
(function (root) {
  const { INGREDIENTS, CLASSIQUES, FORMES, CERVEAUX, FAMILLES, GOUTS, ALLERGENES } = root.SAVOIR;
  const norm = s => ' ' + s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim().split(' ').map(m => m.length > 3 ? m.replace(/[sx]$/, '') : m).join(' ') + ' ';
  const borne = (x, a, b) => Math.max(a, Math.min(b, x));
  const sig = x => 1 / (1 + Math.exp(-x));
  const moy = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const cle = (a, b) => a < b ? a + '×' + b : b + '×' + a;
  const alea = g => () => { g |= 0; g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const VIANDES = ['boeuf', 'braise', 'agneau', 'porc', 'volaille', 'canard', 'hache'], MER = ['poisson', 'mer'];
  const de = n => /^[aeiouyéèêœ]/i.test(n) ? 'd\'' + n : 'de ' + n;
  // Natures d'ingrédients que la personne peut aimer ou fuir en bloc
  const NATURES = ['herbe', 'epice', 'alliace', 'condiment', 'noix', 'fruit', 'laitage', 'charcut', 'fromage'];
  const DOUX = ['fruit', 'chocolat', 'lait'];
  const TRAITS = ['pont', 'contraste', 'équilibre', 'saison', 'tradition', 'audace'];

  const neuf = () => ({ v: 1, w: {}, foi: {}, syn: {}, palais: {}, appris: [], plats: [], carnet: [], age: 0, nuits: 0, reve: null, dernierSommeil: 0 });
  const saisonDe = d => [4, 4, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4][d.getMonth()];

  function pont(a, b) {           // cosinus entre profils aromatiques, 0 à 1
    let p = 0, x = 0, y = 0;
    for (const f in FAMILLES) { const i = a.ar[f] || 0, j = b.ar[f] || 0; p += i * j; x += i * i; y += j * j; }
    return x && y ? p / Math.sqrt(x * y) : 0;
  }
  const communes = (a, b) => Object.keys(FAMILLES).filter(f => a.ar[f] && b.ar[f]);
  function somme(l) { const o = {}; l.forEach(i => { for (const g in i.go) o[g] = Math.max(o[g] || 0, i.go[g]); }); return o; }

  class Pollen {
    constructor(m) { this.m = Object.assign(neuf(), m || {}); }
    get tous() { return INGREDIENTS.concat(this.m.appris); }
    trouve(nom) { return this.tous.find(i => i.nom === nom); }
    get classiques() { return CLASSIQUES.concat(this.m.plats); }
    poids(c) { return this.m.w[c.id] || c.w; }
    foi(c) { return this.m.foi[c.id] ?? 1; }
    syn(a, b) { return this.m.syn[cle(a.nom, b.nom)] || 0; }

    // Lire une phrase : ingrédients connus, cuisines, mots inconnus
    lire(texte) {
      let t = norm(texte); const vus = [], l = [];
      // un classique cité par son nom passe avant ses ingrédients
      let classique = null, d = 0, n = 0;
      this.classiques.forEach(c => c.alias.forEach(a => { const x = norm(a), p = t.indexOf(x); if (p >= 0 && x.length > n) { classique = c; d = p; n = x.length; } }));
      this.tous.forEach(i => i.alias.forEach(a => l.push([norm(a), i])));
      l.sort((a, b) => b[0].length - a[0].length);
      for (const [a, i] of l) { const p = t.indexOf(a); if (p >= 0) { if (!vus.some(v => v.i === i)) vus.push({ i, p, fin: p + a.length }); t = t.slice(0, p) + ' ' + '#'.repeat(a.length - 2) + ' ' + t.slice(p + a.length); } }
      if (classique) { for (let k = vus.length; k--;) if (vus[k].p >= d && vus[k].fin <= d + n) vus.splice(k, 1); t = t.slice(0, d) + ' ' + t.slice(d + n - 1); }
      vus.sort((a, b) => a.p - b.p);
      const vides = new Set('avec sans pour une les des aux dans sur plat recette idee envie faire cuisine cuisiner veux voudrai voudrais manger soir midi chose quelque frai fraiche grille roti dessert personne reste j ai et ou un de du la le l d a au en je mon ma mes frigo aujourd hui base de quoi que tout tres peu bon bonne menu entree reinvente reinventee orne garni garnie tarte tourte quiche gratin soupe veloute potage salade curry risotto tajine tagine couscous pizza burger sandwich lasagne cannelloni pate spaghetti tagliatelle linguine macaroni couscou ravioli tartare carpaccio brochette papillote daube ragout civet fricassee saute beignet croquette friture puree ecrase souffle terrine flan parmentier crumble clafoutis crepe galette gateau cake compote mousse wok rizotto pilaf paella blanquette sucree revu revue revisite revisitee version moderne nouvelle nouveau nouveaute classique facon quelle est ce comment moi invente cree vegetarien vegan piece'.split(' '));
      const inconnus = t.split(' ').filter(m => m.length > 3 && !m.includes('#') && !vides.has(m) && !/^\d/.test(m));
      // sinon, une famille de plats (tarte, gratin, curry…) avec les ingrédients cités
      const mots = norm(texte).trim().split(' '), f = !classique && FORMES.find(f => f.mots.some(m => mots.slice(0, 2).includes(norm(m).trim())));
      if (f) {
        const l = vus.map(v => v.i), chef = l.filter(i => i.roles.includes('H') && !f.ame.includes(i.nom)), sucre = !!f.as && (/\b(dessert|sucre|sucree)\b/.test(norm(texte)) || (chef.length > 0 && chef.every(i => DOUX.includes(i.cat))));
        const h = chef[0] || this.trouve(sucre ? f.hs : f.h), ame = (sucre ? f.as : f.ame).filter(n => n !== h.nom);
        classique = { nom: texte.trim().replace(/\s+(revue?s?|revisitée?s?|réinventée?s?)$/i, '').slice(0, 80), alias: [], c: null, h: [h.nom], cuit: f.cuit, ame, dessert: sucre, forme: true, garde: `L'esprit du plat : ${[h.nom, ...ame].join(', ')}.` };
        for (let k = vus.length; k--;) if (vus[k].i === h) vus.splice(k, 1);
      }
      const brut = texte.split(/[^\p{L}]+/u);
      return { trouves: vus.map(v => v.i), inconnus: [...new Set(inconnus)].slice(0, 4).map(m => brut.find(b => norm(b).trim() === m) || m), classique, dessert: /\b(dessert|gouter|sucre)\b/.test(norm(texte)) };
    }

    permis(i, o) {
      const f = i.fl, r = o.regimes || [], a = k => r.includes(k);
      if ((a('végétarien') || a('végan')) && f.includes('v')) return false;
      if (a('végan') && /[wDE]/.test(f)) return false;
      if (a('sans porc') && f.includes('x')) return false;
      if (a('sans alcool') && f.includes('o')) return false;
      const c = { 'sans gluten': 'G', 'sans lait': 'D', 'sans œuf': 'E', 'sans fruits à coque': 'N', 'sans arachide': 'P', 'sans crustacés': 'C', 'sans soja': 'S', 'sans sésame': 'Z', 'sans poisson': 'F' };
      return !r.some(k => c[k] && f.includes(c[k]));
    }

    traits(c, h, ps, o) {
      const l = [h, ...ps], g = somme(l), hg = Object.keys(h.go);
      const ponts = ps.map(p => pont(h, p));
      const neufs = Object.keys(g).filter(k => !hg.includes(k)).length;
      const lourd = (g.g || 0) >= 3 && (g.a || 0) < 2 ? .5 : 0, sale = l.filter(i => (i.go.l || 0) >= 3).length > 1 ? .35 : 0;
      const nb = Object.keys(g).length;
      return [moy(ponts), borne(neufs / 4, 0, 1), borne(nb / 5 - lourd - sale, 0, 1),
        moy(l.map(i => i.sai.includes(o.saison) ? 1 : 0)), moy(l.map(i => i.cer.includes(c.id) ? 1 : 0)),
        moy(ps.map(p => [...p.cer].some(x => h.cer.includes(x)) ? 0 : 1))];
    }
    memoire(h, ps) { const l = [h, ...ps], s = []; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) s.push(this.syn(l[i], l[j])); return moy(s) * 3 + moy(l.map(i => this.m.palais['i:' + i.nom] || 0)) * 4 + Object.keys(GOUTS).reduce((t, k) => t + (this.m.palais['g:' + k] || 0) * this.presence(l, k), 0)
      + NATURES.reduce((t, k) => t + (this.m.palais['c:' + k] || 0) * (ps.some(i => i.cat === k) ? .5 : -.5), 0); }
    presence(l, k) { return l.some(i => (i.go[k] || 0) >= 2) ? .5 : l.some(i => i.go[k]) ? 0 : -.5; }
    // Le palais de la personne : une préférence par ingrédient, une par goût
    gout(i) { const p = this.m.palais, g = Object.keys(i.go); return (p['i:' + i.nom] || 0) + (p['c:' + i.cat] || 0) + g.reduce((s, x) => s + (p['g:' + x] || 0), 0); }
    vote(c, h, ps, o) {
      const f = this.traits(c, h, ps, o), w = this.poids(c);
      return { note: sig(f.reduce((s, x, i) => s + (x - .5) * w[i], 0) * 1.1 + this.memoire(h, ps)), f };
    }

    propose(c, h, dispo, o, r) {
      const desert = o.dessert, prises = [], g = {}; const ajoute = i => { prises.push(i); };
      const marin = MER.includes(h.cat), viande = VIANDES.includes(h.cat);
      const convient = i => i !== h && !prises.includes(i) && this.permis(i, o) && !(c.id === 'n' && i.nom === 'ail' && !dispo.includes(i)) && (!desert || i.roles.includes('D') || dispo.includes(i))
        && !(!desert && i.fl.includes('s') && !dispo.includes(i)) && !(i.fl.includes('b') && !viande) && !(i.fl.includes('h') && !marin) && !(marin && i.cat === 'fromage')
        && !(viande && i.cat === 'algue');
      const roles = desert ? ['L', 'A', 'P', 'K'] : ['G', 'L', 'A', 'P', 'K'];
      const bases = ['riz', 'grain', 'pates', 'pain'];
      // les ingrédients demandés passent d'abord, chacun dans un rôle libre
      for (const i of dispo) { if (i === h || !this.permis(i, o)) continue; const k = roles.find(x => !g[x] && i.roles.includes(x)); if (k) g[k] = i; else (g.plus = g.plus || []).push(i); ajoute(i); }
      // une intuition du cerveau, si elle convient au héros, au régime et au palais : elle entre entière ou pas du tout
      const plein = l => l.map(n => this.trouve(n)), libre = dispo.filter(i => i !== h).length < 2;
      const idees = desert || !libre ? [] : c.idees.filter(x => (x.h.includes(h.nom) || x.h.includes(h.cat)) && plein(x.p).every(i => i === h || prises.includes(i) || convient(i)) && moy(plein(x.p).map(i => this.gout(i))) > -.15);
      const idee = r() < (o.cerveau ? 1 : o.audace > 1 ? .5 : .85) ? idees[Math.floor(r() * idees.length)] || null : null;
      if (idee) for (const i of plein(idee.p)) { if (i === h || prises.includes(i)) continue; const k = roles.find(x => !g[x] && i.roles.includes(x)); if (k) g[k] = i; else (g.plus = g.plus || []).push(i); ajoute(i); }
      const saut = o.audace > 1 ? roles[Math.floor(r() * roles.length)] : null;
      for (const k of roles) {
        if (g[k]) continue;
        let m = null, mx = -9;
        for (const i of this.tous) {
          if (!i.roles.includes(k) || !convient(i)) continue;
          if (k === 'G' && bases.includes(h.cat) && bases.includes(i.cat)) continue;
          if (['L', 'P', 'K'].includes(k) && ['wasabi', 'nori'].includes(i.nom) && viande) continue;
          const chezLui = i.cer.includes(c.id);
          if (k !== saut && !chezLui) continue;
          if (k === saut && (chezLui || pont(h, i) < .45)) continue;
          if (k === 'K' && [h, ...prises].some(p => /[PZ]/.test(p.fl) && /[PZ]/.test(i.fl))) continue;
          const w = this.poids(c), l = [h, ...prises], got = somme(l);
          const apport = Object.keys(i.go).filter(x => !got[x]).length;
          const lourd = (i.go.g || 0) >= 3 && (got.g || 0) >= 3 ? .8 : 0, sel = (i.go.l || 0) >= 3 && (got.l || 0) >= 3 ? 1.2 : 0;
          const s = w[0] * pont(h, i) + w[1] * apport * .35 + w[3] * (i.sai.includes(o.saison) ? .4 : -1)
            + moy(l.map(x => this.syn(x, i))) * 3 + (i.cer.length < 5 ? .35 : 0) + this.gout(i) * 1.2 - (i.cat === 'alliace' ? .5 : 0) + (c.aime.includes(i.nom) ? .4 : 0) - lourd - sel + r() * (.7 + o.audace * .35);
          if (s > mx) { mx = s; m = i; }
        }
        if (m) { g[k] = m; ajoute(m); }
      }
      if (o.audace === 0 && g.K && !dispo.includes(g.K) && !(idee && idee.p.includes(g.K.nom))) { prises.splice(prises.indexOf(g.K), 1); delete g.K; }
      const T = root.CUISSON.pour(h, desert), tech = (idee && idee.t.find(t => T.includes(t))) || c.tech.find(t => T.includes(t)) || T[0];
      return { cerveau: c, heros: h, roles: g, partenaires: prises, tech, idee: idee && idee.p.every(x => x === h.nom || prises.some(i => i.nom === x)) ? idee.dit : null };
    }

    // Réinterpréter un classique : garder son âme, changer la cuisson ou la maison
    revisiter(cl, c, plus, o, r) {
      const RELAIS = { crème: 'lait de coco', beurre: 'huile d\'olive', 'beurre noisette': 'huile d\'olive', lard: 'champignon', yaourt: 'tahini', 'nuoc-mâm': 'sauce soja', 'vin rouge': 'vinaigre balsamique', 'vin blanc': 'verjus', miel: 'sirop d\'érable', 'jus de viande': 'champignon', 'fumet de poisson': 'fenouil' };
      const H = cl.h.map(n => this.trouve(n)), ok = H.filter(i => this.permis(i, o)), change = [], perdus = [];
      let h = ok.length > 1 && r() < .5 ? ok[1] : ok[0];
      const voulu = !cl.forme && plus.find(i => VIANDES.concat(MER, 'tofu').includes(i.cat));
      if (voulu && voulu !== H[0]) { h = voulu; change.push(`${h.nom} au lieu de ${H[0].nom}`); }
      else if (!h) { h = (o.dessert ? ['poire', 'mangue', 'pomme'] : ['céleri-rave', 'champignon', 'chou-fleur']).map(n => this.trouve(n)).filter(i => !cl.ame.includes(i.nom) && this.permis(i, o))[Math.floor(r() * 2)]; change.push(`${h.nom} à la place de ${H[0].nom}`); }
      else if (h !== H[0]) change.push(`${h.nom} au lieu de ${H[0].nom}`);
      const ame = [];
      for (const n of cl.ame) { let i = this.trouve(n); if (!this.permis(i, o)) { const s = RELAIS[n] && this.trouve(RELAIS[n]); if (s && this.permis(s, o)) { change.push(`${s.nom} à la place de ${n}`); i = s; } else { perdus.push(n); continue; } } if (i !== h && !ame.includes(i)) ame.push(i); }
      const p = this.propose(c, h, [h, ...ame, ...plus.filter(i => i !== h && !ame.includes(i))], o, r);
      const T = root.CUISSON.pour(h, o.dessert), t = T.filter(x => c.tech.includes(x)); if (t.length) p.tech = t[Math.floor(r() * t.length)];
      // une tarte reste au four, une soupe reste une soupe : la forme fait partie de l'âme
      const four = /gratin|en croûte|fond cuit/.test(cl.cuit) || ame.some(i => i.cat === 'pate') && !/frit|vapeur|poché/.test(cl.cuit) || (cl.forme && /au four/.test(cl.cuit)), soupe = /soupe|bouillon|mixé/.test(cl.cuit) && !/cru/.test(cl.cuit);
      const garde = ['chocolat', 'lait', 'acide', 'noix'].includes(h.cat) ? null : four ? 'four' : soupe && !o.dessert ? 'soupe' : null;
      if (garde) { p.tech = garde; p.verrou = true; change.push(garde === 'four' ? 'la forme reste, l\'accord change' : 'le bouillon reste, l\'accord change'); }
      else change.push(`cuisson ${root.CUISSON.titre[p.tech]} (d'origine : ${cl.cuit})`);
      const neufs = p.partenaires.filter(i => !ame.includes(i)); if (neufs.length) change.push('on ajoute ' + neufs.map(i => i.nom).join(', '));
      p.classique = { nom: cl.nom, garde: perdus.length ? `${cl.garde} Votre régime retire : ${perdus.join(', ')}.` : cl.garde, change }; p.ame = ame; return p;
    }

    // Le conseil : 20 propositions, 20 votes sur chacune, 3 plats bien différents
    reflechir(demande, o = {}) {
      o = Object.assign({ regimes: [], audace: 1, exigeant: false, saison: saisonDe(new Date()), graine: Date.now(), cerveau: null }, o);
      const r = alea(o.graine), lu = typeof demande === 'string' ? this.lire(demande) : { trouves: demande, inconnus: [] };
      const refuses = lu.trouves.filter(i => !this.permis(i, o)); const dispo = lu.trouves.filter(i => this.permis(i, o));
      const ordre = ['boeuf', 'braise', 'agneau', 'porc', 'volaille', 'canard', 'poisson', 'mer', 'tofu', 'fromage', 'oeuf'];
      o.dessert = o.dessert ?? (lu.dessert || (lu.classique && (lu.classique.dessert ?? DOUX.includes(this.trouve(lu.classique.h[0]).cat))) ||  (dispo.length > 0 && dispo.every(i => i.roles.includes('D')) && dispo.some(i => DOUX.includes(i.cat))));
      const peut = i => i.roles.includes('H') && (o.dessert ? DOUX.includes(i.cat) : !['chocolat', 'lait'].includes(i.cat));
      let h = o.dessert ? dispo.find(peut) : dispo.filter(peut).sort((a, b) => ((ordre.indexOf(a.cat) + 99) % 99) - ((ordre.indexOf(b.cat) + 99) % 99))[0];
      const cerveaux = o.cerveau ? CERVEAUX.filter(c => c.id === o.cerveau) : CERVEAUX;
      const cl = lu.classique, tour = () => cerveaux.map(c => {
        if (cl) return this.revisiter(cl, c, dispo, o, r);
        let hh = h;
        if (!hh) { const l = this.tous.filter(i => peut(i) && i.cer.includes(c.id) && this.permis(i, o) && i.sai.includes(o.saison) && (o.dessert || i.cat !== 'fruit')); const li = l.filter(i => c.idees.some(x => x.h.includes(i.nom) || x.h.includes(i.cat))), m = li.length && r() < .7 ? li : l; hh = m[Math.floor(r() * m.length)]; }
        return hh && this.propose(c, hh, dispo, o, r);
      }).filter(Boolean).map(p => {
        p.votes = CERVEAUX.map(c => Object.assign({ c }, this.vote(c, p.heros, p.partenaires, o)));
        const tot = p.votes.reduce((s, v) => s + this.foi(v.c), 0);
        p.note = p.votes.reduce((s, v) => s + v.note * this.foi(v.c), 0) / tot;
        p.o = { saison: o.saison, dessert: o.dessert, regimes: o.regimes }; p.demandes = dispo.concat(p.ame || []);
        return p;
      });
      const ordonne = l => l.sort((a, b) => b.note + this.foi(b.cerveau) * .05 + (b.heros.cer.includes(b.cerveau.id) ? .1 : 0) + (b.idee ? .08 : 0) - (a.idee ? .08 : 0) - a.note - this.foi(a.cerveau) * .05 - (a.heros.cer.includes(a.cerveau.id) ? .1 : 0));
      // Le rang : part des idées différentes, imaginées pour la même demande, que ce plat dépasse
      const props = tour(), vues = new Map(), signe = p => p.heros.nom + p.tech + p.partenaires.map(i => i.nom).sort().join();
      props.forEach(p => vues.set(signe(p), p)); for (let n = 1, N = o.tours || (cerveaux.length > 1 ? 16 : 120); n < N; n++) tour().forEach(p => { if (!vues.has(signe(p))) vues.set(signe(p), p); });
      const bassin = [...vues.values()], notes = bassin.map(p => p.note).sort((a, b) => a - b);
      const rang = p => { let a = 0, b = notes.length; while (a < b) { const m = a + b >> 1; notes[m] < p.note ? a = m + 1 : b = m; } return a / notes.length; };
      bassin.concat(props).forEach(p => { p.rang = rang(p); });
      const hauts = bassin.filter(p => p.rang >= .9), faute = o.exigeant && !hauts.length && bassin.length > 0;
      const liste = !o.exigeant ? ordonne(props) : faute ? [bassin.reduce((a, b) => b.note > a.note ? b : a)] : ordonne(hauts), choix = [], pris = new Set(dispo.concat(cl ? cl.ame.map(n => this.trouve(n)) : []));
      for (const p of liste) { if (choix.length === 3) break; if (choix.every(q => (cerveaux.length === 1 || q.cerveau !== p.cerveau) && (!cl || cerveaux.length === 1 || p.verrou || q.tech !== p.tech || q.heros !== p.heros) && q.partenaires.filter(x => p.partenaires.includes(x) && !pris.has(x)).length < (cl ? 2 : 3))) choix.push(p); }
      // s'il manque des versions, on accepte la même cuisson, jamais le même cerveau ni le même accord
      for (const p of liste) { if (choix.length === 3) break; if (!choix.includes(p) && choix.every(q => signe(q) !== signe(p) && (cerveaux.length === 1 || q.cerveau !== p.cerveau) && q.partenaires.filter(x => p.partenaires.includes(x) && !pris.has(x)).length < 3)) choix.push(p); }
      return { lu, refuses, plats: choix.map(p => this.habille(p)), o, tous: bassin.length, faute };
    }

    conseil(p) { let s = 0, t = 0; for (const c of CERVEAUX) { const f = this.foi(c); s += f * this.vote(c, p.heros, p.partenaires, p.o).note; t += f; } return s / t; }

    habille(p) {
      const h = p.heros, T = root.CUISSON;
      p.nom = h.nom[0].toUpperCase() + h.nom.slice(1) + ' ' + T.titre[p.tech] + ', ' + p.partenaires.map(i => i.nom).join(', ');
      const l = [h, ...p.partenaires];
      p.recette = root.FICHE.fiche(p);
      p.allergenes = Object.keys(ALLERGENES).filter(k => p.recette.codes.includes(k) || l.some(i => i.fl.includes(k))).map(k => ALLERGENES[k]);
      const b = p.partenaires.map(i => ({ i, s: pont(h, i), f: communes(h, i) })).sort((x, y) => y.s - x.s);
      p.pont = b[0] && b[0].f.length ? b[0] : null; p.contraste = b[b.length - 1];
      const v = [...p.votes].sort((x, y) => y.note - x.note); p.pour = v.find(x => x.c !== p.cerveau); p.contre = v[v.length - 1];
      const f = p.contre.f; const k = f[3] < .75 ? 3 : f[0] < .42 ? 0 : f[2] < .6 ? 2 : f[1] < .5 ? 1 : 4;
      const sien = this.propose(p.contre.c, h, [], Object.assign({ audace: 1 }, p.o), alea(p.nom.length * 97 + this.m.age)).roles;
      const x = ['P', 'A', 'L', 'K'].find(x => sien[x] && p.roles[x] && !p.demandes.includes(p.roles[x]) && !l.includes(sien[x]));
      const g = somme(l);
      p.objection = [`Peu de parfums en commun entre « ${h.nom} » et le reste. Goûtez-les côte à côte avant de les marier.`,
        'Tout va dans le même sens. Il manque une surprise en bouche.',
        (g.g || 0) >= 3 && (g.a || 0) < 2 ? 'C\'est gras et rien ne le coupe. Gardez un acide à portée de main.' : 'L\'équilibre est fragile. Assaisonnez en deux fois, en goûtant.',
        'Ce n\'est pas la saison de tout ce qu\'il y a dans cette assiette.',
        x ? `Moi, à la place de « ${p.roles[x].nom} », j'aurais mis « ${sien[x].nom} ».` : 'Je n\'ai rien contre. Goûtez, puis on en reparle.'][k];
      p.essai = p.pont ? `Une bouchée ${de(h.nom)} avec ${p.pont.i.nom}, sans rien d'autre. Si vous en reprenez, le plat tient.` : `Une bouchée ${de(h.nom)} seule, puis avec tout. La seconde doit donner plus faim que la première.`;
      return p;
    }

    // Goûter : 1 délicieux, 0.5 correct, 0 raté. C'est ici que le cerveau change.
    gouter(p, y, mot = '', quand = Date.now()) {
      const m = this.m, l = [p.heros, ...p.partenaires]; const err = y - this.conseil(p); // écart entre le vote et la bouche
      for (const c of CERVEAUX) {
        const { note, f } = this.vote(c, p.heros, p.partenaires, p.o), e = y - note;
        m.w[c.id] = this.poids(c).map((w, i) => +borne(w + .22 * e * (f[i] - .5) - .01 * (w - c.w[i]), -1, 3).toFixed(4));
        m.foi[c.id] = +borne(this.foi(c) * Math.exp(.35 * (.25 - e * e)), .3, 3).toFixed(4);
      }
      for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
        const k = cle(l[i].nom, l[j].nom); m.syn[k] = +borne((m.syn[k] || 0) + .35 * err, -1, 1).toFixed(4);
      }
      const bouge = (k, d) => { m.palais[k] = +borne((m.palais[k] || 0) + d, -2, 2).toFixed(4); };
      l.forEach(i => bouge('i:' + i.nom, .15 * err)); Object.keys(GOUTS).forEach(k => bouge('g:' + k, .9 * err * this.presence(l, k)));
      NATURES.forEach(k => bouge('c:' + k, .15 * err * (p.partenaires.some(i => i.cat === k) ? .5 : -.5)));
      m.age++; m.carnet.unshift({ t: quand, nom: p.nom, y, mot, c: p.cerveau.id }); m.carnet.length = Math.min(m.carnet.length, 200);
      if (m.age % 5 === 0) this.dormir(quand);
      return err;
    }

    // Dormir : oublier le faible, transmettre du meilleur cerveau au moins fiable, rêver une hypothèse
    dormir(quand = Date.now()) {
      const m = this.m;
      for (const k in m.syn) { m.syn[k] = +(m.syn[k] * .96).toFixed(4); if (Math.abs(m.syn[k]) < .02) delete m.syn[k]; }
      if (m.age) {
        const t = [...CERVEAUX].sort((a, b) => this.foi(b) - this.foi(a)), a = t[0], z = t[t.length - 1];
        if (this.foi(a) > this.foi(z)) { const wa = this.poids(a); m.w[z.id] = this.poids(z).map((w, i) => +(w * .85 + wa[i] * .15).toFixed(4)); m.lecon = [a.id, z.id]; }
      }
      m.nuits++; m.dernierSommeil = quand; m.reve = this.rever(quand);
    }
    // Un rêve : une paire jamais goûtée, reliée par un même parfum ou par un ami commun
    rever(graine) {
      const r = alea(graine | 0), l = this.tous, bon = {};
      for (const k in this.m.syn) if (this.m.syn[k] > .1) { const [a, b] = k.split('×'); (bon[a] = bon[a] || []).push(b); (bon[b] = bon[b] || []).push(a); }
      let best = null;
      for (let n = 0; n < 900; n++) {
        const a = l[Math.floor(r() * l.length)], b = l[Math.floor(r() * l.length)];
        if (a === b || !a.roles.includes('H') || b.roles.includes('H') || cle(a.nom, b.nom) in this.m.syn || (MER.includes(a.cat) && b.cat === 'fromage') || (a.cat === 'fruit') !== b.roles.includes('D')) continue;
        if ((b.fl.includes('b') && !VIANDES.includes(a.cat)) || (b.fl.includes('h') && !MER.includes(a.cat))) continue;
        const ami = (bon[a.nom] || []).find(x => (bon[b.nom] || []).includes(x));
        const s = pont(a, b) + (ami ? .6 : 0) + ([...a.cer].some(x => b.cer.includes(x)) ? 0 : .3) + r() * .3;
        if (!best || s > best.s) best = { s, a: a.nom, b: b.nom, ami: ami || null, f: communes(a, b).map(f => FAMILLES[f]) };
      }
      return best;
    }
    // Apprendre un plat inconnu : son nom et ce qui le fait. Le premier ingrédient principal devient le héros.
    apprendrePlat({ nom, texte, cuit = '' }) {
      nom = String(nom).trim().slice(0, 60); const cle = norm(nom).trim(); if (cle.length < 3) return { erreur: 'Il me faut un nom.' };
      if (this.classiques.some(c => c.alias.some(a => norm(a).trim() === cle))) return { erreur: 'Je connais déjà ce plat.' };
      const l = []; for (const mot of String(texte).split(/[,;\n]+/)) for (const i of this.lire(mot).trouves) if (!l.includes(i)) l.push(i);
      const h = l.find(i => VIANDES.concat(MER, 'tofu').includes(i.cat)) || l.find(i => i.roles.includes('H')); if (!h) return { erreur: 'Il me faut au moins un ingrédient principal que je connais.' };
      const ame = l.filter(i => i !== h).slice(0, 4).map(i => i.nom); if (!ame.length) return { erreur: 'Il me faut au moins deux ingrédients que je connais.' };
      const p = { nom, alias: [nom], c: null, h: [h.nom], cuit: String(cuit).trim().slice(0, 60) || 'la vôtre', ame, dessert: DOUX.includes(h.cat) && l.every(i => i.roles.includes('D') || i.cat === 'pate' || i.cat === 'oeuf'), garde: `Vous l'avez dit : ${[h.nom, ...ame].join(', ')}.` };
      this.m.plats.push(p); return { plat: p };
    }
    apprendre({ nom, cat, ar, go, al }) {
      nom = nom.trim().toLowerCase().slice(0, 40); if (!nom || this.trouve(nom)) return null;
      const R = { legume: 'HG', fruit: 'HGD', epice: 'P', herbe: 'P', acide: 'A', sauce: 'L', noix: 'K', poisson: 'H', boeuf: 'H' }[cat]; if (!R) return null;
      const i = { nom, alias: [nom], cat, roles: R, ar, go, cer: CERVEAUX.map(c => c.id).join(''), sai: '1234', fl: (({ poisson: 'vF', boeuf: 'v' })[cat] || '') + [...String(al || '')].filter(k => k in ALLERGENES).join(''), appris: true };
      this.m.appris.push(i); return i;
    }
    static norm(s) { return norm(s); }
    static charger(txt) {
      const m = JSON.parse(txt), num = (x, a, b) => typeof x === 'number' && x >= a && x <= b, ids = CERVEAUX.map(c => c.id), n = neuf();
      if (!m || m.v !== 1) throw new Error('format');
      for (const id of ids) { const w = m.w?.[id]; if (Array.isArray(w) && w.length === 6 && w.every(x => num(x, -1, 3))) n.w[id] = w; if (num(m.foi?.[id], .3, 3)) n.foi[id] = m.foi[id]; }
      for (const k in m.syn || {}) if (num(m.syn[k], -1, 1) && k.includes('×')) n.syn[k] = m.syn[k];
      for (const k in m.palais || {}) if (num(m.palais[k], -2, 2) && /^[igc]:/.test(k)) n.palais[k] = m.palais[k];
      for (const c of Array.isArray(m.carnet) ? m.carnet.slice(0, 200) : []) if (num(c.y, 0, 1) && ids.includes(c.c)) n.carnet.push({ t: +c.t || 0, nom: String(c.nom).slice(0, 300), y: c.y, mot: String(c.mot || '').slice(0, 300), c: c.c });
      const T = new Pollen(n), prof = (o, D) => Object.fromEntries(Object.entries(o || {}).filter(([k, v]) => k in D && num(v, 1, 3)));
      for (const a of Array.isArray(m.appris) ? m.appris.slice(0, 200) : []) if (a && typeof a.nom === 'string') T.apprendre({ nom: a.nom, cat: a.cat, ar: prof(a.ar, FAMILLES), go: prof(a.go, GOUTS), al: a.fl });
      for (const a of Array.isArray(m.plats) ? m.plats.slice(0, 300) : []) if (a && typeof a.nom === 'string' && Array.isArray(a.h) && Array.isArray(a.ame)) T.apprendrePlat({ nom: a.nom, texte: [...a.h, ...a.ame].join(','), cuit: a.cuit === 'la vôtre' ? '' : a.cuit });
      n.age = num(m.age, 0, 1e6) ? m.age : n.carnet.length; n.nuits = num(m.nuits, 0, 1e6) ? m.nuits : 0; n.dernierSommeil = +m.dernierSommeil || 0;
      T.m = n; if (n.nuits) n.reve = T.rever(n.dernierSommeil); return T;
    }
  }
  root.Pollen = Pollen; root.PollenPont = pont; root.PollenTraits = TRAITS;
})(typeof window === 'undefined' ? globalThis : window);
