// Pollen : l'écran.
{
  const $ = i => document.getElementById(i), { CERVEAUX, CLASSIQUES, BASES, FAMILLES, GOUTS, ALLERGENES } = SAVOIR, CLE = 'pollen.v1', JOUR = 864e5;
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), maj = s => s[0].toUpperCase() + s.slice(1);
  const lis = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const ecris = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };
  // Mémoire enregistrée sous un ancien nom de l'application : on la reprend
  if (!lis(CLE)) for (const x of ['', '.saisie']) { const v = lis('demeter.v1' + x) || lis('latronche.v1' + x); if (v) ecris(CLE + x, v); }
  let T; try { T = Pollen.charger(lis(CLE)); } catch { T = new Pollen(); }
  const garde = () => ecris(CLE, JSON.stringify(T.m));
  let der = null, actif = null, pret = false;

  // Le cerveau : vingt points dans les plis, taille = confiance, couleur = vote
  const P = [[92, 128], [130, 88], [178, 62], [230, 54], [282, 66], [326, 98], [350, 142], [74, 172], [118, 160], [164, 120], [214, 102], [264, 112], [304, 148], [340, 188], [112, 206], [160, 190], [208, 152], [252, 168], [292, 204], [212, 208]];
  function dessine(p) {
    const v = {}; if (p) p.votes.forEach(x => v[x.c.id] = x.note);
    const no = p ? p.votes.map(x => x.note) : [0], mn = Math.min(...no), mx = Math.max(...no), i0 = p && CERVEAUX.indexOf(p.cerveau);
    const pour = p ? [...p.votes].sort((a, b) => b.note - a.note).slice(0, 7).map(x => CERVEAUX.indexOf(x.c)) : [];
    $('cerv').innerHTML = `<path d="M232 240c6 34 4 62-10 84h46c-2-32 4-58 14-78z" fill="var(--pli)"/><path d="M262 232c40-10 86-12 100 8 10 30-34 56-74 50-24-4-36-30-26-58z" fill="var(--aub)"/><path d="M276 250c28-8 56-10 78-4M280 268c22-4 44-6 62-6" fill="none" stroke="var(--pli)" stroke-width="5" stroke-linecap="round"/>
<path d="M58 206c-26-12-32-50-10-70 0-32 26-54 52-58 14-30 52-46 84-38 26-18 70-18 92 2 34-4 66 18 74 48 30 14 44 50 34 80 6 34-18 62-52 60-22 16-56 18-78 6-22 16-54 16-72 4-22 14-56 8-68-10-24 2-48-6-56-24z" fill="var(--aub)"/>
<g fill="none" stroke="var(--pli)" stroke-width="6" stroke-linecap="round"><path d="M70 146c22-14 44-6 50 12M104 96c18 2 30 14 28 30M150 62c14 14 12 34-4 46M200 44c-8 20 4 34 20 38M250 50c14 14 10 34-6 42M306 76c-20 8-26 26-14 40M356 118c-24-4-36 8-36 26M60 190c30 6 60-6 84-28s60-22 88-8 56 10 78-12M96 224c8-20 30-26 48-16M180 226c-4-22 12-36 32-34M258 226c-10-20 2-38 22-40M372 170c-20-2-34 8-38 24"/></g>
<g stroke="#ffd35a" stroke-width="2.5" opacity=".9">${pour.filter(j => j !== i0).map(j => `<line x1="${P[i0][0]}" y1="${P[i0][1]}" x2="${P[j][0]}" y2="${P[j][1]}"/>`).join('')}</g>` +
      CERVEAUX.map((c, i) => { const k = p ? (v[c.id] - mn) / (mx - mn || 1) : .5, r = 7 + 4 * T.foi(c); return `<g role="button" tabindex="0" data-c="${c.id}" aria-label="${esc(c.nom)}, ${esc(c.ecole)}"><title>${esc(c.nom)}, ${esc(c.ecole)}</title><circle cx="${P[i][0]}" cy="${P[i][1]}" r="22" fill="transparent"/><circle class="n" cx="${P[i][0]}" cy="${P[i][1]}" r="${r + (i === i0 ? 4 : 0)}" fill="${i === i0 ? '#ff5a3c' : `color-mix(in srgb,#ffd35a ${Math.round(k * 100)}%,#8d5a86)`}" stroke="#2c0f27" stroke-width="2"/></g>`; }).join('');
  }
  const parle = c => { $('dit').textContent = `${c.nom}, ${c.ecole} : « ${c.devise} »`; };
  const surCerveau = e => { const g = e.target.closest('[data-c]'); if (g && (e.type === 'click' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); parle(CERVEAUX.find(c => c.id === g.dataset.c)); } };
  $('cerv').addEventListener('click', surCerveau); $('cerv').addEventListener('keydown', surCerveau);

  const REG = ['végétarien', 'végan', 'sans porc', 'sans alcool', 'sans gluten', 'sans lait', 'sans œuf', 'sans fruits à coque', 'sans arachide', 'sans crustacés', 'sans poisson', 'sans soja', 'sans sésame'];
  $('regimes').innerHTML = REG.map((r, i) => `<label class="puce"><input type="checkbox" id="reg${i}" value="${r}"><span>${maj(r)}</span></label>`).join('');
  $('qui').insertAdjacentHTML('beforeend', CERVEAUX.map(c => `<option value="${c.id}">${c.nom} · ${c.ecole}</option>`).join(''));
  function listeClassiques() {
    const g = CERVEAUX.map(c => [c.ecole, CLASSIQUES.filter(x => x.c === c.id)]); if (T.m.plats.length) g.unshift(['Vos plats', T.m.plats]);
    $('cla').innerHTML = `<option value="">Choisir parmi ${CLASSIQUES.length + T.m.plats.length}</option>` + g.map(([n, l]) => `<optgroup label="${esc(n)}">${[...l].sort((x, y) => x.nom.localeCompare(y.nom, 'fr')).map(c => `<option>${esc(maj(c.nom))}</option>`).join('')}</optgroup>`).join('');
  }
  listeClassiques();
  const reglages = () => ({ x: $('exi').checked, q: $('q').value, a: +document.querySelector('[name=aud]:checked').value, r: REG.filter((_, i) => $('reg' + i).checked), s: +$('sai').value, c: $('qui').value });
  const souvient = () => ecris(CLE + '.saisie', JSON.stringify(reglages()));
  try { const s = JSON.parse(lis(CLE + '.saisie')); $('q').value = s.q; $('aud' + s.a).checked = true; REG.forEach((r, i) => $('reg' + i).checked = s.r.includes(r)); $('sai').value = s.s; $('qui').value = s.c; $('exi').checked = !!s.x; } catch { $('q').value = 'potimarron, champignon'; }

  function pense(graine) {
    const s = reglages(); souvient();
    const o = { regimes: s.r, audace: s.a, cerveau: s.c || null, exigeant: s.x, graine }; if (s.s) o.saison = s.s;
    der = T.reflechir(s.q, o); actif = der.plats[0]; dessine(actif); plats();
    const m = [];
    if (der.lu.inconnus.length) m.push(`Je ne connais pas « ${der.lu.inconnus.join(' », « ')} ».`);
    if (der.refuses.length) m.push(`J'ai écarté ${der.refuses.map(i => i.nom).join(', ')} : votre régime l'exclut.`);
    if (der.faute) m.push('Rien n\'atteint 90 % ici, il y a trop peu d\'idées possibles. Voici la meilleure.');
    m.push(der.plats.length ? `${der.lu.classique ? maj(der.lu.classique.nom) + ' : la version du conseil. ' : ''}${der.tous} idées comparées. ${actif.cerveau.nom} l'emporte : « ${actif.cerveau.devise} »` : 'Rien ne convient avec ces contraintes. Retirez un ingrédient ou un régime.');
    $('dit').textContent = m.join(' ');
    // Un mot inconnu : c'est peut-être un plat à apprendre
    const inc = der.lu.inconnus.length > 0; $('ens').hidden = !inc;
    if (inc) { $('ent').textContent = `Je ne connais pas encore « ${s.q.trim()} »`; $('enn').value = s.q.trim(); $('eni').value = der.lu.trouves.map(i => i.nom).join(', '); $('ene').textContent = ''; }
  }
  let couverts = +lis(CLE + '.couverts') || 4; const ouvertes = new Set([0]);
  // Une étape, avec ses gestes techniques à toucher
  const gestes = t => { let out = '', fin = 0; for (const [a, b, g] of reperer(t)) { out += esc(t.slice(fin, a)) + `<button type="button" class="ge" data-g="${g.n}" aria-haspopup="dialog">${esc(t.slice(a, b))}</button>`; fin = b; } return out + esc(t.slice(fin)); };
  const expliqueGeste = g => `<p>${esc(g.but)}</p><ol class="pas">${g.etapes.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p><b>C'est réussi quand.</b> ${esc(g.ok)}</p><p><b>À éviter.</b> ${esc(g.non)}</p>`;
  function fiche(p) {
    const f = p.recette;
    return `<div class="corps"><div class="pile"><div class="rang"><h3>Denrées</h3><span class="rang couv"><button type="button" data-cv="-1" aria-label="Un couvert de moins"${couverts < 2 ? ' disabled' : ''}>−</button><b>${couverts} couvert${couverts > 1 ? 's' : ''}</b><button type="button" data-cv="1" aria-label="Un couvert de plus"${couverts > 49 ? ' disabled' : ''}>+</button></span></div>
${f.denrees.map(([t, l]) => `<table><caption>${esc(t)}</caption><tbody>${l.map(([a, q]) => `<tr><th scope="row">${esc(maj(a))}</th><td>${esc(FICHE.qte(q, couverts))}</td></tr>`).join('')}</tbody></table>`).join('')}
<p class="doux">${p.allergenes.length ? 'Allergènes repérés : ' + p.allergenes.join(', ') + '.' : 'Aucun allergène majeur repéré.'}</p><h3>Matériel</h3><p>${esc(maj(f.materiel.join(', ')))}.</p></div>
<div class="pile"><h3>Progression</h3><p class="doux">Touchez un geste souligné pour voir comment le faire.</p><ol class="phases">${f.phases.map(x => `<li><h4>${esc(x.titre)}${x.duree ? ` <span class="doux">${x.duree}</span>` : ''}</h4><ul>${x.etapes.map(e => `<li>${gestes(e)}</li>`).join('')}</ul><p class="ctrl"><b>Contrôle.</b> ${esc(x.controle)}</p></li>`).join('')}</ol>
<h3>Gestes de cette fiche</h3><div class="rang">${f.gestes.map(g => `<button type="button" data-g="${g.n}" aria-haspopup="dialog">${esc(g.nom)}</button>`).join('')}</div></div></div>`;
  }
  function plats() {
    $('plats').innerHTML = der.plats.map((p, n) => `<article class="plat" data-n="${n}"><header><p class="doux">${esc(p.cerveau.nom)}, ${esc(p.cerveau.ecole)} · bat ${Math.min(99, Math.floor(p.rang * 100))} % des idées comparées</p><h2>${p.classique ? esc(maj(p.classique.nom)) + ', version ' + esc(p.cerveau.nom) : esc(p.nom)}</h2>${p.classique ? `<p>${esc(p.nom)}</p>` : ''}</header>
<div class="dit">${p.classique ? `<p><b>On garde.</b> ${esc(p.classique.garde)}</p><p><b>On change.</b> ${esc(maj(p.classique.change.join(' ; ')))}.</p>` : ''}${p.idee ? `<p><b>L'intuition.</b> ${esc(p.idee)}</p>` : ''}<p><b>Le lien.</b> ${p.pont ? `${esc(maj(p.heros.nom))} et ${esc(p.pont.i.nom)} se rejoignent sur ${p.pont.f.map(f => FAMILLES[f]).join(', ')}.` : 'Aucun parfum commun connu : tout repose sur le contraste.'}</p><p><b>${esc(p.contre.c.nom)} n'est pas convaincu.</b> ${esc(p.objection)}</p><p><b>À tester d'abord.</b> ${esc(p.essai)}</p></div>
<details class="fiche" ${ouvertes.has(n) ? 'open' : ''}><summary>Fiche technique · préparation ${p.recette.preparation}, cuisson ${p.recette.cuisson}${p.recette.froid ? ', froid ' + p.recette.froid : ''}</summary>${fiche(p)}</details>
<div class="vote">${p.goute != null ? `<p role="status"><b>C'est retenu.</b> ${esc(p.goute)}</p>` : `<label class="b">Vous l'avez goûté ? Un mot si vous voulez<input id="mot${n}" maxlength="200" placeholder="trop doux, il manquait du croquant"></label><div class="rang"><button data-y="1" class="fort">Délicieux</button><button data-y="0.5">Correct</button><button data-y="0">Raté</button></div>`}</div></article>`).join('');
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-g]'); if (!b) return; const g = GESTES[+b.dataset.g];
    $('gt').textContent = g.nom; $('gc').innerHTML = expliqueGeste(g); $('gd').showModal(); $('gd').scrollTop = 0;
  });
  $('gd').addEventListener('click', e => { if (e.target === $('gd') || e.target.closest('#gf')) $('gd').close(); });
  $('plats').addEventListener('toggle', e => { const n = +e.target.closest('.plat')?.dataset.n; if (e.target.open) ouvertes.add(n); else ouvertes.delete(n); }, true);
  $('plats').addEventListener('click', e => {
    const cv = e.target.closest('[data-cv]');
    if (cv) { couverts = Math.min(50, Math.max(1, couverts + +cv.dataset.cv)); ecris(CLE + '.couverts', couverts); const n = +cv.closest('.plat').dataset.n, s = cv.dataset.cv;
      der.plats.forEach((p, i) => { document.querySelector(`.plat[data-n="${i}"] .corps`).outerHTML = fiche(p); }); const nv = document.querySelector(`.plat[data-n="${n}"] [data-cv="${s}"]`); nv.focus({ preventScroll: true }); return; }
    const b = e.target.closest('[data-y]'); if (!b) return; const n = +b.closest('.plat').dataset.n, p = der.plats[n], y = +b.dataset.y, nuits = T.m.nuits;
    const mots = der.plats.map((_, i) => $('mot' + i)?.value || '');
    const ecart = T.gouter(p, y, mots[n].trim());
    p.goute = (Math.abs(ecart) < .25 ? 'Le conseil s\'y attendait, il change peu.' : ecart > 0 ? 'Le conseil était trop prudent, il corrige.' : 'Le conseil s\'est trompé, il corrige.') + (T.m.nuits > nuits ? ' Il a dormi là-dessus : un rêve vous attend dans Mémoire.' : '') + (garde() ? '' : ' Ce navigateur refuse d\'enregistrer : copiez la mémoire avant de fermer.');
    actif = p; dessine(p); plats(); mots.forEach((m, i) => { if ($('mot' + i)) $('mot' + i).value = m; });
  });
  const lance = g => { if (location.hash && location.hash !== '#creer') location.hash = 'creer'; $('cerv').classList.add('pense'); setTimeout(() => { $('cerv').classList.remove('pense'); pense(g); if (innerWidth < 760) $('plats').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }, 450); };
  $('f').addEventListener('submit', e => { e.preventDefault(); lance(Date.now()); }); $('enc').addEventListener('click', () => lance(Date.now()));
  $('ens').addEventListener('submit', e => { e.preventDefault(); const r = T.apprendrePlat({ nom: $('enn').value, texte: $('eni').value, cuit: $('enc2').value });
    if (r.erreur) { $('ene').textContent = r.erreur; return; } garde(); listeClassiques(); $('enc2').value = ''; $('q').value = r.plat.nom; lance(Date.now()); });
  $('has').addEventListener('click', () => { const l = T.classiques; $('q').value = maj(l[Math.floor(Math.random() * l.length)].nom); lance(Date.now()); });
  $('f').addEventListener('input', souvient);
  $('cla').addEventListener('change', () => { if ($('cla').value) { $('q').value = $('cla').value; $('cla').value = ''; lance(Date.now()); } });

  function cerveaux() {
    const L = ['Parfums liés', 'Contraste', 'Équilibre', 'Saison', 'Tradition', 'Audace'];
    $('lc').innerHTML = CERVEAUX.map(c => `<article><h3>${c.nom}</h3><p class="doux">${c.ecole}</p><p>« ${esc(c.devise)} »</p><p>${esc(c.style)}</p><p>Base : ${esc(c.base)}.</p><div>${T.poids(c).map((w, i) => `<div class="bar"><span>${L[i]}</span><i><i style="width:${Math.round((w + 1) / 4 * 100)}%"></i></i></div>`).join('')}</div><p class="doux">Écoute accordée : ×${T.foi(c).toFixed(2).replace('.', ',')}</p></article>`).join('');
  }
  const simple = s => s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function savoir() {
    const q = simple($('cherche').value.trim());
    const b = BASES.filter(x => !q || simple(x.titre + x.famille + x.texte).includes(q)).map(x => `<article><h3>${esc(x.titre)}</h3><p class="doux">${x.famille}</p><p>${esc(x.texte)}</p></article>`);
    const i = q.length > 1 ? T.tous.filter(x => x.alias.some(a => simple(a).includes(q))).slice(0, 12).map(x => {
      const pr = T.tous.filter(y => y !== x && y.cat !== x.cat).map(y => [y, PollenPont(x, y)]).sort((a, z) => z[1] - a[1]).slice(0, 6).map(y => y[0].nom);
      return `<article><h3>${esc(maj(x.nom))}</h3><p class="doux">${Object.keys(x.go).map(g => GOUTS[g]).join(', ') || 'goût neutre'}</p><p>Parfums : ${Object.keys(x.ar).map(f => FAMILLES[f]).join(', ') || 'discrets'}.</p><p>Proches au nez : ${esc(pr.join(', '))}.</p><p>Saison : ${x.sai.length === 4 ? 'toute l\'année' : [...x.sai].map(s => ['printemps', 'été', 'automne', 'hiver'][s - 1]).join(', ')}.</p><p>Chez : ${CERVEAUX.filter(c => x.cer.includes(c.id)).map(c => c.nom).join(', ')}.</p></article>`; }) : [];
    $('ls').innerHTML = i.concat(b).join('') || '<p>Rien sous ce nom. Vous pouvez m\'apprendre un ingrédient dans Mémoire.</p>';
  }
  $('cherche').addEventListener('input', savoir);

  function lesGestes() {
    const q = Pollen.norm($('chg').value).trim(), l = [...GESTES].sort((x, y) => x.nom.localeCompare(y.nom, 'fr')).filter(g => !q || Pollen.norm(g.nom + ' ' + g.but).includes(q));
    $('lg').innerHTML = l.map(g => `<details><summary>${esc(g.nom)}</summary><div class="pile">${expliqueGeste(g)}</div></details>`).join('') || '<p>Aucun geste sous ce nom.</p>';
  }
  $('chg').addEventListener('input', lesGestes);

  function memoire(info = '') {
    const m = T.m, l = Object.entries(m.syn).sort((a, b) => b[1] - a[1]), li = a => a.map(([k, v]) => `<li><span>${esc(k.replace('×', ' et '))}</span><b>${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(2).replace('.', ',')}</b></li>`).join('');
    const NAT = { herbe: 'herbes fraîches', epice: 'épices', alliace: 'ail et oignon', condiment: 'condiments', noix: 'noix et graines', fruit: 'fruits', laitage: 'laitages', charcut: 'charcuterie', fromage: 'fromages' };
    const g = Object.keys(GOUTS).map(k => [GOUTS[k], m.palais['g:' + k] || 0]).concat(Object.keys(NAT).map(k => [NAT[k], m.palais['c:' + k] || 0])).filter(x => Math.abs(x[1]) > .04).sort((a, b) => b[1] - a[1]);
    const r = m.reve, chip = (n, o) => Object.entries(o).map(([k, v]) => `<label class="puce"><input type="checkbox" id="${n}${k}" value="${k}"><span>${maj(v)}</span></label>`).join('');
    $('v-memoire').innerHTML = `<h2>${m.age ? `${m.age} dégustation${m.age > 1 ? 's' : ''}, ${l.length} lien${l.length > 1 ? 's' : ''} appris` : 'Ce cerveau n\'a encore rien goûté'}</h2><p>${m.age ? 'Un lien monte quand un plat plaît plus que prévu, descend quand il déçoit. Toutes les cinq dégustations, le cerveau dort : il oublie les liens faibles et le cerveau le moins fiable apprend du meilleur.' : 'Cuisinez un plat, notez-le, et revenez ici voir ce qui a changé.'}</p><p role="status"><b>${esc(info)}</b></p>
<div class="deux">
<div class="pile"><h3>Votre palais</h3>${g.length ? `<ul class="mem">${g.map(([n, v]) => `<li><span>${maj(n)}</span><b>${v > 0 ? 'vous en voulez' : 'vous en voulez moins'}</b></li>`).join('')}</ul>` : '<p class="doux">Pas encore de tendance.</p>'}</div>
<div class="pile"><h3>Le rêve de la nuit</h3>${r ? `<p>Et si on essayait <b>${esc(r.a)}</b> avec <b>${esc(r.b)}</b> ? ${r.ami ? `Vous avez aimé les deux avec ${esc(r.ami)}.` : r.f.length ? `Un parfum en commun : ${r.f.map(esc).join(', ')}.` : ''} Personne ne l'a goûté ici.</p><div class="rang"><button id="revb">En faire un plat</button></div>` : '<p class="doux">Il rêvera à la prochaine nuit.</p>'}</div>
<div class="pile"><h3>Liens les plus forts</h3>${l.length ? `<ul class="mem">${li(l.filter(x => x[1] > 0).slice(0, 8))}</ul>` : '<p class="doux">Aucun pour l\'instant.</p>'}</div>
<div class="pile"><h3>Liens rejetés</h3>${l.some(x => x[1] < 0) ? `<ul class="mem">${li(l.filter(x => x[1] < 0).slice(-8).reverse())}</ul>` : '<p class="doux">Aucun pour l\'instant.</p>'}</div>
<div class="pile"><h3>Carnet</h3>${m.carnet.length ? `<ul class="mem">${m.carnet.slice(0, 20).map(c => `<li><span>${esc(c.nom)}${c.mot ? ` <span class="doux">« ${esc(c.mot)} »</span>` : ''}</span><b>${c.y === 1 ? 'Délicieux' : c.y ? 'Correct' : 'Raté'}<br><span class="doux">${new Date(c.t).toLocaleDateString('fr-FR')}</span></b></li>`).join('')}</ul>` : '<p class="doux">Vide.</p>'}</div>
<form class="pile" id="app"><h3>Lui apprendre un ingrédient</h3><label class="b">Nom<input id="an" maxlength="40" required></label><label class="b">Nature<select id="ac"><option value="legume">Légume</option><option value="fruit">Fruit</option><option value="herbe">Herbe</option><option value="epice">Épice</option><option value="acide">Acide</option><option value="sauce">Sauce</option><option value="noix">Croquant</option><option value="poisson">Poisson</option><option value="boeuf">Viande à saisir</option></select></label><p>Ce qu'il sent</p><div class="rang">${chip('ar', FAMILLES)}</div><p>Son goût</p><div class="rang">${chip('go', GOUTS)}</div><p>Allergènes</p><div class="rang">${chip('al', ALLERGENES)}</div><div class="rang"><button class="fort">Apprendre</button></div>${m.appris.length ? `<p class="doux">Déjà appris : ${esc(m.appris.map(i => i.nom).join(', '))}.</p>` : ''}${m.plats.length ? `<p class="doux">Plats appris : ${esc(m.plats.map(i => i.nom).join(', '))}.</p>` : ''}</form>
<div class="pile"><h3>Emporter ce cerveau</h3><p>Copiez sa mémoire pour la garder ou la passer à un autre appareil.</p><div class="rang"><button id="cop">Copier la mémoire</button></div><label class="b">Coller une mémoire<textarea id="col" rows="3"></textarea></label><div class="rang"><button id="imp">Remplacer par celle-ci</button><button id="raz">Tout oublier</button></div></div></div>`;
    $('app').addEventListener('submit', e => { e.preventDefault(); const pr = (n, o) => Object.fromEntries(Object.keys(o).filter(k => $(n + k).checked).map(k => [k, 2]));
      const nom = $('an').value, i = T.apprendre({ nom, cat: $('ac').value, ar: pr('ar', FAMILLES), go: pr('go', GOUTS), al: Object.keys(ALLERGENES).filter(k => $('al' + k).checked).join('') }); if (i) garde(); memoire(i ? `« ${i.nom} » est appris. Les vingt cerveaux peuvent s'en servir.` : `« ${nom} » existe déjà.`); });
    $('cop').addEventListener('click', async () => { const t = JSON.stringify(T.m); try { await navigator.clipboard.writeText(t); $('cop').textContent = 'Copiée'; } catch { $('col').value = t; $('col').select(); } });
    $('imp').addEventListener('click', () => { try { const n = Pollen.charger($('col').value); T = n; garde(); listeClassiques(); dessine(actif); memoire('Mémoire remplacée.'); } catch { memoire('Ce texte n\'est pas une mémoire de Pollen. Rien n\'a changé.'); } });
    $('raz').addEventListener('click', e => { if (e.target.dataset.ok) { T = new Pollen(); garde(); listeClassiques(); dessine(actif); memoire('Tout est oublié.'); } else { e.target.dataset.ok = 1; e.target.textContent = 'Confirmer : tout effacer'; } });
    $('revb')?.addEventListener('click', () => { $('q').value = r.a + ', ' + r.b; $('qui').value = ''; lance(Date.now()); });
  }
  function route() {
    const v = ['creer', 'gestes', 'cerveaux', 'savoir', 'memoire'].find(x => '#' + x === location.hash) || 'creer';
    ['creer', 'gestes', 'cerveaux', 'savoir', 'memoire'].forEach(x => { $('v-' + x).hidden = x !== v; document.querySelector(`nav a[href="#${x}"]`).toggleAttribute('aria-current', x === v); });
    ({ gestes: lesGestes, cerveaux, savoir, memoire })[v]?.(); if (pret && v !== 'creer') $('v-' + v).scrollIntoView(); pret = true;
  }
  addEventListener('hashchange', route);
  // Une nuit par jour : à l'ouverture, le cerveau dort et rêve s'il a vécu quelque chose
  if (T.m.age && Date.now() - T.m.dernierSommeil > JOUR) { T.dormir(); garde(); }
  pense(Math.floor(Date.now() / JOUR)); route();
  if ('serviceWorker' in navigator && self === top && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
