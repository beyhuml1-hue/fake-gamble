import { json } from "../../_shared/auth.js";
import { seasonStartedAt, startSeason } from "../../_shared/season.js";

let seasonReady = false;

export async function onRequest(context) {
  const { request, env, next } = context;
  const { hostname } = new URL(request.url);
  if (!seasonReady && (hostname === "playblockbet.com" || hostname === "www.playblockbet.com")) {
    try {
      if (!await seasonStartedAt(env)) await startSeason(env);
      seasonReady = true;
    } catch {
      return json({ error: "Play USD season setup is temporarily unavailable." }, 503);
    }
  }
  return next();
}
