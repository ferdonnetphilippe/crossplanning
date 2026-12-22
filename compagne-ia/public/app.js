const $ = (id) => document.getElementById(id);
const TRAITS = ["douce", "drôle", "directe", "curieuse", "calme", "énergique", "créative", "taquine"];
const CLE = "compagne-ia";
const MEMOIRE_TOUS_LES = 8; // messages de la personne entre deux relevés de souvenirs

const vide = () => ({ profil: null, messages: [], souvenirs: [], voix: false, depuisMemoire: 0 });
let etat = vide();
try {
  etat = { ...vide(), ...JSON.parse(localStorage.getItem(CLE)) };
} catch {}
let occupe = false;
let annulation = null;

function sauver() {
  try {
    localStorage.setItem(CLE, JSON.stringify(etat));
  } catch {
    // Stockage plein : on allège l'historique ancien.
    etat.messages = etat.messages.slice(-200);
    try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch {}
  }
}

/* ---------- Serveur ---------- */
async function appeler(chemin, corps, signal) {
  for (;;) {
    const rep = await fetch(chemin, {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json", "X-Code-Acces": encodeURIComponent(sessionStorage.getItem("code") ?? "") },
      body: JSON.stringify(corps),
    });
    if (rep.status === 401) {
      const code = prompt("Code d'accès :");
      if (code) {
        sessionStorage.setItem("code", code);
        continue;
      }
    }
    if (!rep.ok) throw new Error((await rep.json().catch(() => ({}))).erreur ?? "Le serveur ne répond pas.");
    return rep;
  }
}

async function* lireLignes(rep) {
  const lecteur = rep.body.pipeThrough(new TextDecoderStream()).getReader();
  let reste = "";
  for (;;) {
    const { value, done } = await lecteur.read();
    if (done) break;
    const lignes = (reste + value).split("\n");
    reste = lignes.pop();
    for (const l of lignes) if (l) yield JSON.parse(l);
  }
}

/* ---------- Discussion ---------- */
const enBas = () => ($("fil").scrollTop = $("fil").scrollHeight);
const jour = (t) => new Date(t).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

function element(balise, classe, texte = "") {
  const e = document.createElement(balise);
  e.className = classe;
  e.textContent = texte;
  return e;
}

function ajouterBulle(m, precedent) {
  if (!precedent || jour(precedent.t) !== jour(m.t)) $("fil").append(element("div", "jour", jour(m.t)));
  const b = element("div", `bulle ${m.role === "user" ? "moi" : "elle"}`, m.content);
  $("fil").append(b);
  return b;
}

function afficherFil() {
  $("fil").replaceChildren();
  etat.messages.forEach((m, i) => ajouterBulle(m, etat.messages[i - 1]));
  enBas();
}

function saluer() {
  const h = new Date().getHours();
  const { prenom, nom } = etat.profil;
  const bonjour = `${h >= 18 || h < 5 ? "Bonsoir" : "Bonjour"}${prenom ? ` ${prenom}` : ""}`;
  etat.messages.push({ role: "assistant", content: `${bonjour}, moi c'est ${nom}. Raconte-moi un peu : c'était quoi, le meilleur moment de ta journée ?`, t: Date.now() });
  sauver();
}

function occuper(v) {
  occupe = v;
  $("btn-envoi").disabled = v;
  $("etat").textContent = v ? "écrit…" : "Compagne IA";
}

async function repondre() {
  occuper(true);
  const controle = (annulation = new AbortController());
  const m = { role: "assistant", content: "", t: Date.now() };
  const bulle = ajouterBulle(m, etat.messages.at(-1));
  bulle.classList.add("attente");
  enBas();
  try {
    const rep = await appeler("api/discussion", {
      profil: etat.profil,
      souvenirs: etat.souvenirs,
      moment: new Date().toLocaleString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }),
      messages: etat.messages.slice(-60).map(({ role, content }) => ({ role, content })),
    }, controle.signal);
    let fini = false;
    for await (const ligne of lireLignes(rep)) {
      if (ligne.erreur) throw new Error(ligne.erreur);
      if (ligne.fin) fini = true;
      if (ligne.texte) {
        const suivre = $("fil").scrollHeight - $("fil").scrollTop - $("fil").clientHeight < 80;
        m.content += ligne.texte;
        bulle.classList.remove("attente");
        bulle.textContent = m.content;
        if (suivre) enBas();
      }
    }
    if (!fini || !m.content.trim()) throw new Error("La réponse a été interrompue.");
    etat.messages.push(m);
    sauver();
    parler(m.content);
    if (++etat.depuisMemoire >= MEMOIRE_TOUS_LES) memoriser();
  } catch (e) {
    if (controle.signal.aborted) return;
    bulle.remove();
    const err = element("div", "erreur", e instanceof TypeError ? "Connexion perdue." : e.message);
    const encore = element("button", "", "Réessayer");
    encore.onclick = () => {
      if (occupe) return;
      err.remove();
      repondre();
    };
    err.append(encore);
    $("fil").append(err);
    enBas();
  } finally {
    if (annulation === controle) occuper(false);
  }
}

