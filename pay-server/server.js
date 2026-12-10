// Serveur de paiement Lyftu (Stripe Checkout, MODE TEST UNIQUEMENT).
// Aucune dépendance : Node 18+ (fetch natif). Les coordonnées bancaires sont saisies chez Stripe, jamais ici.
// Config dans pay-server/.env (non versionné) :
//   STRIPE_SECRET_KEY=sk_test_...          clé secrète de test (obligatoire, refuse toute clé live)
//   BASE_URL=https://lyftu.edouardmouret.fr/mvp/
//   STRIPE_CONNECT_ACCOUNT=acct_...        optionnel : compte connecté du pro (Stripe Connect)
//   PORT=4243
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const env = {};
try {
  for (const line of fs.readFileSync(path.join(__dirname, ".env"), "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/); if (m) env[m[1]] = m[2];
  }
} catch { /* pas de .env : le serveur répond "non configuré" */ }
const KEY = env.STRIPE_SECRET_KEY || "";
const BASE = env.BASE_URL || "https://lyftu.edouardmouret.fr/mvp/";
const CONNECT = /^acct_\w+$/.test(env.STRIPE_CONNECT_ACCOUNT || "") ? env.STRIPE_CONNECT_ACCOUNT : "";
const PORT = +env.PORT || 4243;
const configured = KEY.startsWith("sk_test_");
if (KEY && !configured) console.error("Clé refusée : seules les clés de test (sk_test_) sont acceptées.");

async function stripe(method, route, params) {
  const body = params ? new URLSearchParams(params).toString() : undefined;
  const r = await fetch("https://api.stripe.com/v1/" + route + (method === "GET" && params ? "?" + body : ""), {
    method, headers: { Authorization: "Bearer " + KEY, "Content-Type": "application/x-www-form-urlencoded" },
    body: method === "GET" ? undefined : body,
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error?.message || "Erreur Stripe");
  return j;
}
const send = (res, code, obj) => { res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }); res.end(JSON.stringify(obj)) };
const readJson = req => new Promise((ok, ko) => {
  let d = ""; req.on("data", c => { d += c; if (d.length > 4000) { ko(new Error("trop gros")); req.destroy() } });
  req.on("end", () => { try { ok(JSON.parse(d || "{}")) } catch { ko(new Error("JSON invalide")) } });
});
const clean = (s, n) => String(s || "").replace(/[^\p{L}\p{N} .,'’()-]/gu, "").slice(0, n).trim();

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  try {
    if (req.method === "GET" && url.pathname === "/health") return send(res, 200, { ok: true, configured, mode: "test", connect: !!CONNECT });
    if (!configured) return send(res, 503, { error: "Paiement non configuré" });

    if (req.method === "POST" && url.pathname === "/checkout") {
      const b = await readJson(req);
      const pro = clean(b.pro, 20).toLowerCase(), proName = clean(b.proName, 60), n = Math.round(+b.sessions), price = Math.round(+b.price), fee = Math.min(30, Math.max(0, Math.round(+b.fee || 0)));
      if (!pro || !proName || !(n >= 1 && n <= 40) || !(price >= 1 && price <= 500)) return send(res, 400, { error: "Offre invalide" });
      const p = {
        mode: "payment", locale: "fr",
        "line_items[0][quantity]": n,
        "line_items[0][price_data][currency]": "eur",
        "line_items[0][price_data][unit_amount]": price * 100,
        "line_items[0][price_data][product_data][name]": `Programme avec ${proName}`,
        "line_items[0][price_data][product_data][description]": `${n} séance${n > 1 ? "s" : ""} suivie${n > 1 ? "s" : ""} à ${price} €`,
        "metadata[pro]": pro, "metadata[sessions]": n, "metadata[price]": price, "metadata[fee]": fee,
        success_url: `${BASE}?pay=ok&pro=${encodeURIComponent(pro)}&sid={CHECKOUT_SESSION_ID}`,
        cancel_url: `${BASE}?pay=cancel&pro=${encodeURIComponent(pro)}`,
      };
      if (CONNECT) { // commission Lyftu prélevée directement, le reste part sur le compte du pro
        p["payment_intent_data[application_fee_amount]"] = Math.round(n * price * fee); // centimes : n*price*100*fee/100
        p["payment_intent_data[transfer_data][destination]"] = CONNECT;
      }
      const s = await stripe("POST", "checkout/sessions", p);
      return send(res, 200, { url: s.url });
    }

    if (req.method === "GET" && url.pathname === "/session") {
      const id = url.searchParams.get("id") || "";
      if (!/^cs_test_\w+$/.test(id)) return send(res, 400, { error: "Session invalide" });
      const s = await stripe("GET", "checkout/sessions/" + id);
      return send(res, 200, { paid: s.payment_status === "paid", amount: s.amount_total / 100, pro: s.metadata?.pro, sessions: +s.metadata?.sessions, fee: +s.metadata?.fee });
    }
    send(res, 404, { error: "Introuvable" });
  } catch (e) { send(res, 502, { error: e.message }) }
}).listen(PORT, "127.0.0.1", () => console.log(`Lyftu pay-server sur 127.0.0.1:${PORT} · ${configured ? "Stripe test prêt" : "non configuré"}${CONNECT ? " · Connect" : ""}`));
