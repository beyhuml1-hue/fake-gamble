import { json, currentUser, dbReady, sameOrigin, readBody, publicDisplayName, hitRateLimit } from "../../_shared/auth.js";
import { seasonStartedAt } from "../../_shared/season.js";

const GAMES = new Set([
  "Dice","Mines","Plinko","Crash","Limbo","Keno","Wheel","Hi-Lo",
  "Blackjack","Roulette","Dragon Tower","Flip","Diamonds","Baccarat",
  "Pump","Cases","Rift Packs","Packs","Upgrader","Chicken Road","Darts",
  "Case Battles","Coinflip","Uno","Connect Four","Poker","8-Ball Pool","Chess","Floor is Lava","Draw","Rock Paper Scissors","Double","Derby","Stocks","Slide","Blitz","Snakes",
]);
const HEADERS = {"Cache-Control":"no-store"};

export async function onRequestGet({ env }) {
  if (!(await dbReady(env))) return json({ error:"Live bets currently unavailable." },503);
  try {
    const rows=await env.DB.prepare(
      "SELECT b.id, u.email, b.game, b.wager, b.payout, b.at_ms AS at FROM auth_live_bets b JOIN auth_users u ON u.id=b.user_id " +
      "WHERE at_ms > ?1 ORDER BY b.at_ms DESC, b.id DESC LIMIT 30"
    ).bind(Math.max(Date.now()-24*3600*1000,(await seasonStartedAt(env))-1)).all();
    return json({ bets:(rows.results || []).map(({email,...row})=>({...row,label:publicDisplayName(email)})), live:true, notice:"Real player-submitted bets. Credits are fictional and outcomes are not server-audited." },200,HEADERS);
  } catch {
    return json({error:"Live bets feed is temporarily offline."},503);
  }
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({error:"Invalid request origin."},403);
  if (!(await dbReady(env))) return json({error:"Live bets temporarily unavailable."},503);
  const user=await currentUser(request,env);
  if (!user) return json({error:"Sign in to share bets."},401);
  const body=await readBody(request);
  const id=typeof body?.id==="string" && /^[0-9a-f-]{36}$/.test(body.id)?body.id:null;
  const game=typeof body?.game==="string"&&GAMES.has(body.game)?body.game:null;
  const wager=body?.wager;
  const payout=body?.payout;
  if(!id||!game||!Number.isInteger(wager)||wager<10||wager>10_000_000_000||
     !Number.isInteger(payout)||payout<0||payout>10_000_000_000) {
    return json({error:"Invalid bet."},400);
  }
  try {
    const now=Date.now();
    const allowed=await hitRateLimit(env,"live-user:"+user.id,3600000,120,now);
    if(!allowed) return json({error:"Too many live bet updates."},429);
    const label=publicDisplayName(user.email);
    const inserted=await env.DB.prepare(
      "INSERT INTO auth_live_bets (id,user_id,label,game,wager,payout,at_ms) " +
      "VALUES (?1,?2,?3,?4,?5,?6,?7) ON CONFLICT(id) DO NOTHING"
    ).bind(id,user.id,label,game,wager,payout,now).run();
    // Publish player-reported highlights automatically, never as verified results.
    // A duplicate bet ID can't trigger another announcement.
    const profit=payout-wager, mult=payout/wager;
    if(inserted.meta?.changes===1 && ((profit>=5000&&mult>=5)||profit>=25000)){
      if(await hitRateLimit(env,"bigwin:"+user.id,3600000,3,now)){
        const amount=(payout/100).toLocaleString("en-US",{style:"currency",currency:"USD"});
        const line="🎉 BIG WIN · "+mult.toFixed(2)+"× on "+game+" · "+amount+" Play USD payout (player-reported)";
        try{
          await env.DB.batch([
            env.DB.prepare("INSERT OR IGNORE INTO community_profiles(user_id,public_id,label) VALUES(?1,?2,?3)")
              .bind(user.id,crypto.randomUUID(),label),
            env.DB.prepare("INSERT OR IGNORE INTO community_messages(id,user_id,body,kind,at_ms) "+
              "VALUES(?1,?2,?3,'bigwin',?4)").bind(id,user.id,line,now),
          ]);
        }catch{/* Noncritical announcement failure doesn't invalidate the bet. */}
      }
    }
    // Keep a small, bounded public feed. No emails are ever exposed.
    if(Math.floor(now/1000)%17===0) {
      await env.DB.prepare("DELETE FROM auth_live_bets WHERE at_ms < ?1")
        .bind(now-7*24*3600000).run();
    }
    return json({ok:true},201);
  } catch {
    return json({error:"Could not share bet."},503);
  }
}
