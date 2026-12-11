import {apiJSON,errorMessage} from "../lib/api";
import {createPortal} from "react-dom";
import "../games/uno-matches.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../components/AuthProvider";
import { formatUSD } from "../lib/money";
import { useWallet } from "../state/wallet";
import { currentTier, tiers } from "../seat-arcade/tiers";
import { mountRankModel, stopRankModel } from "../seat-arcade/rank-models";

type Player = { id: string; label: string };
type Message = { id: string; playerId: string; label: string; body: string; kind?: "chat" | "bigwin"; at: number };
type Board = {
  profile: Player;
  rain: { cents:number; round: number; count: number; joined: 0 | 1; now: number; intervalMs?: number; endsAt: number };
  messages: Message[];
  players: Player[];
};
type PublicStats={
 bets:number;wins:number;losses:number;wageredCents:number;wonCents:number;lostCents:number;netCents:number;
};

const URL = "/api/auth/community";

const messageTime = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" });

function Rain({ rain, disabled, join }: { rain: Board["rain"]; disabled: boolean; join: () => void }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const end = Date.now() + rain.endsAt - rain.now;
    const tick = () => setSeconds(Math.max(0, Math.ceil((end - Date.now()) / 1000)));
    tick();
    const timer = window.setInterval(tick, 500);
    return () => window.clearInterval(timer);
  }, [rain.endsAt, rain.now]);

  const countdown = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  return <section className="community-rain" aria-labelledby="rain-title">
    <div>
      <h2 id="rain-title">{formatUSD(rain.cents)} Rain</h2>
      <p>{countdown} left · {rain.count} joined</p>
    </div>
    <button className="bet-btn" type="button" disabled={disabled || !!rain.joined || !seconds} onClick={join}>
      {rain.joined ? "Joined" : seconds ? "Join Rain" : "Round closed"}
    </button>
    <p className="rain-details">Join to split the USD pot every {(rain.intervalMs ?? 420_000) / 60_000} minutes.</p>
  </section>;
}

