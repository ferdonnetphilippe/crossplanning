import { useEffect, useRef, useState } from "react";

const HIERARCHIE = [
  ["Désir", "Ai-je faim ?"],
  ["Matière", "Que peut devenir cette matière ?"],
  ["Identité", "Pourquoi ce plat appartient-il à Pollen ?"],
  ["Goût", "Est-il réellement bon ?"],
  ["Geste", "Quel est le verbe du plat ?"],
  ["Service", "Peut-on réellement le produire ?"],
  ["Économie", "Est-ce viable ?"],
  ["Forme", "Comment le donner à voir, à nommer, à raconter ?"],
];

const COMMANDES = [
  ["Idée", "Un plat pas encore fait. DÉMÉTER juge l'idée, le veto est ouvert.", "GO · NO-GO · PROTOTYPE"],
  ["Recette", "Une recette écrite, la tienne ou celle d'un chef. Jugement sur papier, l'Avocat parle d'abord.", "GO · PROTOTYPE"],
  ["Goûté", "Ce que tu as goûté. Le jugement part de tes mots, et d'eux seuls.", "GO · NO-GO · PROTOTYPE"],
  ["Crée", "Un plat neuf : trois pistes, la recette en quatorze rubriques, la Fiche Pollen.", "PROTOTYPE"],
  ["Vite", "En plein service. Trois questions, puis le verdict. Rien d'autre.", "GO · NO-GO · PROTOTYPE"],
  ["Accord", "Deux ingrédients. Ce que la table FlavorDB dit, puis l'essai qui tranche.", "GO · PROTOTYPE"],
  ["Carnet", "Tes notes en vrac, remises au format du Carnet. Rien d'ajouté.", "—"],
  ["Diptyque", "Le même plat, deux fois : la version traditionnelle et son dressage d'origine, puis la version contemporaine et son design.", "PROTOTYPE"],
];

const PEINTRES = [
  ["Cy Twombly", "Geste · trace · énergie"],
  ["Giorgio Morandi", "Retenue · espace · silence"],
  ["Henri Matisse", "Couleur · arabesque · abondance"],
];

const COULEURS = [
  ["Bordeaux", "#5E1A2B", "Betterave, chou rouge, grenade", "Rôtir, glacer, laquer"],
  ["Rouge vif", "#B3321F", "Poivron rôti, piment d'Alep, sumac", "Brûler, peler, infuser"],
  ["Orange", "#C8652A", "Carotte, potimarron, safran", "Rôtir fort, confire"],
  ["Jaune", "#D9A933", "Curcuma, coing, citron confit", "Pocher, confire au sel"],
  ["Vert vif", "#5E8C3A", "Persil, menthe, pistache", "Blanchir, mixer froid"],
  ["Vert sombre", "#2F4030", "Blette, feuille de vigne, olive", "Faire tomber, frire"],
  ["Crème", "#EFE7D8", "Labneh, tahini, chou-fleur", "Étaler en premier"],
  ["Brun doré", "#8A5A2B", "Beurre noisette, mélasse, noix", "Torréfier, réduire"],
  ["Noir", "#1A1816", "Nigelle, ail noir, citron noir", "Brûler franchement"],
  ["Bleu", "#5B7894", "Bourrache, fleur de romarin", "Ou la vaisselle"],
];

const LIVRE = [
  ["Poulet basquaise façon Nippa", "Plat"],
  ["Pleurotes en chawarma, iceberg et verre de poivron", "Rolls"],
  ["Fricassée, vin jaune et morilles", "Plat"],
  ["Crème de potimarron rôti, sauge et noisette", "Soupe"],
  ["Kefta à la braise, aubergine brûlée", "Plat"],
  ["Falafel écrasé, toum rouge, navets roses", "Mezze"],
  ["Betterave en deux états, carotte au cumin, noix", "Mezze"],
  ["Méchouia dans la feuille", "Rolls"],
];