function interrompre() {
  annulation?.abort();
  annulation = null;
  occuper(false);
  taire();
}

function envoyer() {
  const content = $("saisie").value.trim();
  if (!content || occupe) return;
  $("fil").querySelectorAll(".erreur").forEach((e) => e.remove());
  const m = { role: "user", content, t: Date.now() };
  ajouterBulle(m, etat.messages.at(-1));
  etat.messages.push(m);
  sauver();
  $("saisie").value = "";
  ajusterSaisie();
  taire();
  repondre();
}

/* ---------- Souvenirs ---------- */
async function memoriser() {
  etat.depuisMemoire = 0;
  sauver();
  const depart = etat;
  // Le relevé doit finir par un message de la personne.
  const fin = etat.messages.findLastIndex((m) => m.role === "user") + 1;
  const messages = etat.messages.slice(Math.max(0, fin - MEMOIRE_TOUS_LES * 2), fin).map(({ role, content }) => ({ role, content }));
  try {
    const { nouveaux } = await (await appeler("api/souvenirs", { messages, souvenirs: etat.souvenirs })).json();
    if (etat !== depart) return; // tout a été supprimé entre-temps
    for (const s of nouveaux) if (!etat.souvenirs.includes(s)) etat.souvenirs.push(s);
    etat.souvenirs = etat.souvenirs.slice(-60);
    sauver();
    afficherSouvenirs();
  } catch {
    // Sans gravité : le prochain relevé réessaiera.
  }
}

function afficherSouvenirs() {
  $("souvenirs").replaceChildren(
    ...etat.souvenirs.map((s) => {
      const li = document.createElement("li");
      const x = element("button", "", "Oublier");
      x.setAttribute("aria-label", `Oublier : ${s}`);
      x.onclick = () => {
        etat.souvenirs = etat.souvenirs.filter((y) => y !== s);
        sauver();
        afficherSouvenirs();
      };
      li.append(element("span", "", s), x);
      return li;
    }),
  );
}

/* ---------- Voix ---------- */
const synthese = window.speechSynthesis;
function taire() {
  synthese?.cancel();
  $("portrait").classList.remove("parle");
}
function parler(texte) {
  if (!etat.voix || !synthese) return;
  taire();
  const u = new SpeechSynthesisUtterance(texte.replace(/\p{Extended_Pictographic}/gu, ""));
  u.lang = "fr-FR";
  const voix = synthese.getVoices().filter((v) => v.lang.startsWith("fr"));
  u.voice = voix.find((v) => /am[ée]lie|audrey|marie|denise|hortense|julie|google/i.test(v.name)) ?? voix[0] ?? null;
  u.onstart = () => $("portrait").classList.add("parle");
  u.onend = u.onerror = () => $("portrait").classList.remove("parle");
  synthese.speak(u);
}
function afficherVoix() {
  $("btn-voix").hidden = !synthese;
  $("btn-voix").setAttribute("aria-pressed", etat.voix);
}
$("btn-voix").onclick = () => {
  etat.voix = !etat.voix;
  if (!etat.voix) taire();
  sauver();
  afficherVoix();
};

const Reconnaissance = window.SpeechRecognition ?? window.webkitSpeechRecognition;
if (Reconnaissance) {
  const micro = new Reconnaissance();
  micro.lang = "fr-FR";
  let ecoute = false;
  $("btn-micro").hidden = false;
  $("btn-micro").onclick = () => {
    taire();
    if (ecoute) micro.stop();
    else try { micro.start(); } catch {}
  };
  const marquer = (v) => {
    ecoute = v;
    $("btn-micro").setAttribute("aria-pressed", v);
  };
  micro.onstart = () => marquer(true);
  micro.onend = () => marquer(false);
  micro.onresult = (e) => {
    $("saisie").value = `${$("saisie").value} ${e.results[0][0].transcript}`.trim();
    ajusterSaisie();
    $("saisie").focus();
  };
}

