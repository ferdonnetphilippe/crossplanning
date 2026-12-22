import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import Anthropic from "@anthropic-ai/sdk";
import { creerServeur, preparerMessages } from "./server.js";
import { construireSysteme } from "./persona.js";

// Fausse API : même protocole, aucune dépense.
let recu, scenario = "ok", api, appli, base;
const ecouter = (s) => new Promise((r) => s.listen(0, "127.0.0.1", () => r(`http://127.0.0.1:${s.address().port}`)));

before(async () => {
  api = http.createServer(async (req, res) => {
    let corps = "";
    for await (const m of req) corps += m;
    recu = { corps: JSON.parse(corps), beta: req.headers["anthropic-beta"] };
    if (scenario === "401") {
      res.writeHead(401, { "content-type": "application/json" });
      return res.end('{"type":"error","error":{"type":"authentication_error","message":"x"}}');
    }
    const message = { id: "m", type: "message", role: "assistant", model: "x", content: [], stop_reason: null, usage: { input_tokens: 1, output_tokens: 1 } };
    if (!recu.corps.stream) {
      res.writeHead(200, { "content-type": "application/json" });
      return res.end(JSON.stringify({ ...message, stop_reason: "end_turn", content: [{ type: "text", text: '{"nouveaux":["Aime la mer."]}' }] }));
    }
    res.writeHead(200, { "content-type": "text/event-stream" });
    const ev = (o) => res.write(`event: ${o.type}\ndata: ${JSON.stringify(o)}\n\n`);
    ev({ type: "message_start", message });
    if (scenario === "ok") {
      ev({ type: "content_block_start", index: 0, content_block: { type: "text", text: "" } });
      for (const text of ["Coucou ", "toi é"]) ev({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text } });
      ev({ type: "content_block_stop", index: 0 });
    }
    ev({ type: "message_delta", delta: { stop_reason: scenario === "refus" ? "refusal" : "end_turn" }, usage: { output_tokens: 2 } });
    ev({ type: "message_stop" });
    res.end();
  });
  const client = new Anthropic({ apiKey: "test", baseURL: await ecouter(api), maxRetries: 0 });
  appli = creerServeur({ client, codeAcces: "éclair" });
  base = await ecouter(appli);
});
after(() => { for (const s of [api, appli]) { s.closeAllConnections(); s.close(); } });

const poster = (chemin, corps, entetes = {}) =>
  fetch(base + chemin, { method: "POST", headers: { "content-type": "application/json", "x-code-acces": encodeURIComponent("éclair"), ...entetes }, body: JSON.stringify(corps) });
const lignes = async (r) => (await r.text()).trim().split("\n").map((l) => JSON.parse(l));
const salut = { messages: [{ role: "user", content: "Salut" }] };

test("diffuse la réponse", async () => {
  scenario = "ok";
  const r = await lignes(await poster("/api/discussion", { ...salut, profil: { nom: "Mina", relation: "amoureuse" }, souvenirs: ["Aime le thé."] }));
  assert.deepEqual(r, [{ texte: "Coucou " }, { texte: "toi é" }, { fin: true }]);
  assert.match(recu.corps.system, /Mina[\s\S]*amoureuse[\s\S]*Aime le thé/);
  assert.equal(recu.corps.fallbacks, "default");
  assert.match(recu.beta, /server-side-fallback/);
});

test("signale un refus et une clé invalide", async () => {
  scenario = "refus";
  assert.match((await lignes(await poster("/api/discussion", salut))).at(-1).erreur, /autre chose/);
  scenario = "401";
  assert.match((await lignes(await poster("/api/discussion", salut))).at(-1).erreur, /clé API/);
  scenario = "ok";
});

test("relève les souvenirs", async () => {
  assert.deepEqual(await (await poster("/api/souvenirs", salut)).json(), { nouveaux: ["Aime la mer."] });
  assert.equal(recu.corps.output_config.format.type, "json_schema");
});

test("protège l'accès", async () => {
  assert.equal((await poster("/api/discussion", salut, { "x-code-acces": "faux" })).status, 401);
  assert.equal((await poster("/api/discussion", salut, { "content-type": "text/plain" })).status, 415);
  assert.equal((await poster("/api/discussion", { messages: [] })).status, 400);
  assert.equal((await fetch(base + "/..%2fserver.js")).status, 404);
  assert.equal((await fetch(base + "/")).status, 200);
});

test("prépare l'historique et borne le profil", () => {
  const m = preparerMessages([{ role: "assistant", content: "Bonjour" }, { role: "system", content: "x" }, { role: "user", content: "Oui" }]);
  assert.deepEqual(m.map((x) => x.role), ["user", "assistant", "user"]);
  assert.match(construireSysteme({ relation: "constructor", traits: ["pirate"] }, null), /meilleure amie[\s\S]*douce, curieuse/);
});