export function Community({ compact = false }: { compact?: boolean } = {}) {
  const { isGuest, canSignIn, showSignIn } = useAuth();
  const {walletReady,prepareTransfer,syncSocialWallet}=useWallet();
  const [board, setBoard] = useState<Board | null>(null);
  const [message, setMessage] = useState("");
  const [aiMessages, setAiMessages] = useState<{role:string;body:string;at:number}[]>([]);
  const [aiBusy, setAiBusy] = useState(false);
  const [mentionOpen, setMentionOpen] = useState(false);
  const [selected, setSelected] = useState<Player | null>(null);
  const [playerStats,setPlayerStats]=useState<PublicStats|null>(null);
  const [statsLoading,setStatsLoading]=useState(false);
  const [amount, setAmount] = useState("");
  const [profileXP, setProfileXP] = useState<number | null>(null);
  const rankHost = useRef<HTMLDivElement>(null);
  const rank = profileXP === null ? null : tiers[currentTier(profileXP)]!;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [offline, setOffline] = useState(false);
  const request = useRef<AbortController | null>(null);
  const lastTransfer = useRef<{ id: string; recipient: string; cents: number } | null>(null);
  const thread = useRef<HTMLDivElement>(null);
  const follow = useRef(true);

  const refresh = useCallback(async (immediate = false) => {
    if (request.current && !immediate) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 12_000);
    try {
      const response = await fetch(URL, { cache: "no-store", signal: controller.signal });
      if (!response.ok) throw new Error();
      const data: Board = await response.json();
      if (request.current !== controller) return;
      setBoard(previous => {
        if (!previous) return data;
        const messages = previous.messages.length === data.messages.length &&
          previous.messages.every((item, index) => item.id === data.messages[index]?.id)
          ? previous.messages : data.messages;
        const players = previous.players.length === data.players.length &&
          previous.players.every((item, index) => item.id === data.players[index]?.id && item.label === data.players[index]?.label)
          ? previous.players : data.players;
        return { ...data, messages, players };
      });
      setOffline(false);
    } catch {
      if (request.current === controller) setOffline(true);
    } finally {
      window.clearTimeout(timeout);
      if (request.current === controller) request.current = null;
    }
  }, []);

  useEffect(() => {
    if (isGuest) return;
    let active = true;
    fetch("/api/auth/ai-owner",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(data=>{
      if(active && data?.messages)setAiMessages(data.messages);
    }).catch(()=>{});
    return ()=>{active=false;};
  },[isGuest]);

  async function askAi(body:string) {
    if(aiBusy)return;
    setAiBusy(true);setError("");setNotice("");
    try{
      const response=await fetch("/api/auth/ai-owner",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({message:body.replace(/^@ai\b\s*/i,"").trim()||body}),
      });
      const result=await response.json();
      if(!response.ok)throw new Error(result.error||"AI couldn't respond.");
      const now=Date.now();
      setAiMessages(prev=>[...prev.slice(-28),{role:"user",body,at:now},{role:"assistant",body:result.reply,at:now+1}]);
      setMessage("");follow.current=true;
    }catch(err){setError(err instanceof Error?err.message:"AI is unavailable.");}
    finally{setAiBusy(false);}
  }

  useEffect(() => {
    if (isGuest) return;
    const poll = () => { if (!document.hidden) void refresh(); };
    poll();
    const timer = window.setInterval(poll, 5000);
    window.addEventListener("focus", poll);
    document.addEventListener("visibilitychange", poll);
    return () => {
      const pending = request.current;
      request.current = null;
      pending?.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", poll);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [isGuest, refresh]);

  useEffect(() => {
    if (!follow.current || !thread.current) return;
    const frame = window.requestAnimationFrame(() => {
      if (follow.current && thread.current) thread.current.scrollTop = thread.current.scrollHeight;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [board?.messages, aiMessages]);

  useEffect(()=>{
    if(!selected){setPlayerStats(null);setStatsLoading(false);return;}
    const controller = new AbortController();
    setPlayerStats(null);setProfileXP(null);setStatsLoading(true);
    void fetch(URL+"?player="+encodeURIComponent(selected.id),{cache:"no-store",signal:controller.signal})
      .then(async response=>response.ok?response.json():null)
      .then(data=>{if(!controller.signal.aborted){setPlayerStats(data?.stats||null);setProfileXP(typeof data?.xp === "number" && Number.isFinite(data.xp) ? Math.max(0, data.xp) : null);}})
      .catch(()=>{})
      .finally(()=>{if(!controller.signal.aborted)setStatsLoading(false);});
    return () => controller.abort();
  },[selected?.id]);

  useEffect(()=>{
    if(!selected)return;
    const prior=document.activeElement as HTMLElement|null;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopImmediatePropagation();
        setSelected(null);
      }
      if (event.key !== "Tab") return;
      const controls = Array.from(document.querySelectorAll<HTMLElement>(
        ".chat-profile-overlay button:not(:disabled), .chat-profile-overlay input:not(:disabled)",
      ));
      const first = controls[0], last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown",close,true);
    const timer=window.setTimeout(()=>document.querySelector<HTMLButtonElement>(".chat-profile-overlay button")?.focus(),0);
    return()=>{window.clearTimeout(timer);document.removeEventListener("keydown",close,true);prior?.focus();};
  },[selected?.id]);
  useEffect(() => {
    if (!selected || statsLoading || !rank || !rankHost.current) return;
    const host = rankHost.current;
    let mounted = false;
    const timer = window.setTimeout(() => {
      mounted = true;
      mountRankModel(host, rank.kind === "platinum", rank.kind, true);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      if (mounted) stopRankModel();
    };
  }, [selected, statsLoading, rank]);

  const messageRows = useMemo(() => {
    const mentions = new Map<string, Player | null>();
    for (const player of board?.players ?? []) {
      const key = "@" + player.label.toLowerCase();
      mentions.set(key, mentions.has(key) ? null : player);
    }
    function openProfile(player: Player) {
      setSelected(player);
      setAmount("");
    }
    return board?.messages.map(row => (
      <article key={row.id} className={row.kind === "bigwin" ? "chat-message chat-bigwin" : "chat-message"}>
        <button type="button" className="chat-player" onClick={() => openProfile({ id: row.playerId, label: row.label })}>
          <span className="chat-avatar" aria-hidden="true">{row.label.split(" ").at(-1)?.slice(0,2)}</span>{row.label}
        </button>
        <time dateTime={new Date(row.at).toISOString()}>{messageTime.format(row.at)}</time>
        <p>{row.body.split(/(@Player [0-9A-F]{6}|@[a-z]+)/gi).map((fragment, index) => {
          const player = mentions.get(fragment.toLowerCase());
          return player ? <button key={index} type="button" className="chat-inline-mention"
            onClick={() => openProfile(player)}>{fragment}</button> : fragment;
        })}</p>
      </article>
    ));
  }, [board?.messages, board?.players]);

  async function action(payload: object, onSuccess?: () => void) {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await apiJSON(URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      onSuccess?.();
      void refresh(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function transfer() {
    if (!selected) return;
    const value = amount.trim();
    const cents = Math.round(Number(value) * 100);
    if (!/^\d+(\.\d{1,2})?$/.test(value) || !Number.isSafeInteger(cents) || cents < 1 || cents > 100_000_000) {
      setError("Enter an amount from $0.01 to $1,000,000.");
      return;
    }
    if(!walletReady){setError("Your main USD wallet is still syncing.");return;}
    setBusy(true);
    const available=await prepareTransfer();
    setBusy(false);
    if(available===null){setError("Couldn't verify your current USD balance. Try again.");return;}
    if(cents>available){setError("Your normal USD wallet doesn't have enough to send.");return;}
    const prior = lastTransfer.current;
    const id = prior?.recipient === selected.id && prior.cents === cents ? prior.id : crypto.randomUUID();
    lastTransfer.current = { id, recipient: selected.id, cents };
    void action({ action: "transfer", id, recipient: selected.id, cents }, () => {
      lastTransfer.current = null;
      syncSocialWallet();
      setNotice(`Sent ${formatUSD(cents)} to ${selected.label}. Their wallet will update and they'll receive a notification.`);
      setSelected(null);
      setAmount("");
    });
  }

  if (isGuest) return <section className={compact ? "community-page community-compact" : "community-page"}>
    {!compact && <h1>Live Chat</h1>}
    <p>Log in to chat, send USD, and join Rain.</p>
    {canSignIn && <button type="button" className="bet-btn" onClick={showSignIn}>Log in</button>}
  </section>;

  if (!board) return <section className={compact ? "community-page community-compact" : "community-page"}>
    {!compact && <h1>Live Chat</h1>}
    <p role="status">{offline ? "Chat is unavailable. Trying again…" : "Opening chat…"}</p>
  </section>;

  return (
    <section className={compact ? "community-page community-compact" : "community-page"}>
      {!compact && <header className="community-heading"><h1>Live Chat</h1></header>}
      <Rain rain={board.rain} disabled={busy || offline}
        join={() => void action({ action: "join", round: board.rain.round })} />

      {offline && <p role="status">Chat disconnected. Trying again…</p>}
      {error && <p className="neg" role="alert">{error}</p>}
      {notice && <p className="pos" role="status">{notice}</p>}

      {selected && createPortal(
        <div className="chat-profile-overlay" onClick={()=>setSelected(null)}><section className="chat-profile seat-player-profile" role="dialog" aria-modal="true" aria-label={selected.label} onClick={e=>e.stopPropagation()}>
          <header>
            <h2>{selected.label}</h2>
            <button type="button" className="ghost-btn" disabled={busy} onClick={() => setSelected(null)}>Close profile</button>
          </header>
          {!statsLoading && rank && profileXP !== null && <div className="profile-rank">
            <div className="rank-model" ref={rankHost} role="img" aria-label={rank.title + " 3D rank"}>
              <canvas aria-hidden="true" />
            </div>
            <strong>{rank.title}</strong>
            <small>{profileXP.toLocaleString()} XP</small>
          </div>}
          <div className="chat-profile-stats">
            {statsLoading?<p>Loading player stats…</p>:playerStats?(
              <>
                <div><small>Total wagered</small><strong>{formatUSD(playerStats.wageredCents)}</strong></div>
                <div><small>Won (profit)</small><strong className="pos">{formatUSD(playerStats.wonCents)}</strong></div>
                <div><small>Lost</small><strong className="neg">{formatUSD(playerStats.lostCents)}</strong></div>
                <div><small>Wins / losses</small><strong>{playerStats.wins} / {playerStats.losses}</strong></div>
                <div><small>Net result</small><strong>{formatUSD(playerStats.netCents)}</strong></div>
                <div><small>Recorded bets</small><strong>{playerStats.bets}</strong></div>
              </>
            ):<p>No recorded stats available.</p>}
          </div>
          <p className="chat-stats-note">Based on reported community bets; records may be incomplete.</p>
          {selected.id === board.profile.id ? <p>This is your profile.</p> : (
            <form className="community-form" onSubmit={event => { event.preventDefault(); transfer(); }}>
              <label htmlFor="chat-transfer">Send money</label>
              <input id="chat-transfer" aria-label="Amount in USD" placeholder="Amount in USD" inputMode="decimal" value={amount} maxLength={18} required
                onChange={event => setAmount(event.target.value)} disabled={busy || offline} />
              <button className="bet-btn" type="submit" disabled={busy || offline || !walletReady}>Send</button>
            </form>
          )}
          {error&&<p role="alert" className="form-error">{error}</p>}
          {notice && <p role="status">{notice}</p>}
        </section></div>, document.body
      )}

      <div className="chat-thread" role="log" aria-label="Community messages" tabIndex={0} ref={thread}
        onScroll={event => {
          const box = event.currentTarget;
          follow.current = box.scrollHeight - box.scrollTop - box.clientHeight < 32;
        }}>
        {messageRows?.length ? messageRows : <p>No messages yet.</p>}
        {aiMessages.slice(-20).map((row,i)=><article key={"ai-"+row.at+"-"+i} className={"chat-message ai-"+row.role}>
          <strong className="chat-player">{row.role==="assistant"?"✦ BlockBet AI":"You → @ai"}</strong>
          <time dateTime={new Date(row.at).toISOString()}>{messageTime.format(row.at)}</time>
          <p>{row.body}</p>
        </article>)}
      </div>
      <form className="community-form chat-compose" onSubmit={event => {
        event.preventDefault();
        if (/^@ai(?:\s|$)/i.test(message.trim())){void askAi(message.trim());return;}
        if (message.trim()) void action({ action: "message", body: message.trim() }, () => {
          follow.current = true;
          setMessage("");
        });
      }}>
        <label htmlFor="chat-message">Message</label>
        <div className="chat-mention-input">
          <input id="chat-message" value={message} maxLength={240} autoComplete="off" placeholder="Message… use @ to mention a player"
            onChange={event => {setMessage(event.target.value);setMentionOpen(/@[^\s]*$/.test(event.target.value));}} disabled={busy || aiBusy || offline} />
          {mentionOpen&&<div className="chat-mentions" role="listbox" aria-label="Mention players">
            {["ai",...Array.from(new Set((board.players||[]).map(m=>m.label))).slice(0,25)]
              .filter(name=>name.toLowerCase().includes((message.match(/@([^\s]*)$/)?.[1]||"").toLowerCase()))
              .map(name=><button type="button" key={name} onClick={()=>{setMessage(v=>v.replace(/@[^\s]*$/,"@"+name+" "));setMentionOpen(false);}}>@{name}</button>)}
          </div>}
        </div>
        <button className="bet-btn" type="submit" disabled={busy || aiBusy || offline || !message.trim()}>{aiBusy?"AI thinking…":"Send"}</button>
      </form>
    </section>
  );
}