const METHODE = [
  ["Le verbe", "Changer le verbe avant de changer la garniture.", "Rôtir · brûler · sécher · fermenter · confire · fumer · infuser · réduire · monter · glacer"],
  ["Le saut au plafond", "Un geste dont le bénéfice dépasse de loin son coût.", "Réel, reproductible, transmissible en quelques secondes. Sinon, c'est un caprice."],
  ["Rien ne se perd", "Peau, épluchure, jus, eau de cuisson, parure.", "Seulement si la transformation crée du goût. Le zéro déchet n'excuse rien."],
  ["La femme qui t'a nourri", "Reconnaîtrait-elle quelque chose dans ce plat ?", "Pas une imitation. Une filiation : un geste, une odeur, une manière de donner."],
  ["La règle de l'arrêt", "Une amélioration qui n'améliore rien est une dégradation.", "Bon, lisible, désirable, exécutable : on n'ajoute plus."],
  ["Le mot interdit", "« Intéressant » n'est pas un diagnostic.", "Dire : trop acide, sage, sec, confus, généreux, profond, juste."],
];

const NEZ = [
  ["Tête", "Ce qui monte au nez à l'ouverture. Volatil, fugace."],
  ["Cœur", "Ce qui tient en bouche. La chair de l'accord."],
  ["Fond", "Ce qui reste après avoir avalé, et décide si l'on reprend une bouchée."],
];

const CODES_NEZ = ["BRUT", "FICHE", "CONTRE", "Harmonique", "Température"];

const NAV = [
  ["manifeste", "Manifeste"],
  ["methode", "La méthode"],
  ["conseil", "Le conseil"],
  ["couleurs", "Couleurs"],
  ["livre", "Le livre"],
  ["consulter", "Consulter"],
];

function Reveal({ children, className = "", as: Tag = "div" }) {
  const ref = useRef(null);
  const [vu, setVu] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && (setVu(true), io.disconnect()),
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={`reveal ${vu ? "is-in" : ""} ${className}`}>
      {children}
    </Tag>
  );
}

