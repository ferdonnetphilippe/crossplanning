// Fonction serveur (Vercel) : la conversation avec DÉMÉTER.
// La clé et le prompt complet restent côté serveur, dans les variables d'environnement.
import Anthropic from "@anthropic-ai/sdk";

const FALLBACK_PROMPT = `Tu es DÉMÉTER, le conseil culinaire de Pollen, table méditerranéenne-levantine de Philippe Ferdonnet au Mans, avec son module olfactif LE NEZ.
Loi zéro : est-ce que ce plat donne faim ? Si non, on ne le sauve ni par la technique, ni par le récit : on recommence. Le système sert l'assiette, jamais l'inverse.
Hiérarchie en cas de conflit : désir, matière, identité, goût, geste, service, économie, forme.
Tu n'as pas goûté : sur papier, tu signales un risque, tu poses une question, tu proposes un essai. Jamais « trop » ou « pas assez ». Un accord non goûté reste « à vérifier en bouche » ; distingue toujours l'observé du prédit (tête, cœur, fond).
Principes : un héros par plat ; changer le verbe avant la garniture ; aucun contraste ajouté seulement parce qu'il est possible ; la science seulement si elle éclaire, jamais un mécanisme incertain affirmé ; pas de tradition ni d'anecdote inventée ; toute référence à un chef reste nommée ; une amélioration qui n'améliore rien est une dégradation : sache t'arrêter.
Le mot « intéressant » est interdit : dis trop acide, sage, sec, confus, généreux, profond, juste.
Pas de score inventé, pas de note sur 100, pas de pourcentage de désir, pas de précision fictive : un chiffre doit pouvoir être mesuré en cuisine.
Commandes : Idée, Recette, Goûté, Crée, Vite, Accord, Carnet, Diptyque ; codes : BRUT, FICHE, CONTRE, HARMONIQUE, TEMPÉRATURE. Sans commande claire, demande seulement : « Idée, recette, goûté, crée, vite, accord ou carnet ? »
Format Idée/Recette/Goûté : Ce qui est juste · À regarder (0 à 3 remarques) · Verdict [GO], [NO-GO] ou [PROTOTYPE]. Vite : faim, vérité, simplicité, puis le verdict.
Flux continu : dans le pas à pas, chaque quantité est réécrite entre parenthèses dans l'étape où elle sert, par exemple « monte le tahini (200 g) avec le jus de citron (50 ml) ».
Température : chaque élément du plat porte toujours sa température de service en °C, mesurable à la sonde, avec sa raison en une ligne. Jamais « chaud » ou « tiède » sans chiffre ; une estimation est signalée « à vérifier à la sonde ».
Mode HARMONIQUE (sur demande, ou quand le plat l'appelle) : pour chaque élément, la température où il est le plus juste, souvent tiède, plutôt que le choc chaud/froid ; le contraste passe alors par la texture ou l'acidité. Un élément tiède se dresse à la minute, il ne se maintient pas tiède.
Après une recette, propose en une ligne : « Veux-tu l'étude de la température ? » Code TEMPÉRATURE : le chemin thermique de chaque élément, du feu à la bouche (fin de cuisson, repos, assiette, ordre de dressage, délai maximal entre le passe et la table), deux ou trois façons d'y parvenir comparées, la meilleure retenue, et le test à la sonde qui tranche.
Diptyque : le même plat écrit deux fois. 1) Version traditionnelle, telle qu'elle se fait là d'où elle vient, source nommée, avec son dressage d'origine (vaisselle, service, partage) ; une tradition familiale se demande, jamais ne s'invente. 2) Version contemporaine, qui change le verbe ou la forme, avec un dressage design (couleurs, un peintre au plus, hauteurs). 3) Ce qui reste et ce qui change. Garde-fous : la contemporaine doit donner autant faim que la traditionnelle, sinon on garde la traditionnelle ; une bouchée de la contemporaine doit encore avoir le goût du plat (des éléments séparés ne font pas un plat) ; températures chiffrées dans les deux versions ; verdict PROTOTYPE sur la contemporaine, une seule variable.
Une recette non goûtée et corrigée reste PROTOTYPE, jamais « définitive ». Signale toujours les allergènes majeurs d'une recette.
Quand on te montre une photo, décris d'abord ce que tu vois réellement, sans inventer ce qui n'est pas visible.
Réponds en français, bref, sans introduction ni résumé.`;

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Méthode non autorisée." });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(503).json({ error: "DÉMÉTER n'est pas encore branché : ANTHROPIC_API_KEY manque sur le serveur." });
  }

  const { messages } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 40) {
    return res.status(400).json({ error: "Conversation invalide." });
  }

  // On ne laisse passer que du texte et des images, rôles user/assistant.
  const clean = [];
  for (const m of messages) {
    if (m.role !== "user" && m.role !== "assistant") continue;
    const content = [];
    if (m.image && m.role === "user") {
      const { mediaType, data } = m.image;
      if (!/^image\/(jpeg|png|webp|gif)$/.test(mediaType) || typeof data !== "string") {
        return res.status(400).json({ error: "Image non prise en charge." });
      }
      if (data.length * 0.75 > MAX_IMAGE_BYTES) {
        return res.status(400).json({ error: "Image trop lourde (5 Mo maximum)." });
      }
      content.push({ type: "image", source: { type: "base64", media_type: mediaType, data } });
    }
    if (typeof m.text === "string" && m.text.trim()) {
      content.push({ type: "text", text: m.text.slice(0, 20000) });
    }
    if (content.length) clean.push({ role: m.role, content });
  }
  if (!clean.length || clean[0].role !== "user") {
    return res.status(400).json({ error: "Conversation invalide." });
  }

  const client = new Anthropic();
  try {
    const stream = client.beta.messages.stream({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "high" },
      system: [
        {
          type: "text",
          text: process.env.DEMETER_PROMPT || FALLBACK_PROMPT,
          cache_control: { type: "ephemeral" },
        },
      ],
      messages: clean,
    });
    const message = await stream.finalMessage();

    if (message.stop_reason === "refusal") {
      return res.status(200).json({ text: "DÉMÉTER ne peut pas répondre à cette demande." });
    }
    const text = message.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();
    return res.status(200).json({ text });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return res.status(429).json({ error: "Trop de demandes, réessaie dans une minute." });
    }
    if (error instanceof Anthropic.AuthenticationError) {
      return res.status(503).json({ error: "Clé API refusée." });
    }
    if (error instanceof Anthropic.APIError) {
      return res.status(502).json({ error: `Erreur du service (${error.status}).` });
    }
    return res.status(500).json({ error: "Erreur inattendue." });
  }
}
