import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const countries = new Map([
  ["CM", "XAF"], ["BJ", "XOF"], ["BF", "XOF"], ["CI", "XOF"],
  ["ML", "XOF"], ["NE", "XOF"], ["SN", "XOF"], ["TG", "XOF"],
]);
const uuid = (value: unknown): value is string =>
  typeof value === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);

  const key = Deno.env.get("SASPAY_SECRET_KEY") ?? "";
  const site = Deno.env.get("SITE_URL")?.replace(/\/+$/, "");
  const live = key.startsWith("sk_live_");
  const sandbox = key.startsWith("sk_test_") && Deno.env.get("SASPAY_ALLOW_SANDBOX") === "true";
  if (!site || (!live && !sandbox)) return json({ error: "SasPay est indisponible." }, 503);
  const base = live ? "https://api.saspay.me" : "https://sandbox-api.saspay.me";
  const sessions = base + "/api/v1/checkout-sessions/";
  const headers = { Authorization: "Bearer " + key, "Content-Type": "application/json" };
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  try {
    const token = (req.headers.get("Authorization") ?? "").match(/^Bearer (\S+)$/i)?.[1];
    if (!token) return json({ error: "Connexion requise." }, 401);
    const { data: { user } } = await admin.auth.getUser(token);
    if (!user) return json({ error: "Connexion requise." }, 401);
    const body = await req.json().catch(() => null);
    if (!body) return json({ error: "Requête invalide." }, 400);

    if (body.action === "verify") {
      if (!uuid(body.purchase_id)) return json({ error: "Référence invalide." }, 400);
      const { data: purchase, error } = await admin.from("purchases")
        .select("id, provider_tx, amount_cents, currency, status, saspay_sandbox")
        .eq("id", body.purchase_id).eq("user_id", user.id).eq("provider", "saspay").maybeSingle();
      if (error) throw error;
      if (!purchase) return json({ error: "Achat introuvable." }, 404);
      if (purchase.status !== "pending") return json({ status: purchase.status });
      if (purchase.saspay_sandbox !== sandbox || !uuid(purchase.provider_tx)) {
        return json({ error: "Vérification indisponible." }, 503);
      }

      const result = await fetch(sessions + purchase.provider_tx + "/", {
        headers, redirect: "error", signal: AbortSignal.timeout(20000),
      });
      if (!result.ok) return json({ error: "Vérification indisponible." }, 502);
      const response = await result.json();
      const session = response.data ?? response;
      if (session.id !== purchase.provider_tx || session.metadata?.moulo_purchase_id !== purchase.id ||
          Number(session.amount) !== purchase.amount_cents || session.currency !== purchase.currency.toUpperCase()) {
        return json({ error: "Les références de paiement ne correspondent pas." }, 502);
      }
      if (session.status === "PAID") {
        const { data, error: completeError } = await admin.rpc("complete_saspay_purchase", {
          purchase_id: purchase.id, session_id: purchase.provider_tx,
        });
        if (completeError) throw completeError;
        return json({ status: data });
      }
      if (session.status === "EXPIRED" || session.status === "CANCELLED") {
        const { error: updateError } = await admin.from("purchases").update({ status: "failed" })
          .eq("id", purchase.id).eq("status", "pending");
        if (updateError) throw updateError;
        return json({ status: "failed" });
      }
      return json({ status: "pending" });
    }

    const currency = countries.get(body.country);
    if (!uuid(body.course_id) || !currency || !user.email) return json({ error: "Cours ou pays invalide." }, 400);
    const { data: course, error: courseError } = await admin.from("courses")
      .select("id, slug, title, price_cents, price_fcfa, currency, teacher_id, is_published")
      .eq("id", body.course_id).maybeSingle();
    if (courseError) throw courseError;
    if (!course?.is_published) return json({ error: "Cours introuvable." }, 404);
    if (course.price_cents <= 0) return json({ error: "Ce cours est gratuit." }, 400);
    const amount = course.price_fcfa ?? (course.currency.toLowerCase() === "eur"
      ? Math.ceil(course.price_cents * 655.957 / 500) * 5 : 0);
    if (amount < 100) return json({ error: "Montant trop faible pour le Mobile Money." }, 400);

    const { data: enrollment, error: enrollmentError } = await admin.from("enrollments").select("id")
      .eq("user_id", user.id).eq("course_id", course.id).maybeSingle();
    if (enrollmentError) throw enrollmentError;
    if (enrollment) return json({ url: site + "/cours.html?c=" + encodeURIComponent(course.slug) });

    const id = crypto.randomUUID();
    const returnUrl = new URL(site + "/merci.html");
    returnUrl.search = new URLSearchParams({ c: course.slug, saspay: id }).toString();
    const result = await fetch(sessions, {
      method: "POST", headers, redirect: "error", signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        amount: amount.toFixed(2), currency, country: body.country,
        description: ("Cours " + course.title).slice(0, 120),
        customer_email: user.email,
        customer_name: String(user.user_metadata?.full_name || "Client MouloAcademy").slice(0, 100),
        return_url: returnUrl.href,
        expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        metadata: { moulo_purchase_id: id },
      }),
    });
    if (!result.ok) return json({ error: "SasPay n'a pas pu ouvrir le paiement." }, 502);
    const response = await result.json();
    const session = response.data ?? response;
    const checkout = typeof session.checkout_url === "string" ? URL.parse(session.checkout_url) : null;
    const origin = sandbox ? "https://sandbox-checkout.saspay.me" : "https://pay.saspay.me";
    const validPath = sandbox ? /^\/[A-Za-z0-9_=-]+\/?$/ : /^\/checkout\/[A-Za-z0-9_=-]+\/?$/;
    if (!uuid(session.id) || !checkout || checkout.origin !== origin ||
        checkout.username || checkout.password || !validPath.test(checkout.pathname)) {
      return json({ error: "Lien de paiement SasPay invalide." }, 502);
    }
    const { error: insertError } = await admin.from("purchases").insert({
      id, user_id: user.id, course_id: course.id, teacher_id: course.teacher_id,
      amount_cents: amount, currency: currency.toLowerCase(), teacher_amount_cents: amount,
      provider: "saspay", provider_tx: session.id, status: "pending", saspay_sandbox: sandbox,
    });
    if (insertError) throw insertError;
    return json({ url: checkout.href });
  } catch {
    console.error("Échec du traitement du paiement SasPay");
    return json({ error: "Le paiement SasPay ne peut pas être traité pour le moment." }, 500);
  }
});
