import { configured, currentUser, json } from "../../_shared/auth.js";
import { seasonStartedAt } from "../../_shared/season.js";

export async function onRequestGet({ request, env }) {
  if (!configured(env)) return json({ error: "Ranks are unavailable." }, 503);
  const user = await currentUser(request, env);
  if (!user) return json({ error: "Sign in to view your rank." }, 401);
  const since = await seasonStartedAt(env);
  const row = await env.DB.prepare(
    "SELECT TOTAL(stake) AS wagered FROM economy_wagers WHERE user_id=?1 AND at_ms>=?2"
  ).bind(user.id, since).first();
  return json({ xp: Math.floor(row.wagered / 100) }, 200, { "Cache-Control": "no-store" });
}
