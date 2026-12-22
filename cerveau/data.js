// La Tronche : connaissances de départ.
// Données originales, écrites pour ce projet : lectures de cuisinier, pas des mesures de laboratoire.
// N'y copiez pas de base sous licence non commerciale (FlavorDB par exemple).
(function (root) {
  // Familles d'arômes : V vert, T terpènes (agrumes, résine, herbes), S soufre-mer-terre-umami,
  // M grillé et fumé, C fruité-floral des caroténoïdes, R rose et miel, E lacté et fruité mûr.
  const FAMILLES = { V: 'végétal vert', T: 'agrumes et herbes', S: 'terre, mer et umami', M: 'grillé et fumé', C: 'fruité floral', R: 'rose et miel', E: 'lacté et fruit mûr' };
  const GOUTS = { l: 'salé', s: 'sucré', a: 'acide', m: 'amer', u: 'umami', g: 'gras', p: 'piquant' };
  const ALLERGENES = { G: 'gluten', D: 'lait', E: 'œuf', F: 'poisson', C: 'crustacés', M: 'mollusques', N: 'fruits à coque', P: 'arachide', S: 'soja', Z: 'sésame', Y: 'céleri', U: 'moutarde', W: 'sulfites' };

  // nom/alias | catégorie | rôles | arômes | goûts | cerveaux | saisons | drapeaux
  // rôles : H héros, G garniture, L liant ou sauce, A acidité, P parfum, K croquant, D convient au sucré
  // saisons : 1 printemps 2 été 3 automne 4 hiver, vide = toute l'année
  // drapeaux : allergènes en majuscules, r = se mange cru, v = contient viande ou poisson, o = alcool,
  //            s = proposé seulement en dessert, b = réservé aux viandes, h = réservé à la mer, x = porc, w = d'origine animale (non végan)
  const ING = `
bœuf/steak/entrecôte/bavette|boeuf|H|S2M2E1|u3g2|abdefghijklmnopqrst||v
joue de bœuf/paleron/bœuf à braiser|braise|H|S3M2|u3g2|abdhiklnoqrt|34|v
épaule de veau/veau à mijoter/jarret de veau|braise|H|S1E2|u2g1|abdf||v
veau|boeuf|H|S1E2|u2g1|abdf||v
agneau/gigot/souris d'agneau|agneau|H|S2E2M1|u2g3|abcefghijrs|123|v
porc/échine/filet mignon|porc|H|S2E1|u2g2|abdeklmnopst||vx
poitrine de porc|porc|H|S2M2|u2g3|bdeklmnost||vx
poulet/volaille/pintade|volaille|H|S1M1E1|u2g1|abcdefghijklmnopqrst||v
canard/magret|canard|H|S2M1E1|u2g3|abdiklm|34|v
cabillaud/lieu/morue fraîche|poisson|H|S2V1|u2l1|abdefhkmqst|1234|vFr
saumon/truite|poisson|H|S2V1E1|u2g2|abkmnpst||vFr
bar/daurade/dorade|poisson|H|S1V2|u2|adefghklmopqt|123|vFr
maquereau/sardine|poisson|H|S3V1|u3g3|bdefhkmns|123|vF
thon|poisson|H|S2|u3g1|deghmnopt|23|vFr
crevette/gambas|mer|H|S2E1|u2s1|adefghjklmnopqt||vC
saint-jacques/noix de saint-jacques|mer|H|S2E1|u2s2|adlmps|34|vM
moule|mer|H|S3V1|u3l2|abdefhkst|234|vM
poulpe|mer|H|S2|u2l1|defgmnp||vM
œuf/oeuf|oeuf|H|S2E1|u2g2|abcdefghijklmnopqrst||Ew
tofu|tofu|H|V1|u1g1|klmn||S
halloumi|fromage|H|E2|l3g2u1|fg||Dw
feta|fromage|HG|E2S1|l3a2g2|fgi||Dwr
burrata/mozzarella|fromage|HG|E3|g3|d|123|Dwr
paneer|fromage|H|E2|g2|j||Dw
fromage de chèvre/chèvre frais|fromage|HL|E2V1|a2g2l1|abceh|123|Dwr
aubergine|legume|HG|V1M2|m1g1|abcdefghijklmnqrt|23|
courgette|legume|HG|V3|s1|abcdefghiko|2|r
tomate|legume|HGA|C3S1V2|a2s1u2|abcdefghijklopqrt|2|r
poivron|legume|HG|C2V2M1|s2|bdefghiklnopqrt|23|r
concombre|legume|HGK|V3|a1|acfgijklmnst|2|r
fenouil|legume|HGK|T3V1|s1|acdefhs|1234|r
asperge|legume|HG|V2S2|m1s1|acdemns|1|
petit pois/petits pois|legume|HG|V3|s2|abcdefijms|1|
artichaut|legume|HG|V2|m2s1|abcdefgh|1|
haricot vert/haricots verts|legume|HG|V3||abcjklmt|2|
maïs|legume|HG|M1E1S1|s3|celmopqt|23|
gombo|legume|HG|V2||gijqt|23|
avocat|legume|HGL|V1E1|g3|copt||r
potimarron/courge/potiron/butternut|racine|HG|C2M1|s3|abcdhijlmnopqt|34|
carotte|racine|HG|C3T1|s2|abcefghijklmnpqrst||r
betterave|racine|HG|S3|s2m1|abcfgirs|34|
panais|racine|HG|T2S1|s3|abcs|4|
céleri-rave/céleri rave|racine|HG|T2S1|s1u1|abcs|34|Yr
navet|racine|HG|S2V1|m1s1|abchlmns|14|
pomme de terre/patate|racine|HG|S1M1|s1|abcdefhijlnoprst||
patate douce|racine|HG|C2M1|s3|chlmnopqt|34|
manioc|racine|HG|S1|s1|pqt||
banane plantain/plantain|racine|HG|E2M1|s3|opqt||
topinambour|racine|HG|S2|s2|abcs|34|
chou-fleur/chou fleur|legume|HG|S2M1|m1|abcdfghijkls|34|r
brocoli|legume|HG|S2V2|m1|cdlm|34|
chou/chou pointu/chou vert|legume|HG|S2V1|s1|abcjklmnqrst|134|r
chou chinois/pak-choï/pak choi|legume|HG|S1V2|m1|klmn|34|r
épinard/épinards|feuille|HG|V2|m1|abcdfghijmnqr|13|r
blette|feuille|HG|V2S1|m1|abcdefghi|23|
endive|legume|HG|V1|m3|abcs|4|r
poireau|legume|HG|S2V1|s2|abcfilms|34|
oignon|legume|HG|S3M1|s2|abcdefghijklmnopqrst||
champignon/champignons/cèpe/cèpes|champi|HG|S3M1|u3|abcdeklmnost|34|
shiitaké/shiitake|champi|HG|S3M1|u3|klmn||
algue wakamé/wakame|algue|G|S3|u3l2|mn||
riz/riz rond/riz blanc|riz|HG|M1|s1|deghijklmnopqt||
riz basmati/basmati|riz|G|M1R1|s1|gij||
semoule/couscous|grain|HG|M1||gh||G
boulgour|grain|HG|M2||fg||G
quinoa|grain|HG|V1M1|m1|cp||
fonio|grain|HG|M1||q||
teff/injera|grain|G|M1|a2|r||
sarrasin|grain|HGK|M3|m1|bcms||
seigle/pain de seigle|pain|GK|M3|a1|s||G
polenta|grain|HG|M1|s1|d||
pâtes/spaghetti|pates|HG|M1||d||G
nouilles de riz|pates|HG|||kl||
nouilles soba/soba|pates|HG|M2||m||G
tortilla de maïs/tortilla|pain|G|M2|s1|o||
pois chiche/pois chiches|legsec|HGK|M1|u1|defghijor||
lentille/lentilles|legsec|HG|S2|u1|abcdfgijrs||
haricot blanc/haricots blancs|legsec|HG|E1|s1|abdefq||
haricot noir/haricots noirs/haricot rouge/haricots rouges|legsec|HG|S1|u1|opt||
niébé|legsec|HG|S1|u1|qt||
ail|alliace|P|S3|p1u1|abcdefghijklmnopqrt||
échalote|alliace|P|S2V1|s1p1|abckl||r
oignon nouveau/cébette|alliace|P|S1V2|p1|cklmnt|12|r
gingembre|racinearo|PD|T3|p2|hijklmnqrt||r
galanga|racinearo|P|T3|p1|k||
citronnelle|racinearo|PD|T3||k||
curcuma|epice|P|T2S1|m1|hijkr||
basilic|herbe|PD|T3V1||acdkf|2|r
menthe|herbe|PD|T3V1||cfghijk|123|r
persil|herbe|P|V3||abcdefgh||r
coriandre fraîche/coriandre|herbe|P|T2V2||ghijklopr||r
aneth|herbe|P|T2V2||fis|123|r
estragon|herbe|P|T3V1|s1|abc|123|r
cerfeuil|herbe|P|T2V1||abc|1|r
ciboulette|herbe|P|S2V2||abcs|123|r
thym|herbe|PD|T3||abcdefgt||
romarin|herbe|PD|T3||bcde||
sauge|herbe|P|T3||bcd||
laurier|herbe|PD|T2||abefht||
shiso|herbe|P|T2V2||mn|2|r
origan|herbe|P|T3||dfo||
poivre noir/poivre|epice|P|T2|p2|abcdefghijklmnopqrst||
poivre de sichuan/poivre sichuan|epice|PD|T3|p2|l||
cumin|epice|P|T2S1|m1|efghijlopr||
graines de coriandre|epice|P|T3||fghijr||
cardamome|epice|PD|T3||ghijrs||
cannelle|epice|PD|T1R1M1|s1|dfghijot||
clou de girofle|epice|PD|T2|p1|abhijt||
anis étoilé/badiane|epice|PD|T2|s1|alk||
muscade|epice|PD|T2M1||abdt||
safran|epice|PD|C2R1|m1|adehij||
paprika fumé/pimentón|epice|P|M3C1|s1|et||
piment/piment frais/piment oiseau|epice|P|V1C1|p3|dhjklnoqrt||r
piment chipotle/chipotle|epice|P|M3C1|p3|o||
piment d'espelette|epice|P|C2M1|p2|abce||
sumac|epice|PA|C1|a3|fgi||
za'atar/zaatar|epice|P|T3M1|l1|g||Z
ras el hanout|epice|P|T3R1M1||h||
garam masala|epice|P|T3M1||j||
berbéré/berbere|epice|P|T2C1M1|p3|r||
curry colombo/colombo|epice|P|T3|p1|t||U
fenugrec|epice|P|M2|m2|ijr||
vanille|epice|PD|R1E2M1|s1|akt||s
fève tonka/tonka|epice|PD|E2M1|m1|a||s
baies roses|epice|PD|T3|s1|ac||
raifort|racinearo|P|S2V1|p3|bs|34|r
wasabi|condiment|P|S2V1|p3|m||Ur
citron|acide|AD|T3|a3|abcdefghijmrst||r
citron vert/lime|acide|AD|T3|a3|jkopqt||r
yuzu|acide|AD|T3R1|a3|mn||r
orange|fruit|HGAD|T3E1|s2a2|abcdehklot|4|r
pamplemousse/pomelo|fruit|HGAD|T3S1|a2m2|ack|4|r
citron confit|condiment|A|T3|a2l2m1|gh||
tamarin|acide|AD|M1C1|a3s1|jkoqt||
mélasse de grenade|acide|AD|C1M1|a3s2|fgi||
verjus|acide|A|V1|a3|abgi||
vinaigre de xérès|acide|A|M1E1|a3|abce||W
vinaigre balsamique|acide|AD|M1E1|a2s2|d||W
vinaigre de cidre|acide|A|E2|a3|abcs||W
vinaigre de riz|acide|A|E1|a3|klmn||
vinaigre noir|acide|A|M2|a3u1|l||G
tomatillo|acide|A|V2|a3|o|23|
vin blanc|acide|A|E2|a2|abde||oW
vin rouge|acide|A|E1C1|a2m1|abde||oW
câpres|condiment|A|S2V1|l2a2|abdf||
cornichon|condiment|AK|V2|a3|abs||U
beurre|gras|L|E3|g3|abcs||Dw
beurre noisette|gras|L|M3E2|g3|abcs||Dw
crème|laitage|LD|E3|g3|abst||Dw
yaourt/labneh|laitage|LAD|E2|a2g1|fghijr||Dwr
skyr|laitage|LAD|E2|a2|s||Dwr
mascarpone|laitage|LD|E3|g3s1|d||Dwrs
ricotta|laitage|LD|E2|g2|d||Dwr
lait de coco|laitage|LD|E3|g3s1|jkqt||
huile d'olive|gras|L|V2|g3m1|bcdefgh||r
huile de sésame|gras|P|M3|g2|lmn||Zr
tahini/tahin|puree|LD|M2|g3m1|fgi||Zr
beurre de cacahuète/pâte d'arachide|puree|LD|M3|g3|klq||P
beurre blanc|sauce|L|E3S1|g3a2|a||DwoW
hollandaise|sauce|L|E3T1|g3a2|a||DEw
jus de viande/fond brun|sauce|L|M3S2|u3|abd||vb
sauce vierge|sauce|L|T2V2C1|g2a2|ac|2|
fumet de poisson/bouillabaisse|sauce|L|S3T1|u3|abdet||vhF
aïoli|sauce|L|S2V1|g3p1|ce||E
romesco|sauce|L|M2C2|g2a1|e||N
pesto|sauce|L|T3V1E1|g3l1|d|2|NDw
sauce tomate|sauce|L|C3S1|a2u2|bdefoqt||
chermoula|sauce|L|T3S1V1|a2g2|h||
tarator|sauce|L|M2S1|g3a1|fg||NZ
mole negro/mole|sauce|L|M3C1|m2g2p1|o||NZP
bouillon dashi/dashi|sauce|L|S3M1|u3|m||vF
sauce soja/soja|condiment|L|M2S2|l3u3|klmnp||SG
miso|condiment|LD|S2M1E1|l3u3|mn||SG
gochujang|condiment|L|S2M1C1|p2s2u2|n||SG
doenjang|condiment|L|S3M1|l3u3|n||S
kimchi|condiment|GA|S3V1|a2p2l2|n||vFSC
nuoc-mâm/nuoc mam/sauce poisson|condiment|L|S3|l3u3|k||vF
sauce huître|condiment|L|S2M1|u3s1l2|kl||vMGS
harissa|condiment|P|C2M1T1|p3|gh||
moutarde|condiment|LP|S2V1|p2a1|abcs||UW
anchois|condiment|P|S3|l3u3|abde||vF
parmesan|fromage|KP|E2S1M1|u3l2|d||Dwr
pecorino|fromage|KP|E2S1|l3u2|d||Dwr
comté|fromage|HK|E2M2|u3g2|abc||Dwr
lard/lardons/guanciale|charcut|PK|M2S1|l2g3u2|abdlnst||vx
chorizo|charcut|P|M2C1|l2g3p1|e||vx
crevettes séchées|condiment|P|S3M1|u3l2|klqt||vCh
aji amarillo|condiment|LP|C3E1|p2|p||
sofrito créole|sauce|L|V2C1S1|u1|t||Y
niter kibbeh|gras|L|E2T3|g3|r||Dw
ghee|gras|L|M2E2|g3|j||Dw
noisette|noix|KD|M2E1|g2s1|abcdes||Nr
amande|noix|KD|M1E1|g2|abdefghij||Nr
noix|noix|KD|M1|g2m1|abcfist|34|Nr
pistache|noix|KD|V1M1E1|g2|adfghijt||Nr
pignon de pin|noix|KD|M1T1|g2|dfgh||N
noix de cajou|noix|KD|E1M1|g2s1|jklqt||N
cacahuète/arachide|noix|KD|M2|g2|klnopqt||P
sésame grillé/sésame|noix|KD|M3|g2|fghlmnt||Z
dukkah|noix|K|M3T2|l1g1|gh||NZ
graines de courge/pépites de courge|noix|KD|V1M2|g2|cos||
grué de cacao/cacao/chocolat noir|noix|KPD|M3E1|m3g1|aodtc||s
panko/chapelure|croute|K|M2||abdfmn||G
oignon frit/oignons frits|croute|K|M3S1|s1|agijk||G
nori|algue|KP|S3M1|u3l1|mn||
katsuobushi/bonite séchée|condiment|K|S3M3|u3|m||vFh
farofa|croute|K|M2|l1|t||
radis|legume|GKA|S2V1|p1|abcfghlmnos|12|r
grenade|fruit|KAD|C2|a2s2|cfghij|34|r
pomme|fruit|HGKD|E3V1|s2a1|abchjns|34|r
poire|fruit|HGD|E3R1|s3|abcdn|34|r
coing|fruit|HGD|E2R2|a1s1|abhi|3|
figue|fruit|HGD|E1V2R1|s3|abcdefgh|23|r
abricot|fruit|HGD|C3E2|s2a1|abchir|2|r
pêche|fruit|HGD|E3C2|s3a1|abcdet|2|r
cerise|fruit|HGD|E1M1R1|s2a1|abefis|2|r
fraise|fruit|HGD|E3C1|s2a1|abcdlms|12|r
framboise|fruit|HGAD|C3R1E1|a2s2|abcs|2|r
cassis/groseille/airelle|fruit|HGAD|C2S1V1|a3|abcs|2|r
rhubarbe|fruit|HGAD|V2|a3|abcs|1|
mangue|fruit|HGD|T2E3|s3a1|jkoqt|1234|r
ananas|fruit|HGAD|E3|s3a2|klopqt||r
banane|fruit|HGD|E3|s3|jkqt||r
litchi|fruit|HGD|R3E1|s3|klt|4|r
raisin/raisins secs|fruit|GD|E1R1|s3|abdefhijr|3|rW
datte|fruit|HGD|E1M1|s3|ghi||r
pruneau|fruit|GD|M1C1|s3a1|abhi||
miel|sucre|LPD|R3|s3|abcdefghirs||w
sirop d'érable|sucre|LPD|M3|s3|s||
sucre muscovado/sucre brun|sucre|PD|M3|s3|klmopt||s
fleur d'oranger|fleur|PD|R2T2||fghi||s
eau de rose|fleur|PD|R3||fghij||s
hibiscus/bissap|fleur|PAD|C2|a3|qot||
thé matcha/matcha|fleur|PD|V3S1|m2|m||s
café|fleur|PD|M3|m3|dfort||s
rhum|fleur|PD|E2M1||t||os`;

  const CERVEAUX = [
    ['a', 'La Grande Maison', 'France classique', 'Une sauce juste vaut trois garnitures.', 'beurre, échalote, réduction', 'poeler,rotir,braiser,pocher', [1, .5, 1.1, .6, 1.4, -.3]],
    ['b', 'Le Bistrot', 'France des terroirs', 'Si on ne sauce pas avec le pain, on a raté.', 'lard, oignon, vin', 'braiser,rotir,poeler,confire', [.7, .6, .8, .9, 1.4, -.5]],
    ['c', 'Le Potager', 'France végétale', 'Le légume ne garnit pas, il gouverne.', 'herbe, racine, fleur', 'rotir,cru,vapeur,braise', [1.2, .8, .7, 1.6, .7, .3]],
    ['d', 'La Nonna', 'Italie', 'Trois ingrédients. Le quatrième, je le confisque.', 'ail, huile d\'olive, tomate', 'mijoter,poeler,griller,rotir', [.9, .5, 1, 1.3, 1.4, -.6]],
    ['e', 'La Braise', 'Espagne', 'Le feu fait la moitié de l\'assaisonnement.', 'ail, pimentón, xérès', 'griller,braise,confire,poeler', [.8, 1, .7, .9, 1.2, .2]],
    ['f', 'L\'Égée', 'Grèce et Turquie', 'Le yaourt sait se taire, c\'est pour ça qu\'on l\'aime.', 'aneth, citron, yaourt', 'griller,rotir,mijoter,frire', [.7, 1.1, 1, 1, 1.2, 0]],
    ['g', 'Le Levant', 'Liban, Syrie, Palestine', 'Une table pleine rend les gens meilleurs.', 'tahini, citron, ail', 'braise,rotir,griller,frire', [.8, 1.2, 1, .8, 1.3, .2]],
    ['h', 'Le Souk', 'Maghreb', 'L\'épice parle bas, sinon elle ment.', 'cumin, coriandre, citron confit', 'braiser,griller,rotir,vapeur', [.9, 1, 1, .7, 1.4, .1]],
    ['i', 'Le Jardin persan', 'Iran', 'Aigre et doux dans la même cuillère.', 'safran, herbes, fruit acide', 'braiser,mijoter,rotir,griller', [1.1, 1.2, 1.2, .7, 1.2, .3]],
    ['j', 'La Route des épices', 'Inde', 'Une épice crue est une épice perdue.', 'gingembre, ail, oignon', 'mijoter,rotir,griller,frire', [.8, 1.1, 1.1, .5, 1.3, .3]],
    ['k', 'Le Mékong', 'Thaïlande et Viêt Nam', 'Salé, sucré, acide, piquant : il en manque un ?', 'citronnelle, piment, nuoc-mâm', 'wok,cru,vapeur,griller', [.7, 1.5, 1.4, .6, 1.2, .3]],
    ['l', 'Le Wok', 'Chine', 'Le feu d\'abord, la conversation après.', 'gingembre, ail, oignon nouveau', 'wok,vapeur,laquer,braiser', [.8, 1.2, 1.1, .5, 1.3, .1]],
    ['m', 'Le Silence', 'Japon', 'Retire encore une chose.', 'dashi, soja, mirin', 'cru,vapeur,griller,tempura', [1.3, .8, .9, 1.5, 1.2, -.3]],
    ['n', 'La Jarre', 'Corée', 'Ce qui attend devient profond.', 'ail, piment, soja fermenté', 'griller,braiser,wok,frire', [.8, 1.3, .9, .6, 1.3, .4]],
    ['o', 'La Milpa', 'Mexique', 'Brûler n\'est pas une faute, c\'est une couleur.', 'maïs, piment, citron vert', 'griller,braiser,braise,mijoter', [.7, 1.3, 1, .7, 1.3, .3]],
    ['p', 'Les Andes', 'Pérou', 'L\'acide cuisine sans allumer le feu.', 'aji, citron vert, coriandre', 'cru,wok,griller,mijoter', [.8, 1.4, 1, .6, 1.2, .5]],
    ['q', 'Le Mafé', 'Afrique de l\'Ouest', 'On cuisine pour ceux qui ne sont pas encore arrivés.', 'arachide, piment, tomate', 'mijoter,griller,frire,braiser', [.8, 1, 1.1, .6, 1.4, .1]],
    ['r', 'Les Hauts Plateaux', 'Éthiopie', 'Le plat se mange avec la main et avec les autres.', 'berbéré, oignon, niter kibbeh', 'mijoter,poeler,braiser,rotir', [.8, 1, 1, .5, 1.4, .1]],
    ['s', 'Le Nord', 'Scandinavie', 'L\'hiver aussi a un goût.', 'aneth, vinaigre, seigle', 'cru,rotir,pocher,poeler', [1, 1.1, .9, 1.6, .9, .5]],
    ['t', 'La Créole', 'Antilles et Louisiane', 'La sauce sait qui vient manger.', 'oignon, poivron, céleri', 'mijoter,griller,frire,braiser', [.8, 1.1, 1, .6, 1.3, .3]]
  ].map(([id, nom, ecole, devise, base, tech, w]) => ({ id, nom, ecole, devise, base, tech: tech.split(','), w }));

  // Intuitions : une manière de penser par cerveau, puis trois idées de construction, avec nos mots.
  // idée = héros ou catégories ; cuissons ; partenaires recherchés ; pourquoi. Ne nommez ici aucun chef réel.
  const INTUITIONS = {
    a: { style: `Tout le plat tient dans la sauce, montée à la dernière minute.`, aime: 'beurre blanc,hollandaise,jus de viande,estragon,échalote', idees: `poisson,saint-jacques;poeler;beurre blanc,poireau,estragon;Un poisson à peine pris, une sauce vive qui l'attend, jamais l'inverse.
boeuf,agneau;rotir,poeler;jus de viande,échalote,champignon;Le jus réduit jusqu'à briller : la viande n'a plus besoin de décor.
asperge,artichaut,œuf;vapeur,pocher;hollandaise,cerfeuil;Un légume nu, une sauce riche, une herbe pour respirer.` },
    b: { style: `Une cocotte au milieu de la table et du pain pour la fin.`, aime: 'beurre,crème,vin blanc,moutarde,thym', idees: `volaille;braiser,rotir;crème,champignon,vin blanc,thym;La crème prend le goût du fond de cocotte : c'est là qu'est le plat.
braise,porc;braiser,rotir;pomme de terre,moutarde,vinaigre de cidre,thym;Du fondant, puis un coup d'acide pour redonner faim.
lentille,haricot blanc,poireau;mijoter,vapeur,braiser;moutarde,lard,cornichon;Le plat du pauvre, assaisonné comme un plat de fête.` },
    c: { style: `Un seul légume, traité avec les égards d'un rôti.`, aime: 'betterave,carotte,céleri-rave,beurre noisette,estragon', idees: `betterave,céleri-rave,carotte,navet;rotir;beurre noisette,estragon,noisette;La racine cuite entière, lentement, puis tranchée comme une viande.
tomate,fraise,courgette;cru;fraise,vinaigre de xérès,baies roses;Le fruit et le légume du même jardin, le même jour, à peine touchés.
oignon,chou-fleur,topinambour;rotir;beurre noisette,comté,sauge,noisette;Le légume pauvre poussé jusqu'au caramel, sans jamais brûler.` },
    d: { style: `La mémoire d'une cuisine, servie autrement, sans rien trahir.`, aime: 'parmesan,vinaigre balsamique,basilic,ricotta', idees: `pâtes,riz,polenta;bouilli;parmesan,ricotta,vinaigre balsamique,sauge;Un seul fromage en plusieurs textures : fondu, frais, craquant.
tomate,aubergine;rotir,mijoter;burrata,basilic,panko;Le meilleur coin du plat au four, celui qui croustille, devient tout le plat.
porc,volaille;rotir,mijoter;lentille,vinaigre balsamique,romarin;L'acide doux du balsamique remplace la moitié du sel.` },
    e: { style: `Le bois, le sel, le temps juste. Rien d'autre à dire.`, aime: 'huile d\'olive,ail,paprika fumé,chorizo', idees: `boeuf,poisson,mer;griller,poeler;huile d'olive,ail,poivron;La braise assaisonne : on retire tout ce qui la couvre.
poireau,poivron,aubergine,oignon;griller,rotir;romesco,vinaigre de xérès,amande;Brûlé dehors, sucré dedans, et une sauce aux noix pour le lien.
poulpe,pomme de terre;griller,rotir;aïoli,paprika fumé,pomme de terre;La fumée deux fois : par le feu, puis par l'épice.` },
    f: { style: `Les plats que les villages n'ont jamais écrits.`, aime: 'yaourt,boulgour,mélasse de grenade,sumac,menthe', idees: `agneau;griller,braiser;yaourt,sumac,aubergine,menthe;Viande chaude, yaourt froid : tout le plaisir est dans la rencontre.
aubergine,courgette;griller,rotir;yaourt,aneth,noix;Le légume fumé, la noix, l'acide lacté : trois douceurs qui se réveillent.
pois chiche,boulgour,lentille;mijoter,bouilli;mélasse de grenade,menthe,oignon,noix;Le grain humble, l'aigre-doux, et l'herbe en quantité.` },
    g: { style: `Un légume pour héros, puis le crémeux, l'acide, l'herbe et le craquant, sans compter.`, aime: 'tahini,za\'atar,sumac,mélasse de grenade,yaourt,citron confit,grenade,coriandre fraîche', idees: `aubergine;griller,rotir;tahini,grenade,za'atar,pistache;Brûlée jusqu'à la fumée, noyée de tahini, réveillée par le fruit acide.
chou-fleur,carotte,potimarron,patate douce;rotir;yaourt,mélasse de grenade,coriandre fraîche,dukkah;Rôti plus fort qu'on n'ose, puis froid, acide et vert par-dessus.
volaille,agneau,poisson;rotir,griller;citron,sumac,oignon,pistache;Un plat de partage : une épice acide, beaucoup d'oignon, le jus au fond.` },
    h: { style: `Le sucré n'est jamais un dessert, c'est une épice de plus.`, aime: 'ras el hanout,citron confit,cannelle,amande,safran', idees: `agneau;braiser;pruneau,cannelle,amande;La viande cède, le fruit confit, l'amande rappelle qu'on a des dents.
volaille;braiser,rotir;citron confit,safran,oignon;Un citron qui a attendu, un oignon qui a fondu : la sauce se fait seule.
poisson,carotte;griller,rotir;chermoula,citron confit,pomme de terre;L'herbe et l'épice en marinade, pour cuire et pour servir.` },
    i: { style: `Un ragoût où l'herbe et le fruit pèsent autant que la viande.`, aime: 'safran,grenade,aneth,verjus,pistache,mélasse de grenade', idees: `canard,volaille;braiser,mijoter;mélasse de grenade,noix,safran;La noix épaissit, la grenade tranche : aigre et profond à la fois.
agneau;braiser,mijoter;verjus,épinard,fenugrec;Des herbes cuites longtemps, presque noires, et un acide pour les relever.
aubergine,tomate,œuf;mijoter,rotir;yaourt,curcuma,ail,oignon frit;Le fumé, le lacté, l'oignon frit : une cuillère, trois étages.` },
    j: { style: `Les saveurs de la rue, avec la précision d'un horloger.`, aime: 'yaourt,tamarin,garam masala,cardamome,noix de cajou', idees: `volaille,paneer,chou-fleur;griller,rotir;yaourt,garam masala,citron vert,noix de cajou;Une marinade lactée, un feu très fort, et l'acide seulement à la fin.
crevette,poisson;mijoter,poeler,griller;lait de coco,tamarin,gingembre;Du rond, de l'aigre, du piquant, dans cet ordre-là.
pois chiche,lentille,pomme de terre;mijoter,rotir;yaourt,tamarin,cumin,oignon frit;Chaud, froid, aigre, doux, craquant : tout dans la même bouchée.` },
    k: { style: `Quatre goûts qui se disputent et qui finissent d'accord.`, aime: 'nuoc-mâm,tamarin,lait de coco,citronnelle,galanga', idees: `poisson,concombre,bœuf;griller,cru;nuoc-mâm,citron vert,menthe,cacahuète;Une salade qui pique, qui coupe et qui sale, montée au dernier moment.
volaille,crevette,aubergine;mijoter,griller;lait de coco,galanga,citron vert;La pâte frite dans la crème de coco, puis seulement le liquide.
porc,poitrine de porc;braiser,griller;nuoc-mâm,tamarin,poivre noir,ananas;Un caramel salé, un fruit acide, et la viande au milieu.` },
    l: { style: `Chaque région a son feu, chaque feu sa sauce.`, aime: 'sauce soja,vinaigre noir,gingembre,oignon nouveau,huile de sésame', idees: `porc,poitrine de porc;braiser,laquer;sauce soja,anis étoilé,gingembre,vinaigre noir;Longtemps, doucement, jusqu'à ce que la sauce laque d'elle-même.
poisson;vapeur;sauce soja,gingembre,oignon nouveau;La vapeur d'abord, l'huile brûlante ensuite, versée sur l'herbe.
aubergine,tofu,volaille;wok,braiser;sauce soja,vinaigre noir,poivre de sichuan,cacahuète;Aigre, doux, piquant : le parfum du poisson, sans le poisson.` },
    m: { style: `La saison entière dans un bol presque vide.`, aime: 'bouillon dashi,yuzu,miso,shiso,katsuobushi', idees: `navet,potimarron,champignon,tofu;mijoter,vapeur,poeler;bouillon dashi,yuzu,shiso;Un bouillon clair, un légume, un parfum d'agrume : trois gestes, pas quatre.
aubergine,poisson,saumon;griller,vapeur;miso,yuzu,sésame grillé;Le miso caramélise en surface et protège le cœur.
saint-jacques,thon,bar;cru,poeler;sauce soja,yuzu,radis,nori;Couper juste, saler à peine, laisser l'iode parler.` },
    n: { style: `Le temps fait la moitié de la cuisine, le silence fait l'autre.`, aime: 'doenjang,champignon,sésame grillé,vinaigre de riz,huile de sésame', idees: `champignon,shiitaké;poeler,griller,braiser;miso,vinaigre de riz,sésame grillé;Un champignon glacé lentement, jusqu'à ce qu'il brille seul.
tofu,potimarron,navet;braiser,vapeur;doenjang,chou chinois,huile de sésame;Un ferment ancien, un légume d'aujourd'hui.
porc,poitrine de porc,bœuf;griller,wok;gochujang,kimchi,sésame grillé,pomme;Le gras grillé, le ferment acide, une feuille pour tout envelopper.` },
    o: { style: `Le brûlé, le maïs et le temps : une sauce peut avoir un âge.`, aime: 'mole negro,tortilla de maïs,maïs,piment chipotle,tomatillo', idees: `volaille,canard,patate douce;rotir,griller,braiser;mole negro,tortilla de maïs,oignon;La sauce est le plat, la viande l'accompagne.
maïs;griller,vapeur;piment chipotle,citron vert,coriandre fraîche;L'épi de rue, fumé et acide, avec la netteté d'une grande table.
porc,poulpe,poisson;griller,braiser;tomatillo,ananas,coriandre fraîche;Un fruit grillé, un vert acide, une galette chaude.` },
    p: { style: `Chaque altitude a son assiette : la mer, la vallée, la montagne.`, aime: 'quinoa,aji amarillo,pomme de terre,patate douce,maïs,citron vert', idees: `pomme de terre,patate douce,betterave;rotir,vapeur;aji amarillo,quinoa,avocat;Plusieurs tubercules, plusieurs couleurs, un grain d'altitude qui craque.
poisson,bar,cabillaud;cru,poeler;citron vert,aji amarillo,maïs,patate douce;L'acide saisit la chair, la patate douce calme le feu.
saint-jacques,crevette;poeler,griller;aji amarillo,avocat,quinoa;La mer posée sur la terre, en couches fines et nettes.` },
    q: { style: `Un grain ancien au centre, une sauce généreuse autour.`, aime: 'fonio,beurre de cacahuète,tamarin,hibiscus,gombo', idees: `volaille;griller,braiser;oignon,citron vert,piment,fonio;Beaucoup d'oignon, beaucoup d'acide, puis le feu.
bœuf,agneau,patate douce;mijoter,braiser;beurre de cacahuète,sauce tomate,fonio,piment;L'arachide épaissit et arrondit, la tomate l'empêche de peser.
poisson,crevette;griller,poeler;fonio,tamarin,mangue,piment;Un grain léger comme du sable, un fruit, un poisson grillé.` },
    r: { style: `Deux pays dans la même assiette, l'épice du premier, la clarté du second.`, aime: 'berbéré,niter kibbeh,teff,gingembre', idees: `volaille;mijoter;berbéré,niter kibbeh,oignon;L'oignon fond d'abord, longtemps et à sec. L'épice vient ensuite.
bœuf,agneau;poeler,braiser,mijoter;niter kibbeh,berbéré,teff;La viande saisie dans un beurre parfumé, servie sur le pain qui sert d'assiette.
saumon,lentille,carotte;poeler,rotir,mijoter;berbéré,yaourt,gingembre;Le Sud pour la chaleur, le Nord pour la fraîcheur.` },
    s: { style: `On conserve l'été, on fume l'automne, on sert l'hiver.`, aime: 'skyr,seigle,aneth,vinaigre de cidre,cassis', idees: `saumon,maquereau;cru,poeler,rotir;aneth,concombre,moutarde,seigle;Le sel, l'aneth, le temps, puis un pain de seigle qui craque.
betterave,céleri-rave,carotte;rotir;skyr,vinaigre de cidre,noisette,cassis;Une racine longtemps cuite, une baie aigre, un lait froid.
porc,agneau,bœuf;rotir,poeler;champignon,cassis,beurre noisette;La forêt autour de la viande : la baie, le champignon, la fumée.` },
    t: { style: `Une marmite qui nourrit la famille, les voisins et ceux qui passent.`, aime: 'sofrito créole,gombo,riz,laurier,thym', idees: `crevette,volaille;mijoter,poeler;gombo,sofrito créole,riz,laurier;Un fond coloré jusqu'au brun, le trio de légumes, et la patience.
poisson,poulpe;griller,braiser,poeler;curry colombo,citron vert,banane plantain,thym;Mariné à l'acide et au piment, puis grillé, puis arrosé encore.
haricot noir,niébé;mijoter;riz,sofrito créole,thym,lard;Les haricots s'écrasent un peu : ce sont eux qui lient.` }
  };
  CERVEAUX.forEach(c => { const x = INTUITIONS[c.id]; c.style = x.style; c.aime = x.aime.split(','); c.idees = x.idees.split('\n').map(l => { const [h, t, p, dit] = l.split(';'); return { h: h.split(','), t: t.split(','), p: p.split(','), dit }; }); });

  // Classiques à réinterpréter : nom/alias ; maison ; héros possibles ; cuisson d'origine ; âme ; ce qui doit rester
  const CLASSIQUES = `blanquette de veau/blanquette;a;épaule de veau,veau;pochée à blanc;crème,champignon,citron;Le blanc sur blanc : la crème, le champignon, la pointe de citron.
bœuf bourguignon/bourguignon;b;joue de bœuf,bœuf;braisé au vin;vin rouge,lard,champignon;Le vin réduit, le lard, le champignon.
pot-au-feu;b;joue de bœuf,bœuf;bouilli longuement;poireau,carotte,moutarde;Le légume cuit dans le goût de la viande, et la moutarde qui réveille.
coq au vin;b;poulet;braisé au vin;vin rouge,lard,champignon;La volaille teintée de vin et la garniture grand-mère.
poulet basquaise/basquaise;b;poulet;mijoté;poivron,tomate,piment d'espelette;Le poivron fondu, la tomate, le piment doux.
cassoulet;b;haricot blanc;gratiné en terre;lard,thym,panko;Le haricot crémeux sous la croûte.
hachis parmentier/parmentier;b;joue de bœuf,canard;gratiné;pomme de terre,beurre,panko;L'effiloché sous le moelleux, et la croûte.
navarin d'agneau/navarin;b;agneau;mijoté;navet,carotte,thym;L'agneau et les légumes nouveaux dans un seul jus.
petit salé aux lentilles/petit salé;b;lentille,porc;bouilli;lard,carotte,moutarde;La lentille qui boit le salé.
endives au jambon;b;endive;gratinées;comté,lard,muscade;L'amer, le fumé et le fromage qui file.
gratin dauphinois/dauphinois;b;pomme de terre;au four, dans la crème;crème,ail,muscade;La pomme de terre qui lie la crème toute seule.
soupe à l'oignon/gratinée à l'oignon;b;oignon;en bouillon gratiné;comté,vin blanc,thym;L'oignon presque confit et le fromage dessus.
œufs en meurette/meurette;b;œuf;pochés au vin;vin rouge,lard,échalote;Le jaune qui coule dans la sauce au vin.
poireaux vinaigrette/poireau vinaigrette;b;poireau;à l'eau, servis froids;moutarde,vinaigre de cidre,noix;Le poireau fondant et la sauce qui pique.
brandade de morue/brandade;b;cabillaud;pilée;pomme de terre,ail,huile d'olive;Le poisson, l'ail et l'huile montés ensemble.
ratatouille;c;aubergine,courgette;mijotée;tomate,poivron,thym,ail;Le jardin d'été dans une seule cocotte.
bouillabaisse;a;bar,cabillaud;bouillie vivement;fumet de poisson,fenouil,safran;Le safran, le fenouil et le jus de roche.
sole meunière/poisson meunière/meunière;a;cabillaud;à la poêle;beurre noisette,citron,persil;Le beurre noisette qui mousse sur le citron.
canard à l'orange;a;canard;rôti;orange,vinaigre de xérès,jus de viande;L'aigre-doux de l'orange contre le gras du canard.
steak au poivre;a;bœuf;à la poêle;crème,poivre noir,échalote;La croûte de poivre et la crème pour l'éteindre.
tarte tatin/tatin;b;pomme;caramélisée au four;beurre,sucre muscovado;Le fruit confit dans son caramel.
pêche melba/melba;a;pêche;pochée;framboise,vanille,amande;La pêche tendre, la framboise vive, la vanille.
poire belle-hélène/belle hélène;a;poire;pochée;grué de cacao,crème,vanille;Le froid de la poire, l'amer du chocolat.
carbonara;d;pâtes;à l'eau, liées hors du feu;lard,pecorino,poivre noir;Le gras, le fromage de brebis, beaucoup de poivre.
osso buco/ossobuco;d;épaule de veau,veau;braisé;citron,persil,ail;La gelée de l'os et le trio citron, ail, persil.
parmigiana;d;aubergine;frite puis gratinée;sauce tomate,parmesan,basilic;Des couches d'aubergine, de tomate et de fromage.
risotto;d;riz;mouillé peu à peu;parmesan,beurre,vin blanc;Le grain ferme dans sa crème sans crème.
paella;e;riz,crevette;en plat large;safran,poivron,tomate;Le safran et la croûte au fond du plat.
poulpe à la galicienne/pulpo a feira;e;poulpe;bouilli;pomme de terre,paprika fumé,huile d'olive;Trois choses rouges et tendres sur une planche.
moussaka;f;aubergine,agneau;gratinée;tomate,cannelle,yaourt;L'aubergine fondante et la cannelle qu'on ne nomme pas.
houmous/hummus;g;pois chiche;écrasé;tahini,citron,cumin;Le pois chiche et le tahini, à parts presque égales.
falafel/falafels;g;pois chiche;frit;coriandre fraîche,tahini,cumin;Le vert dedans, le craquant dehors.
tajine d'agneau/tajine aux pruneaux/tajine;h;agneau;à l'étouffée;pruneau,cannelle,amande;La viande qui cède et le fruit confit.
couscous royal/couscous maison;h;poulet,agneau;à la vapeur;semoule,carotte,ras el hanout;Le grain aérien et le bouillon à part.
fesenjan/fesenjoon;i;canard,poulet;mijoté;noix,mélasse de grenade,safran;La noix qui épaissit, la grenade qui tranche.
butter chicken/poulet au beurre;j;poulet;mijoté;sauce tomate,crème,garam masala;La tomate douce, la crème, l'épice chaude.
pad thaï/pad thai;k;nouilles de riz,crevette;au wok;tamarin,cacahuète,nuoc-mâm;L'aigre, le salé, la cacahuète.
porc aigre-doux/porc à l'aigre-doux;l;porc;frit puis laqué;ananas,vinaigre de riz,sauce soja;L'acide et le sucre à égalité.
canard laqué;l;canard;laqué;sauce soja,miel,anis étoilé;La peau brillante et l'anis.
saumon teriyaki/teriyaki;m;saumon;laqué;sauce soja,gingembre,sésame grillé;La laque salée-sucrée sur une chair tendre.
bibimbap;n;riz,bœuf;en bol brûlant;gochujang,épinard,sésame grillé;Le riz qui accroche et la pâte de piment.
ceviche;p;bar,cabillaud;cru, saisi à l'acide;citron vert,coriandre fraîche,patate douce;L'acide minute et la douceur du tubercule.
mole poblano/poulet au mole;o;poulet;poché puis nappé;mole negro,tortilla de maïs,oignon;La sauce noire, profonde, un peu amère.
guacamole;o;avocat;écrasé;citron vert,coriandre fraîche,oignon;Le gras vert et l'acide.
mafé/maffé;q;joue de bœuf,poulet;mijoté;beurre de cacahuète,sauce tomate,piment;L'arachide et la tomate.
poulet yassa/yassa;q;poulet,cabillaud;mariné, grillé, mijoté;oignon,citron vert,piment;L'oignon fondu et l'acide.
doro wat;r;poulet;mijoté;berbéré,oignon,niter kibbeh;L'oignon fondu à sec et le berbéré.
gravlax/saumon gravlax;s;saumon;salé, cru;aneth,moutarde,concombre;L'aneth, le sel, la sauce moutarde.
gumbo;t;crevette,poulet;mijoté;gombo,sofrito créole,riz;Le roux brun, le gombo, le trio de légumes.
colombo de poulet/colombo de porc;t;poulet,porc;mijoté;curry colombo,citron vert,patate douce;L'épice douce et le citron vert.`.split('\n').map(l => { const [n, c, h, cuit, ame, garde] = l.split(';'), a = n.split('/'); return { nom: a[0], alias: a, c, h: h.split(','), cuit, ame: ame.split(','), garde }; });

  // Bases : la grammaire commune. Titre | famille | texte
  const BASES = [
    ['Béchamel', 'Sauces mères', '50 g de beurre, 50 g de farine, 1 l de lait. Cuire le roux 2 min sans coloration, verser le lait froid en fouettant, cuire 10 min à frémissement. Muscade, sel. Avec du gruyère et des jaunes : Mornay.'],
    ['Velouté', 'Sauces mères', '60 g de beurre, 60 g de farine, 1 l de fond blanc ou de fumet. Roux blond, mouiller, cuire 20 min en écumant. Avec crème et citron : suprême.'],
    ['Espagnole et demi-glace', 'Sauces mères', 'Roux brun, garniture aromatique, tomate, fond brun ; longue réduction, dépouillage. Réduite encore de moitié avec du fond : demi-glace. Mère des sauces bordelaise, madère, Robert.'],
    ['Sauce tomate', 'Sauces mères', 'Suer oignon et ail à l\'huile, ajouter 1 kg de tomates, thym, laurier. Compoter 40 min à découvert. Une pincée de sucre seulement si la tomate est acide.'],
    ['Hollandaise', 'Sauces mères', '4 jaunes, 2 c. à soupe d\'eau, 250 g de beurre clarifié tiède, citron. Fouetter le sabayon sans dépasser 65 °C, monter au beurre en filet. À l\'estragon et à l\'échalote réduite au vinaigre : béarnaise. À servir aussitôt.'],
    ['Mayonnaise', 'Sauces froides', '1 jaune, 1 c. à café de moutarde, 20 cl d\'huile, vinaigre. Tout à la même température ; l\'huile en goutte puis en filet. Tranchée : repartir d\'un jaune neuf et incorporer la sauce ratée.'],
    ['Vinaigrette', 'Sauces froides', 'Trois parts d\'huile pour une d\'acide. Dissoudre le sel dans le vinaigre avant l\'huile. La moutarde stabilise l\'émulsion.'],
    ['Beurre blanc', 'Sauces chaudes', '3 échalotes, 10 cl de vin blanc, 5 cl de vinaigre, réduire presque à sec. Monter avec 200 g de beurre froid en dés, sans faire bouillir.'],
    ['Fond brun', 'Fonds', 'Os rôtis à 220 °C, garniture aromatique colorée, tomate, eau froide à hauteur. Frémir 6 à 8 h, écumer, ne jamais saler. Passer et refroidir vite.'],
    ['Fond blanc', 'Fonds', 'Os blanchis, poireau, carotte, oignon, bouquet garni, eau froide. Volaille : 2 h 30. Veau : 4 h et plus. Frémir, jamais bouillir : le fond se troublerait.'],
    ['Fumet de poisson', 'Fonds', 'Arêtes de poisson maigre dégorgées, échalote, vin blanc, eau froide. 20 à 25 min, pas plus : au-delà, l\'amertume arrive.'],
    ['Brunoise, julienne, mirepoix', 'Tailles', 'Brunoise : dés de 2 mm. Julienne : bâtonnets de 1 à 2 mm d\'épaisseur, 5 cm de long. Mirepoix : gros dés, à passer ensuite. La régularité sert la cuisson, pas la photo.'],
    ['Saisir', 'Cuissons', 'Sécher la surface, chauffer fort, ne pas surcharger la poêle, ne pas bouger. L\'eau empêche la coloration. La réaction de Maillard devient rapide vers 140 °C.'],
    ['Braiser', 'Cuissons', 'Colorer, suer la garniture, mouiller à mi-hauteur, couvrir. 2 h 30 à 4 h entre 130 et 150 °C au four. Le collagène fond en gélatine : c\'est lui qui fait la sauce.'],
    ['Laisser reposer', 'Cuissons', 'Une pièce rôtie repose sous une feuille, sans l\'enfermer : 5 min pour un steak, 15 à 20 min pour un rôti. La température à cœur monte encore de quelques degrés.'],
    ['Pâte brisée', 'Pâtes', '250 g de farine, 125 g de beurre froid, 5 cl d\'eau, 5 g de sel. Sabler, amalgamer sans pétrir, reposer 1 h au froid.'],
    ['Pâte à choux', 'Pâtes', '25 cl d\'eau, 100 g de beurre, 150 g de farine, 4 œufs. Dessécher la panade 2 min, puis incorporer les œufs un à un. Cuire à 180 °C sans ouvrir le four.'],
    ['Crème anglaise', 'Desserts', '50 cl de lait, 5 jaunes, 100 g de sucre, vanille. Cuire à la nappe entre 82 et 84 °C, en remuant. Refroidir aussitôt.'],
    ['Crème pâtissière', 'Desserts', '50 cl de lait, 4 jaunes, 100 g de sucre, 45 g de fécule. Fouetter jusqu\'à ébullition, 1 à 2 min. Filmer au contact, refroidir vite.'],
    ['Meringue', 'Desserts', 'Française : 50 g de sucre par blanc, monté à froid. Suisse : chauffée au bain-marie. Italienne : sirop à 118-121 °C versé sur les blancs.'],
    ['Saler', 'Assaisonnement', 'Goûter à la température de service : le froid éteint le sel et le sucre. Environ 8 à 10 g de sel par kilo de viande ou de légumes, 10 g par litre d\'eau de pâtes.'],
    ['Plat plat ou plat lourd', 'Assaisonnement', 'Fade : d\'abord le sel, puis l\'acide. Lourd : acide ou herbe fraîche. Trop acide : gras ou une pointe de sucre. Trop salé : diluer ou augmenter la quantité. Trop pimenté : gras, laitage.'],
    ['Dashi', 'Bases du monde', '10 g de kombu dans 1 l d\'eau froide, 30 min, chauffer jusqu\'à 60 °C. Retirer, porter à frémissement, 20 g de katsuobushi, hors du feu 2 min, filtrer.'],
    ['Tadka', 'Bases du monde', 'Épices entières jetées dans du ghee chaud, quelques secondes, jusqu\'à ce qu\'elles crépitent. Verser aussitôt sur le plat. Brûlées, elles sont amères : recommencer.'],
    ['Nixtamal', 'Bases du monde', 'Maïs sec cuit puis reposé une nuit avec de la chaux alimentaire, rincé et moulu en masa. C\'est ce qui permet à la tortilla de tenir et rend sa niacine assimilable.'],
    ['Pâte de curry', 'Bases du monde', 'Piment, citronnelle, galanga, ail, échalote pilés du plus dur au plus mou. Frire dans la crème de coco jusqu\'à ce que l\'huile se sépare, puis mouiller.'],
    ['Taratour', 'Bases du monde', '100 g de tahini, 40 ml de citron, ail, sel, 80 à 100 ml d\'eau très froide. La pâte se serre avant de se détendre : continuer l\'eau jusqu\'au ruban.'],
    ['Lacto-fermentation', 'Bases du monde', '20 g de sel par kilo de légumes, tassés, immergés sous leur jus, à 18-22 °C pendant 1 à 3 semaines. Moisissure colorée ou odeur putride : jeter le bocal.'],
    ['Ceviche', 'Bases du monde', 'Poisson très frais, préalablement congelé, coupé en dés, sel d\'abord, citron vert ensuite, 5 à 10 min. L\'acide change la texture mais ne stérilise pas.'],
    ['Températures à cœur', 'Sécurité', 'Volaille 74 °C. Viande hachée 70 °C. Porc 63 °C avec 3 min de repos. Poisson 63 °C. Des cuissons plus basses existent pour bœuf, agneau et canard en pièce entière ; à éviter pour les jeunes enfants, les femmes enceintes et les personnes âgées ou fragiles.'],
    ['Poisson cru et refroidissement', 'Sécurité', 'Poisson servi cru : congelé avant, 7 jours au congélateur domestique à -18 °C. Plat cuisiné gardé : sous 10 °C en moins de 2 h, puis entre 0 et 4 °C.']
  ].map(([titre, famille, texte]) => ({ titre, famille, texte }));

  const vec = s => { const o = {}; for (const [, k, n] of (s || '').matchAll(/([A-Za-z])(\d)/g)) o[k] = +n; return o; };
  const INGREDIENTS = ING.trim().split('\n').map(l => {
    const [noms, cat, roles, ar, go, cer, sai, fl] = l.split('|'), n = noms.split('/');
    return { nom: n[0], alias: n, cat, roles, ar: vec(ar), go: vec(go), cer, sai: sai || '1234', fl: fl || '' };
  });
  root.SAVOIR = { FAMILLES, GOUTS, ALLERGENES, INGREDIENTS, CERVEAUX, BASES, CLASSIQUES };
})(typeof window === 'undefined' ? globalThis : window);