/* ---------- Profil ---------- */
const formulaire = $("form-profil");
for (const t of TRAITS) {
  const l = document.createElement("label");
  const c = Object.assign(document.createElement("input"), { type: "checkbox", name: "traits", value: t, checked: t === "drôle" || t === "curieuse" });
  l.append(c, t);
  $("traits").append(l);
}
function limiterTraits() {
  const cases = [...formulaire.querySelectorAll("[name=traits]")];
  const plein = cases.filter((c) => c.checked).length >= 4;
  for (const c of cases) c.disabled = plein && !c.checked;
}
$("traits").onchange = limiterTraits;

function couleurs({ cheveux, peau }) {
  if (cheveux) document.documentElement.style.setProperty("--cheveux", cheveux);
  if (peau) document.documentElement.style.setProperty("--peau", peau);
}
formulaire.oninput = () => couleurs({ cheveux: formulaire.cheveux.value, peau: formulaire.peau.value });

function ouvrirProfil() {
  const p = etat.profil;
  if (p) {
    for (const c of ["nom", "prenom", "relation", "passions", "cheveux", "peau"]) formulaire.elements[c].value = p[c];
    for (const c of formulaire.querySelectorAll("[name=traits]")) c.checked = p.traits.includes(c.value);
    formulaire.majeur.checked = true;
    formulaire.querySelector(".principal").textContent = "Enregistrer";
    $("titre-profil").textContent = "Son profil";
  }
  limiterTraits();
  $("discussion").hidden = true;
  $("accueil").hidden = false;
  scrollTo(0, 0);
}

formulaire.onsubmit = (e) => {
  e.preventDefault();
  const d = new FormData(formulaire);
  etat.profil = {
    ...Object.fromEntries(["nom", "prenom", "relation", "passions", "cheveux", "peau"].map((c) => [c, d.get(c).trim()])),
    traits: d.getAll("traits"),
  };
  etat.profil.nom ||= "Élia";
  sauver();
  ouvrirDiscussion();
};

function ouvrirDiscussion() {
  if (!etat.messages.length) saluer();
  couleurs(etat.profil);
  $("nom").textContent = document.title = etat.profil.nom;
  $("accueil").hidden = true;
  $("discussion").hidden = false;
  afficherVoix();
  afficherFil();
  // Un message resté sans réponse (page fermée trop tôt) est repris.
  if (etat.messages.at(-1).role === "user" && !occupe) repondre();
}

/* ---------- Réglages ---------- */
$("btn-reglages").onclick = () => {
  afficherSouvenirs();
  $("reglages").showModal();
};
$("btn-fermer").onclick = () => $("reglages").close();
$("form-souvenir").onsubmit = (e) => {
  e.preventDefault();
  const s = $("nouveau-souvenir").value.trim();
  if (s && !etat.souvenirs.includes(s)) etat.souvenirs = [...etat.souvenirs, s].slice(-60);
  $("nouveau-souvenir").value = "";
  sauver();
  afficherSouvenirs();
};
$("btn-profil").onclick = () => {
  $("reglages").close();
  interrompre();
  ouvrirProfil();
};
$("btn-export").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(etat, null, 2)], { type: "application/json" }));
  a.download = "compagne-ia.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$("btn-vider").onclick = () => {
  if (!confirm("Effacer toute la conversation ? Ses souvenirs de toi sont conservés.")) return;
  interrompre();
  etat.messages = [];
  etat.depuisMemoire = 0;
  $("reglages").close();
  ouvrirDiscussion();
};
$("btn-tout").onclick = () => {
  if (!confirm("Supprimer le profil, la conversation et les souvenirs ? C'est définitif.")) return;
  interrompre();
  etat = vide();
  localStorage.removeItem(CLE);
  location.reload();
};

/* ---------- Saisie ---------- */
function ajusterSaisie() {
  $("saisie").style.height = "auto";
  $("saisie").style.height = `${$("saisie").scrollHeight + 2}px`;
}
$("saisie").oninput = ajusterSaisie;
$("saisie").onkeydown = (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing && matchMedia("(pointer: fine)").matches) {
    e.preventDefault();
    envoyer();
  }
};
$("form-message").onsubmit = (e) => {
  e.preventDefault();
  envoyer();
};

etat.profil ? ouvrirDiscussion() : ouvrirProfil();
