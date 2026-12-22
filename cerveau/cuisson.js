// La Tronche : les gestes. Transforme un plat choisi en recette exécutable.
(function (root) {
  const titre = { poeler: 'à la poêle', rotir: 'au four', braiser: 'en cocotte', pocher: 'en pochage', confire: 'en confit', griller: 'au gril', braise: 'sous la braise', mijoter: 'en mijoté', vapeur: 'à la vapeur', cru: 'en cru', wok: 'au wok', frire: 'en friture', laquer: 'en laque', tempura: 'en tempura', salade: 'en salade', bouilli: 'à l\'eau' };
  const PAR = {
    boeuf: ['poeler', 'griller', 'wok'], braise: ['braiser', 'mijoter'], agneau: ['braiser', 'rotir', 'griller', 'mijoter'], porc: ['rotir', 'braiser', 'griller', 'laquer'],
    volaille: ['rotir', 'griller', 'mijoter', 'poeler', 'frire', 'braiser', 'wok', 'vapeur', 'laquer'], canard: ['poeler', 'laquer'],
    poisson: ['poeler', 'vapeur', 'griller', 'pocher', 'cru', 'rotir'], mer: ['poeler', 'griller', 'wok'],
    oeuf: ['pocher', 'poeler', 'mijoter'], tofu: ['poeler', 'wok', 'frire', 'griller', 'braiser'], fromage: ['poeler', 'griller'],
    legume: ['rotir', 'griller', 'vapeur', 'wok', 'mijoter', 'tempura', 'braiser'], feuille: ['poeler', 'wok', 'vapeur'], racine: ['rotir', 'mijoter', 'vapeur', 'braiser'],
    champi: ['poeler', 'griller', 'wok', 'rotir'], riz: ['bouilli'], grain: ['bouilli'], pates: ['bouilli'], legsec: ['mijoter'], fruit: ['rotir', 'poeler', 'pocher']
  };
  function pour(h, dessert) {
    let t = (PAR[h.cat] || ['rotir']).slice();
    if (h.cat === 'poisson' && !h.fl.includes('r')) t = t.filter(x => x !== 'cru');
    if (['legume', 'fruit', 'racine'].includes(h.cat) && h.fl.includes('r')) t.push('cru');
    if (h.nom === 'moule') t = ['pocher']; if (h.nom === 'poulpe') t = ['braiser', 'griller'];
    if (h.fl.includes('r') && h.cat === 'fromage') t = h.nom === 'feta' ? ['rotir', 'cru'] : ['cru'];
    if (h.nom === 'concombre' || h.nom === 'avocat') t = ['cru'];
    if (h.nom === 'comté') t = ['cru'];
    return t;
  }
  const PORTION = { boeuf: 180, braise: 250, agneau: 220, porc: 200, volaille: 220, canard: 180, poisson: 160, mer: 180, oeuf: 0, tofu: 150, fromage: 100, legume: 250, feuille: 250, racine: 250, champi: 200, riz: 70, grain: 70, pates: 90, legsec: 70, fruit: 180 };
  const DOSE = { G: { riz: 60, grain: 60, pates: 60, legsec: 50, pain: 50, fromage: 40, fruit: 60, algue: 3, condiment: 40, defaut: 130 }, sauce: { sauce: 50, laitage: 40, puree: 25, gras: 15, condiment: 8, sucre: 12, legume: 50, fromage: 40 } };
  const UN = { safran: '1 pincée', vanille: '¼ de gousse', 'clou de girofle': '1 clou', 'anis étoilé': '½ étoile', laurier: '½ feuille', 'fève tonka': '1 râpure', piment: '¼ de piment', wasabi: '2 g', 'fleur d\'oranger': '½ c. à café', 'eau de rose': '¼ c. à café', nori: '½ feuille', rhum: '10 ml', 'thé matcha': '1 g', café: '2 g', hibiscus: '3 g', citronnelle: '½ tige', 'huile de sésame': '3 ml', 'bouillon dashi': '120 ml', 'fumet de poisson': '100 ml', 'mole negro': '80 g', 'sauce tomate': '90 g', 'lait de coco': '80 ml', 'algue wakamé': '3 g séchée', 'katsuobushi': '3 g' };
  function dose(i, k) {
    if (UN[i.nom]) return UN[i.nom];
    if (i.nom === 'moutarde') return '8 g';
    if (k === 'G') return (DOSE.G[i.cat] || DOSE.G.defaut) + ' g' + (['riz', 'grain', 'pates', 'legsec'].includes(i.cat) ? ' (sec)' : '');
    if (k === 'L') return (DOSE.sauce[i.cat] || 30) + (i.nom.startsWith('huile') || i.nom === 'sauce soja' || i.nom === 'nuoc-mâm' ? ' ml' : ' g');
    if (i.cat === 'epice') return '1 g'; if (i.cat === 'herbe') return '4 g'; if (['alliace', 'racinearo'].includes(i.cat)) return '6 g';
    if (i.cat === 'acide') return i.nom === 'vin blanc' ? '40 ml' : i.nom === 'tomatillo' ? '50 g' : '10 ml';
    if (k === 'K' && i.cat !== 'fruit' || ['noix', 'croute'].includes(i.cat)) return i.cat === 'legume' ? '30 g' : '12 g'; if (i.cat === 'condiment') return '6 g'; if (i.cat === 'fromage') return '15 g'; if (i.cat === 'charcut') return '25 g'; if (i.cat === 'sucre') return '8 g';
    return '40 g';
  }
  const COEUR = { boeuf: '52 à 55 °C à cœur pour rosé', agneau: '57 à 60 °C à cœur pour rosé', porc: '63 °C à cœur, puis 3 min de repos', volaille: '74 °C à cœur', canard: '54 à 58 °C à cœur pour rosé', poisson: '63 °C à cœur ; plus bas, la chair est nacrée mais ce n\'est pas pour les personnes fragiles' };
  function heros(h, t) {
    const n = h.nom, c = COEUR[h.cat], viande = ['boeuf', 'agneau', 'porc', 'volaille', 'canard', 'braise'].includes(h.cat);
    if (n === 'moule') return 'Gratter et trier, jeter celles qui restent ouvertes. Cuire à couvert, feu vif, 4 à 5 min. Jeter celles qui restent fermées.';
    if (n === 'poulpe') return 'Mettre dans une eau frémissante 45 à 60 min, jusqu\'à ce qu\'une lame entre sans résistance.' + (t === 'griller' ? ' Sécher, huiler, marquer 2 min par face au gril très chaud.' : ' Finir 10 min dans la sauce.');
    if (h.cat === 'mer') return n === 'saint-jacques' ? 'Sécher les noix. Poêle brûlante, 1 min 30 sur la première face, 45 s sur la seconde.' : 'Décortiquer et ôter le boyau. Feu vif, 1 à 2 min par face, jusqu\'à ce que la chair soit rose et opaque.';
    if (h.cat === 'oeuf') return t === 'pocher' ? '2 œufs par personne. Eau frémissante avec un trait de vinaigre, 3 min, égoutter.' : t === 'mijoter' ? '2 œufs par personne. Les casser dans la sauce chaude, couvrir, 6 à 8 min à feu doux.' : '2 œufs par personne. Feu doux, 3 min, blanc pris et jaune coulant.';
    if (['riz', 'grain', 'pates'].includes(h.cat)) return garni(h);
    if (h.cat === 'legsec') return garni(h);
    if (h.cat === 'fromage') return t === 'cru' ? 'Sortir du froid 30 min avant. Trancher ou déchirer.' : t === 'rotir' ? 'Four à 200 °C, 15 min, avec un filet d\'huile, jusqu\'à ce que les bords dorent.' : 'Tranches de 1 cm, bien sèches. Poêle chaude, 2 min par face, jusqu\'à une croûte dorée.';
    const S = {
      poeler: viande ? `Sortir 30 min avant, sécher, saler. ${h.cat === 'canard' ? 'Quadriller la peau, démarrer à froid côté peau, 8 min, puis 3 à 4 min côté chair.' : 'Poêle très chaude, colorer chaque face, finir à feu moyen.'} Viser ${c}. Reposer 5 min.` : h.cat === 'poisson' ? `Sécher la peau, saler. Poêle chaude, 80 % de la cuisson côté peau, retourner 30 s. Viser ${c}.` : h.cat === 'fruit' ? 'Quartiers dans une poêle chaude avec une noisette de matière grasse, 2 à 3 min par face, sans remuer.' : 'Poêle large et chaude, une seule couche, 5 à 8 min. Saler quand la couleur est prise.',
      rotir: viande ? `Saler la veille si possible. Four à 180 °C, arroser en cours de cuisson. Viser ${c}. Reposer 15 min.` : h.cat === 'poisson' ? `Four à 180 °C, 10 à 14 min selon l'épaisseur. Viser ${c}.` : h.cat === 'fruit' ? 'Four à 180 °C, 15 à 25 min, jusqu\'à ce que le jus nappe le plat.' : h.cat === 'racine' ? 'Morceaux réguliers, huile, sel. Four à 200 °C, 35 à 45 min, en retournant une fois.' : 'Morceaux réguliers, huile, sel. Four à 210 °C, 20 à 30 min, sans superposer.',
      braiser: viande ? `Colorer toutes les faces, retirer le gras, mouiller à mi-hauteur. Couvrir, four à 140 °C, ${h.cat === 'volaille' ? '1 h' : h.cat === 'braise' ? '3 h' : '2 h 30'}. La viande cède à la cuillère.` : 'Colorer à la cocotte, mouiller à mi-hauteur, couvrir, 25 à 35 min à feu doux. Découvrir pour faire glacer le jus.',
      griller: viande || h.cat === 'poisson' ? `Huiler la chair, pas la grille. Gril très chaud, marquer sans bouger, finir sur zone douce. Viser ${c || 'une chair tendre'}. Reposer.` : 'Tranches de 1 cm, huile, sel. Gril très chaud, 3 à 4 min par face, jusqu\'à des marques franches et un cœur tendre.',
      braise: 'Poser entier sur la flamme ou sous le gril du four, tourner jusqu\'à ce que la peau soit noire et la chair affaissée, 20 à 30 min. Couvrir 10 min, peler sans rincer.',
      mijoter: viande ? `Colorer, ajouter les aromates puis la sauce, couvrir. ${h.cat === 'volaille' ? '40 min à petits frémissements. Viser 74 °C à cœur.' : '2 h à 2 h 30 à petits frémissements, jusqu\'à ce que la viande cède.'}` : 'Faire suer les aromates, ajouter les morceaux et la sauce, couvrir, 25 à 35 min à feu doux.',
      vapeur: h.cat === 'poisson' ? `Vapeur douce, 7 à 9 min selon l'épaisseur. Viser ${c}.` : viande ? `Morceaux égaux, vapeur 20 à 25 min. Viser ${c}.` : `Vapeur ${h.cat === 'racine' ? '20 à 25' : h.cat === 'feuille' ? '2 à 3' : '6 à 10'} min : la pointe du couteau entre, le légume tient encore.`,
      pocher: h.cat === 'fruit' ? 'Sirop léger (300 g de sucre par litre), 15 à 25 min à frémissement. Laisser refroidir dedans.' : `Court-bouillon frémissant, jamais bouillant, 8 à 10 min. Viser ${c}.`,
      cru: h.cat === 'poisson' ? 'Poisson congelé au préalable 7 jours à -18 °C, décongelé au réfrigérateur. Trancher net, saler 5 min, assaisonner au dernier moment. À éviter pour les femmes enceintes, jeunes enfants et personnes fragiles.' : 'Tailler fin, saler 10 min, égoutter. Assaisonner à la minute.',
      wok: `Émincer fin. Wok fumant, petites quantités, 2 à 4 min en remuant.${h.cat === 'volaille' ? ' La volaille doit être cuite à cœur, sans trace rosée.' : ''} Lier avec la sauce hors du feu.`,
      frire: viande ? 'Morceaux réguliers, mariner 1 h au froid, enrober de fécule. Huile à 170 °C, 8 à 12 min. Viser 74 °C à cœur, égoutter.' : 'Sécher, enrober de fécule, huile à 175 °C, 3 à 4 min, égoutter et saler aussitôt.',
      laquer: `Napper de sauce sucrée-salée, four à 180 °C, badigeonner toutes les 10 min. Viser ${c}. Reposer 10 min.`,
      tempura: 'Pâte à peine mélangée avec de l\'eau glacée et de la fécule de riz ou de maïs. Huile à 175 °C, 2 à 3 min. Servir sans attendre.'
    };
    return S[t] || S.rotir;
  }
  function garni(i) {
    return { riz: 'Rincer, cuire à couvert dans 1,5 fois son volume d\'eau, 12 min, puis 10 min hors du feu.', grain: 'Cuire selon le grain (semoule : eau bouillante hors du feu, 5 min ; autres : 10 à 25 min), égrener avec un peu de matière grasse.', pates: 'Grande eau salée, cuire al dente, garder une louche d\'eau de cuisson pour lier.', legsec: 'Sec : tremper une nuit (sauf lentille), rincer, 10 min à pleine ébullition, puis cuire 25 min à 1 h 30 jusqu\'à tendreté. Saler en fin de cuisson.', pain: 'Réchauffer 2 min à la poêle sèche, garder dans un linge.', racine: 'Morceaux réguliers, four à 200 °C, 35 à 40 min, jusqu\'à ce qu\'ils soient tendres à cœur.', feuille: 'Tomber 2 min à feu vif, presser pour ôter l\'eau.', champi: 'Poêle très chaude, sans sel au départ, 6 à 8 min.', legsecs: '', fruit: 'Tailler en quartiers, poêler 2 min ou laisser cru s\'il est mûr.', algue: 'Réhydrater 5 min dans l\'eau froide, égoutter.', fromage: 'Émietter ou déchirer au dressage.', condiment: 'Tailler grossièrement, servir froid ou juste saisi.', legume: i.fl.includes('r') ? 'Une part tranchée fin et crue, une part saisie 4 min : deux textures, un seul légume.' : 'Morceaux réguliers, saisir puis cuire à couvert 10 à 15 min, jusqu\'à tendreté.' }[i.cat] || 'Cuire simplement, saler, garder du mordant.';
  }
  const SAUCE = { gras: 'Fondre ou tiédir sans brûler', laitage: 'Détendre et saler, chauffer doucement sans bouillir si la sauce est chaude', puree: 'Détendre au fouet avec de l\'eau froide jusqu\'au ruban', sauce: 'Préparer ou réchauffer doucement', condiment: 'Diluer dans deux cuillerées d\'eau ou de jus de cuisson, goûter avant de saler', sucre: 'Tiédir pour fluidifier', legume: 'Écraser à la fourchette', fromage: 'Fouetter avec un peu d\'eau' };
  const CROQ = { grain: 'Griller les grains à sec dans une poêle, 4 à 5 min, jusqu\'à ce qu\'ils sentent la noisette.', legsec: 'Déjà cuits et bien séchés, huile, sel, four à 200 °C, 25 à 30 min.', noix: 'Torréfier 8 à 10 min à 160 °C, laisser refroidir, concasser.', pain: 'Émietter, dorer à la poêle avec un peu de matière grasse.', croute: 'Dorer à la poêle si besoin, égoutter sur du papier.', charcut: 'Dorer à la poêle jusqu\'à ce que ça casse net.', legume: 'Tailler cru, très fin, garder dans l\'eau glacée jusqu\'au service.', fromage: 'Râper ou tailler en copeaux.' };
  function recette(p) {
    const g = p.roles, h = p.heros, ing = [], et = [];
    ing.push([h.nom, h.cat === 'oeuf' ? '2 pièces' : (['agneau', 'braise'].includes(h.cat) || PORTION[h.cat] ? PORTION[h.cat] || 200 : 200) + ' g' + (['riz', 'grain', 'pates', 'legsec'].includes(h.cat) ? ' (sec)' : '')]);
    for (const k of ['G', 'L', 'A', 'P', 'K']) if (g[k]) ing.push([g[k].nom, dose(g[k], k)]);
    (g.plus || []).forEach(i => ing.push([i.nom, dose(i, i.roles[0] === 'H' ? 'G' : i.roles[0])]));
    if (g.G) et.push(['Garniture', g.G.nom + '. ' + garni(g.G)]);
    et.push(['Cuisson', h.nom + '. ' + heros(h, p.tech)]);
    if (g.L || g.A) et.push(['Sauce', (g.L ? g.L.nom + '. ' + (SAUCE[g.L.cat] || 'Mélanger') + '.' : '') + (g.A ? ` ${g.L ? 'Finir avec' : 'Assaisonner avec'} ${g.A.nom}, en deux fois, en goûtant.` : '')]);
    if (g.P) et.push(['Parfum', g.P.nom + '. ' + (['herbe', 'fleur'].includes(g.P.cat) && !['thym', 'romarin', 'laurier', 'sauge'].includes(g.P.nom) ? 'Hors du feu, au dernier moment : sa fraîcheur s\'envole à la chaleur.' : ['condiment', 'charcut', 'fromage', 'algue', 'gras'].includes(g.P.cat) ? (g.P.cat === 'charcut' ? 'Faire rendre le gras à feu doux, garder le gras pour la cuisson.' : 'Incorporer à la sauce hors du feu, par petites touches.') : 'Tôt, dans la matière grasse chaude mais pas fumante, pour qu\'il infuse sans brûler.')]);
    (g.plus || []).forEach(i => et.push(['En plus', i.nom + '. ' + (i.roles.includes('G') ? garni(i) : 'Ajouter par petites touches, en goûtant.')]));
    if (g.K && CROQ[g.K.cat]) et.push(['Croquant', g.K.nom + '. ' + CROQ[g.K.cat]]);
    et.push(['Dressage', (g.L ? 'Sauce dessous, ' : '') + h.nom + ' au centre' + (g.G ? ', ' + g.G.nom + ' à côté, jamais mélangé d\'avance' : '') + (g.K ? '. ' + g.K.nom[0].toUpperCase() + g.K.nom.slice(1) + ' à la dernière seconde, pour garder le croquant' : '') + '.']);
    return { ing, etapes: et };
  }
  root.CUISSON = { titre, pour, recette };
})(typeof window === 'undefined' ? globalThis : window);
