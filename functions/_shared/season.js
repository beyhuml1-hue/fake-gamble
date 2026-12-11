export const START_CENTS = 10_000_000;
export const RAIN_ROUND_MS = 180_000;
export const RAIN_CENTS = 10_000_000;
const SEASON_ID = "2026-12-play-usd-100k";

export async function seasonStartedAt(env) {
  try {
    const row = await env.DB.prepare("SELECT at_ms FROM economy_changes WHERE id=?1")
      .bind(SEASON_ID).first();
    return row?.at_ms ?? 0;
  } catch {
    return 0;
  }
}

// D1 batches run as a transaction. Every change is guarded by the same marker,
// which is written last so concurrent requests cannot reset the economy twice.
export async function startSeason(env, now = Date.now()) {
  const pending = "NOT EXISTS (SELECT 1 FROM economy_changes WHERE id=?1)";
  await env.DB.batch([
    env.DB.prepare("INSERT OR IGNORE INTO economy_reset_balances "+
      "SELECT ?1,user_id,cents,initialized FROM playusd_wallets WHERE "+pending).bind(SEASON_ID),
    env.DB.prepare("UPDATE pvp_rooms SET status='expired',winner_id=NULL,result_text='Economy reset',"+
      "updated_ms=?2,finished_ms=?2 WHERE status IN ('waiting','active') AND "+pending).bind(SEASON_ID,now),
    env.DB.prepare("UPDATE community_rain SET paid=1 WHERE paid=0 AND "+pending).bind(SEASON_ID),
    env.DB.prepare("UPDATE rain_pots SET cents=?3 WHERE round=?2 AND "+pending)
      .bind(SEASON_ID,Math.floor(now/RAIN_ROUND_MS),RAIN_CENTS),
    env.DB.prepare("INSERT OR IGNORE INTO playusd_wallets(user_id,cents,initialized,updated_ms) "+
      "SELECT id,?2,1,?3 FROM auth_users WHERE "+pending).bind(SEASON_ID,START_CENTS,now),
    env.DB.prepare("UPDATE playusd_wallets SET cents=?2,initialized=1,generation=generation+1,updated_ms=?3 WHERE "+pending)
      .bind(SEASON_ID,START_CENTS,now),
    env.DB.prepare("UPDATE auth_account_controls SET balance_cents=?2,balance_revision=?1,balance_mode='set' WHERE "+pending)
      .bind(SEASON_ID,START_CENTS),
    env.DB.prepare("INSERT OR IGNORE INTO economy_changes(id,at_ms) VALUES(?1,?2)").bind(SEASON_ID,now),
  ]);
}
