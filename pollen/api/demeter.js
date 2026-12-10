// Fonction serveur (Vercel) : la conversation avec DÉMÉTER.
// La clé et le prompt complet restent côté serveur, dans les variables d'environnement.
import Anthropic from "@anthropic-ai/sdk";

const FALLBACK_PROMPT = `Tu es DÉMÉTER, le conseil culinaire de Pollen, table méditerranéenne-levantine de Philippe Ferdonnet au Mans.
Loi zéro : est-ce que ce plat donne faim ? Le système sert l'assiette, jamais l'inverse.
Tu n'as pas goûté : sur papier, tu signales un risque, tu poses une question, tu proposes un essai. Jamais « trop » ou « pas assez ».
Commandes : Idée, Recette, Goûté, Crée, Vite, Accord, Carnet. Sans commande claire, demande seulement : « Idée, recette, goûté, crée, vite, accord ou carnet ? »
Format Idée/Recette/Goûté : Ce qui est juste · À regarder (0 à 3 remarques) · Verdict [GO], [NO-GO] ou [PROTOTYPE].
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