function Header() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`header ${scrolled ? "is-scrolled" : ""}`}>
      <a href="#top" className="brand">Pollen</a>
      <nav>
        {NAV.map(([id, label]) => (
          <a key={id} href={`#${id}`} className={id === "consulter" ? "nav-cta" : ""}>
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="hero">
      <div className="hero-inner">
        <p className="eyebrow">Le Mans · Table méditerranéenne-levantine</p>
        <h1>
          Pollen
        </h1>
        <p className="hero-line">
          Une matière. Un territoire. Un geste.
          <br />
          Un désir. Une mémoire.
        </p>
        <div className="hero-actions">
          <a href="#consulter" className="btn btn-dark">Consulter DÉMÉTER</a>
          <a href="#manifeste" className="btn btn-line">Lire le manifeste</a>
        </div>
      </div>
      <div className="hero-mark" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <p className="hero-sign">Philippe Ferdonnet</p>
    </section>
  );
}

function Manifeste() {
  return (
    <section id="manifeste" className="section">
      <Reveal className="loi">
        <p className="eyebrow">La loi zéro</p>
        <blockquote>Est-ce que cette idée me donne faim&nbsp;?</blockquote>
        <p className="loi-sub">
          Si non, on ne la sauve pas. Ni par la technique, ni par le récit, ni par
          l'intelligence du concept. On recommence. Le système est au service de
          l'assiette ; l'assiette n'est jamais au service du système.
        </p>
      </Reveal>

      <div className="grid-2">
        <Reveal>
          <p className="eyebrow">Une grammaire, pas un décor</p>
          <h2>La Méditerranée de Pollen</h2>
          <p className="lead">
            Maghreb, Levant, Grèce, Turquie, Perse, Méditerranée française. Tahini et
            fleur d'oranger, sumac et tomate française, beurre et harissa&nbsp;: chaque
            rencontre doit être nécessaire.
          </p>
          <p className="muted">
            Le goût avant la technologie. La matière avant le geste. La saison avant la
            disponibilité. La générosité avant la démonstration.
          </p>
        </Reveal>
        <Reveal>
          <p className="eyebrow">Qui gagne quand deux exigences s'opposent</p>
          <ol className="hierarchie">
            {HIERARCHIE.map(([mot, q], i) => (
              <li key={mot}>
                <span className="num">{String(i + 1).padStart(2, "0")}</span>
                <span className="mot">{mot}</span>
                <span className="q">{q}</span>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>

      <Reveal className="cap">
        <p className="eyebrow">Le cap en bouche</p>
        <p className="cap-text">
          L'ampleur sans la lourdeur, le plein qui salive. Rien de sec, rien d'allégé,
          mais rien qui pèse.
        </p>
      </Reveal>
    </section>
  );
}

function Methode() {
  return (
    <section id="methode" className="section section-cream">
      <Reveal className="section-head">
        <p className="eyebrow">Ce que DÉMÉTER demande à chaque plat</p>
        <h2>La méthode</h2>
        <p className="lead">
          Pose la matière sur la table. Trouve son territoire, son héros, son verbe.
          Trouve ce qui peut être supprimé. Goûte, corrige, puis arrête-toi.
        </p>
      </Reveal>
      <div className="methode">
        {METHODE.map(([titre, phrase, detail]) => (
          <Reveal key={titre} className="methode-item">
            <h3>{titre}</h3>
            <p className="methode-phrase">{phrase}</p>
            <p className="methode-detail">{detail}</p>
          </Reveal>
        ))}
      </div>
      <Reveal className="nez">
        <p className="eyebrow">LE NEZ · l'ordre d'un accord</p>
        <div className="nez-row">
          {NEZ.map(([mot, desc]) => (
            <div key={mot} className="nez-temps">
              <span className="nez-mot">{mot}</span>
              <span className="nez-desc">{desc}</span>
            </div>
          ))}
        </div>
        <p className="nez-note">
          La chimie explique après le nez ; elle ne plaide jamais contre lui. Sur papier,
          un accord reste « à vérifier en bouche ».
        </p>
      </Reveal>
    </section>
  );
}

function Conseil() {
  return (
    <section id="conseil" className="section section-dark">
      <Reveal className="section-head">
        <p className="eyebrow">DÉMÉTER · LE NEZ</p>
        <h2>Le conseil</h2>
        <p className="lead">
          Il juge avec l'exigence d'un grand cuisinier et l'honnêteté de quelqu'un qui
          n'a pas goûté. Il défend le plat avant de le critiquer, dit un défaut plutôt
          qu'une liste, et sait se taire quand le plat est juste.
        </p>
      </Reveal>
      <div className="commandes">
        {COMMANDES.map(([nom, desc, verdict]) => (
          <Reveal key={nom} className="commande">
            <h3>{nom}</h3>
            <p>{desc}</p>
            <span className="verdict">{verdict}</span>
          </Reveal>
        ))}
      </div>
      <Reveal className="peintres">
        <p className="eyebrow">Un seul peintre par assiette</p>
        <div className="peintres-row">
          {PEINTRES.map(([nom, mots]) => (
            <div key={nom} className="peintre">
              <span className="peintre-nom">{nom}</span>
              <span className="peintre-mots">{mots}</span>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

function Couleurs() {
  return (
    <section id="couleurs" className="section">
      <Reveal className="section-head">
        <p className="eyebrow">Bréviaire</p>
        <h2>Les couleurs</h2>
        <p className="lead">
          La couleur montre le goût, elle ne le remplace pas. Elle vient du produit et
          du geste, pas du décor. Jusqu'à trois couleurs maîtresses&nbsp;: la tension
          avant l'assortiment.
        </p>
      </Reveal>
      <div className="nuancier">
        {COULEURS.map(([nom, hex, produits, geste]) => (
          <Reveal key={nom} className="nuance">
            <div className="pastille" style={{ background: hex }} />
            <h3>{nom}</h3>
            <p>{produits}</p>
            <span>{geste}</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Livre() {
  return (
    <section id="livre" className="section section-cream">
      <Reveal className="section-head">
        <p className="eyebrow">Le livre de recettes</p>
        <h2>Derniers plats</h2>
        <p className="lead">
          Une recette qui n'a pas été goûtée, corrigée et refaite reste un prototype.
          Jamais « recette définitive ».
        </p>
      </Reveal>
      <ul className="livre">
        {LIVRE.map(([titre, registre]) => (
          <Reveal as="li" key={titre}>
            <span className="livre-titre">{titre}</span>
            <span className="livre-meta">{registre}</span>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

function lireImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const max = 1568;
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      const dataUrl = c.toDataURL("image/jpeg", 0.86);
      resolve({ mediaType: "image/jpeg", data: dataUrl.split(",")[1], preview: dataUrl });
    };
    img.onerror = () => reject(new Error("Image illisible."));
    img.src = url;
  });
}

// Rend le **gras** des réponses, sans interpréter de HTML.
function gras(texte) {
  return texte.split(/(\*\*[^*]+\*\*)/g).map((bout, i) =>
    bout.startsWith("**") && bout.endsWith("**") ? <strong key={i}>{bout.slice(2, -2)}</strong> : bout
  );
}

function Consulter() {
  const [fil, setFil] = useState([]);
  const [texte, setTexte] = useState("");
  const [image, setImage] = useState(null);
  const [attente, setAttente] = useState(false);
  const [erreur, setErreur] = useState("");
  const fileRef = useRef(null);
  const filRef = useRef(null);

  useEffect(() => {
    const el = filRef.current;
    if (el && fil.length) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [fil, attente]);

  const choisirImage = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      setImage(await lireImage(f));
    } catch (err) {
      setErreur(err.message);
    }
  };

  const envoyer = async (e) => {
    e?.preventDefault();
    if (attente || (!texte.trim() && !image)) return;
    const msg = { role: "user", text: texte.trim(), image };
    const suite = [...fil, msg];
    setFil(suite);
    setTexte("");
    setImage(null);
    setErreur("");
    setAttente(true);
    try {
      const r = await fetch("/api/demeter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: suite.map(({ role, text, image }) => ({
            role,
            text,
            image: image ? { mediaType: image.mediaType, data: image.data } : undefined,
          })),
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || "DÉMÉTER ne répond pas.");
      setFil([...suite, { role: "assistant", text: data.text }]);
    } catch (err) {
      setErreur(err.message === "Failed to fetch" ? "DÉMÉTER est hors ligne." : err.message);
    } finally {
      setAttente(false);
    }
  };

  const prefixe = (cmd) =>
    setTexte((t) => (/^\p{L}+\s*:/u.test(t) ? t.replace(/^\p{L}+\s*:\s*/u, `${cmd} : `) : `${cmd} : ${t}`));

  return (
    <section id="consulter" className="section section-dark consulter">
      <Reveal className="section-head">
        <p className="eyebrow">Consulter</p>
        <h2>Parle à DÉMÉTER</h2>
        <p className="lead">
          Écris, ou montre-lui une assiette, un produit, un dressage. Il dit ce qu'il voit,
          puis ce qu'il en pense.
        </p>
      </Reveal>

      <div className="chat">
        <div className="chat-fil" ref={filRef}>
          {fil.length === 0 && (
            <p className="chat-vide">
              Commence par une commande&nbsp;: <em>Idée</em>, <em>Recette</em>, <em>Goûté</em>,
              <em> Crée</em>, <em>Vite</em>, <em>Accord</em>, <em>Carnet</em> ou <em>Diptyque</em>.
            </p>
          )}
          {fil.map((m, i) => (
            <div key={i} className={`bulle bulle-${m.role}`}>
              {m.image && <img src={m.image.preview} alt="Photo envoyée" />}
              {m.text && <p>{gras(m.text)}</p>}
            </div>
          ))}
          {attente && (
            <div className="bulle bulle-assistant bulle-attente">
              <span />
              <span />
              <span />
            </div>
          )}
        </div>

        <div className="chips">
          {COMMANDES.map(([nom]) => (
            <button key={nom} type="button" onClick={() => prefixe(nom)}>
              {nom}
            </button>
          ))}
          <span className="chips-sep" aria-hidden="true" />
          {CODES_NEZ.map((code) => (
            <button key={code} type="button" className="chip-nez" onClick={() => prefixe(code)}>
              {code}
            </button>
          ))}
        </div>

        {image && (
          <div className="apercu">
            <img src={image.preview} alt="Aperçu" />
            <button type="button" onClick={() => setImage(null)} aria-label="Retirer la photo">
              Retirer
            </button>
          </div>
        )}

        <form className="saisie" onSubmit={envoyer}>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            onChange={choisirImage}
          />
          <button type="button" className="btn-photo" onClick={() => fileRef.current?.click()}>
            Photo
          </button>
          <textarea
            rows={1}
            value={texte}
            placeholder="Accord : grenade, figue"
            onChange={(e) => setTexte(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) envoyer(e);
            }}
          />
          <button type="submit" className="btn-envoyer" disabled={attente}>
            Envoyer
          </button>
        </form>
        {erreur && <p className="erreur">{erreur}</p>}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <span className="brand">Pollen</span>
      <p>La Méditerranée n'est pas une géographie. C'est une façon d'être à table.</p>
      <p className="footer-sceau">L'âme entre par les fissures.</p>
      <p className="muted">Le Mans · DÉMÉTER · LE NEZ</p>
    </footer>
  );
}

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Manifeste />
        <Methode />
        <Conseil />
        <Couleurs />
        <Livre />
        <Consulter />
      </main>
      <Footer />
    </>
  );
}
