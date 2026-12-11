import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { CARD_START_CENTS } from "../lib/card";
import { MAX_BALANCE, MIN_BET, START_CENTS } from "../lib/money";
import type { BalanceAdjustment } from "../components/AuthProvider";
import { sound } from "../lib/sound";

const LEGACY_BALANCE = "fakegamble.playusd.v3";
const LEGACY_CARD = "fakegamble.card.v1";
const LEGACY_HISTORY = "fakegamble.history";
const MIGRATED = "blockbet.wallet.migrated";

export type BetRecord = {
  id: string;
  game: string;
  wager: number;
  payout: number;
  at: number;
};

export type LedgerRow = {
  id: string;
  kind: "deposit" | "withdrawal";
  cents: number;
  at: number;
  ref: string;
};

export type WalletNotification={id:string;sender:string;cents:number;at:number};
type PendingOp = {id:string;delta:number;generation?:number};
type Saved = {
  generation?:number;
  pendingOps?: PendingOp[];
  socialCursor?: number;
  balanceRevision?: string;
  balance: number;
  card: number;
  history: BetRecord[];
  ledger: LedgerRow[];
};

type WalletValue = {
  balance: number;
  cardBalance: number;
  history: BetRecord[];
  ledger: LedgerRow[];
  cashierNonce: number;
  walletReady:boolean;
  prepareTransfer: () => Promise<number|null>;
  notifications: WalletNotification[];
  dismissNotification: (id:string) => void;
  syncSocialWallet: () => void;
  debit: (cents: number) => boolean;
  credit: (cents: number) => number;
  record: (game: string, wager: number, payout: number) => void;
  openCashier: () => void;
  resetBalance: () => Promise<string | null>;
  depositFromCard: (cents: number) => string | null;
  withdrawToCard: (cents: number) => string | null;
};

const WalletContext = createContext<WalletValue | null>(null);

function walletKey(email: string) {
  return `blockbet.wallet.v2:${email}`;
}

function clamp(cents: number): number {
  return Math.max(0, Math.min(MAX_BALANCE, Math.round(cents)));
}

function readNumber(key: string, fallback: number) {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0) return fallback;
    return Math.round(n);
  } catch {
    return fallback;
  }
}

function readHistory(raw: string | null): BetRecord[] {
  try {
    if (!raw) return [];
    const parsed = JSON.parse(raw) as BetRecord[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((row) => row && typeof row.wager === "number" && typeof row.payout === "number").slice(0, 250);
  } catch {
    return [];
  }
}

function load(email: string): Saved {
  const fresh = (): Saved => ({ balance: START_CENTS, card: CARD_START_CENTS, history: [], ledger: [], pendingOps: [] });
  const parse = (raw: string): Saved | null => {
    try {
      const parsed = JSON.parse(raw) as Saved;
      return {
        generation:Number.isSafeInteger(parsed.generation)?parsed.generation:1,
        balanceRevision: typeof parsed.balanceRevision === "string" ? parsed.balanceRevision : undefined,
        pendingOps: Array.isArray(parsed.pendingOps) ? parsed.pendingOps.filter(op=>
          typeof op?.id==="string"&&/^[0-9a-f-]{36}$/i.test(op.id)&&Number.isSafeInteger(op.delta)&&Math.abs(op.delta)<=MAX_BALANCE&&op.delta!==0
        ).slice(0,250) : [],
        socialCursor: Number.isSafeInteger(parsed.socialCursor) && (parsed.socialCursor||0)>=0 ? parsed.socialCursor : 0,
        balance: clamp(Number(parsed.balance) || 0),
        card: Math.max(0, Math.round(Number(parsed.card) || 0)),
        history: readHistory(JSON.stringify(parsed.history ?? [])),
        ledger: Array.isArray(parsed.ledger) ? parsed.ledger.slice(0, 40) : [],
      };
    } catch {
      return null;
    }
  };

  try {
    const migrated = localStorage.getItem(MIGRATED);
    const existing = localStorage.getItem(walletKey(email));
    if (!existing) {
      const previous=localStorage.getItem(`blockbet.wallet.v1:${email}`);
      const old=previous?parse(previous):null;
      return {...fresh(),history:old?.history??[],ledger:old?.ledger??[]};
    }
    if (existing && migrated && migrated !== "undefined") return parse(existing) ?? fresh();
    if (!migrated || migrated === "undefined") {
      const saved: Saved = {
        balance: clamp(readNumber(LEGACY_BALANCE, START_CENTS)),
        card: readNumber(LEGACY_CARD, CARD_START_CENTS),
        history: readHistory(localStorage.getItem(LEGACY_HISTORY)),
        ledger: [],
        pendingOps: [],
      };
      localStorage.setItem(MIGRATED, email);
      localStorage.setItem(walletKey(email), JSON.stringify(saved));
      return saved;
    }
    if (existing) return parse(existing) ?? fresh();
  } catch {
    return fresh();
  }
  return fresh();
}

function reference() {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return `BB-${buf[0]!.toString(16).toUpperCase().padStart(8, "0")}`;
}

function applyAdjustment(saved: Saved, adjustment?: BalanceAdjustment | null): Saved {
  if (!adjustment || adjustment.revision === saved.balanceRevision) return saved;
  return { ...saved, balance: clamp(adjustment.mode === "add" ? saved.balance + adjustment.cents : adjustment.cents), balanceRevision: adjustment.revision };
}

export function WalletProvider({ email, children, adjustment }: {
  email: string;
  children: ReactNode;
  adjustment?: BalanceAdjustment | null;
}) {
  const [stored, setSaved] = useState<Saved>(() => applyAdjustment(load(email), adjustment));
  const saved = applyAdjustment(stored, adjustment);
  if (saved !== stored) setSaved(saved);
  const [cashierNonce, setCashierNonce] = useState(0);
  const [notifications,setNotifications] = useState<WalletNotification[]>([]);
  const opsRef=useRef<PendingOp[]>(saved.pendingOps||[]);
  const generationRef=useRef(saved.generation??1);
  const seedBalance=useRef(clamp(saved.balance-(saved.pendingOps||[]).reduce((total,op)=>total+op.delta,0)));
  const flushRef=useRef<Promise<boolean>|null>(null);
  const bootRef=useRef(false);
  const walletReadyRef=useRef(email==="phone");
  const [walletReady,setWalletReady]=useState(email==="phone");
  const balanceRef = useRef(saved.balance);
  const cardRef = useRef(saved.card);
  balanceRef.current = saved.balance;
  cardRef.current = saved.card;

  useEffect(() => {
    try {
      localStorage.setItem(walletKey(email), JSON.stringify(saved));
    } catch {
      /* private mode */
    }
  }, [email, saved]);

  // Signed-in accounts have ONE canonical server Play USD balance.
  // The existing browser balance is imported once, preserving old games/history.
  // Individual game debits and credits are recorded with durable UUID receipts.
  // Share a single in-flight flush between periodic polling and user transfers.
  // Previously a concurrent call returned false and wrongly blocked sending money.
  function flushGameOps():Promise<boolean>{
    if(email==="phone")return Promise.resolve(true);
    if(!walletReadyRef.current)return Promise.resolve(false);
    if(flushRef.current)return flushRef.current;
    const operation=(async()=>{
      try{
        while(opsRef.current.length){
          const op=opsRef.current[0]!;
          const response=await fetch("/api/auth/playusd",{
            method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},
            body:JSON.stringify({action:"game",id:op.id,delta:op.delta,generation:op.generation??1})
          });
          if(!response.ok){
            if(response.status===409){
              // A server balance mismatch requires a canonical refresh.
              opsRef.current=[];
              setSaved(prev=>({...prev,pendingOps:[]}));
            }
            return false;
          }
          opsRef.current=opsRef.current.filter(item=>item.id!==op.id);
          setSaved(prev=>({...prev,pendingOps:(prev.pendingOps||[]).filter(item=>item.id!==op.id)}));
        }
        return true;
      }catch{return false;}
    })();
    flushRef.current=operation;
    void operation.finally(()=>{if(flushRef.current===operation)flushRef.current=null;});
    return operation;
  }
  async function refreshMainWallet():Promise<number|null>{
    if(email==="phone")return balanceRef.current;
    try{
      let response=await fetch("/api/auth/playusd",{cache:"no-store",credentials:"same-origin"});
      if(!response.ok)return null;
      let data=await response.json() as {ready?:boolean;balance?:number;generation?:number;seasonStart?:number};
      if(!data.ready){
        response=await fetch("/api/auth/playusd",{
          method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},
          body:JSON.stringify({action:"initialize",balance:seedBalance.current})
        });
        if(!response.ok)return null;
        data=await response.json();
      }
      if(typeof data.balance!=="number"||!Number.isSafeInteger(data.balance)||data.balance<0||data.balance>MAX_BALANCE)return null;
      const generation=data.generation??1;
      if(generation<generationRef.current)return null;
      if(generation>generationRef.current)opsRef.current=opsRef.current.filter(op=>(op.generation??1)>=generation);
      generationRef.current=generation;
      walletReadyRef.current=true;
      setWalletReady(true);
      if(opsRef.current.length){
        const completed=await flushGameOps();
        // If a conflicting game operation was discarded, refresh from server now.
        if(!completed&&opsRef.current.length)return null;
        response=await fetch("/api/auth/playusd",{cache:"no-store",credentials:"same-origin"});
        if(!response.ok)return null;
        data=await response.json();
      }
      if(Number.isSafeInteger(data.balance)&&data.balance!>=0&&data.balance!<=MAX_BALANCE&&!opsRef.current.length){
        balanceRef.current=data.balance!;
        setSaved(prev => {
          const cutoff = data.seasonStart ?? 0;
          const history = prev.history.some(row => row.at < cutoff)
            ? prev.history.filter(row => row.at >= cutoff) : prev.history;
          const pendingOps = opsRef.current;
          if (prev.balance === data.balance && prev.generation === generationRef.current &&
              history === prev.history && pendingOps.length === (prev.pendingOps?.length ?? 0)) return prev;
          return { ...prev, balance: data.balance!, generation: generationRef.current, pendingOps, history };
        });
        return data.balance!;
      }
    }catch{/* Network failure is retried; pending operations remain on disk. */}
    return null;
  }

  useEffect(() => {
    if(email==="phone")return;
    let disposed=false;
    const sync=async()=>{
      if(disposed||bootRef.current||document.hidden)return;
      bootRef.current=true;
      try{
        await refreshMainWallet();
        const response=await fetch("/api/auth/wallet-events?notices=1",{cache:"no-store",credentials:"same-origin"});
        if(!response.ok||disposed)return;
        const payload=await response.json() as {notifications?:WalletNotification[]};
        if (Array.isArray(payload.notifications)) {
          const next = payload.notifications.filter(n =>
            typeof n.id === "string" && typeof n.sender === "string" && Number.isSafeInteger(n.cents) && n.cents > 0
          ).slice(0,5);
          setNotifications(previous => previous.length === next.length &&
            previous.every((item, index) => item.id === next[index]?.id) ? previous : next);
        }
      }catch{/* Retry on next poll. */}
      finally{bootRef.current=false;}
    };
    const onSync=()=>{void sync();};
    void sync();
    const timer=window.setInterval(onSync,4000);
    window.addEventListener("focus",onSync);
    window.addEventListener("blockbet:wallet-sync",onSync);
    return()=>{
      disposed=true;
      clearInterval(timer);
      window.removeEventListener("focus",onSync);
      window.removeEventListener("blockbet:wallet-sync",onSync);
    };
  },[email]);

  function queueDelta(delta:number){
    if(email==="phone")return;
    const op={id:crypto.randomUUID(),delta,generation:generationRef.current};
    opsRef.current=[...opsRef.current,op];
    setSaved(prev=>({...prev,pendingOps:[...(prev.pendingOps||[]),op]}));
    window.dispatchEvent(new Event("blockbet:wallet-sync"));
  }
  const assign = (balance: number, card = cardRef.current) => {
    const nextBalance = clamp(balance);
    const nextCard = Math.max(0, Math.round(card));
    balanceRef.current = nextBalance;
    cardRef.current = nextCard;
    setSaved((prev) => ({ ...prev, balance: nextBalance, card: nextCard }));
  };

  const value: WalletValue = {
    balance: saved.balance,
    cardBalance: saved.card,
    history: saved.history,
    ledger: saved.ledger,
    cashierNonce,
    walletReady,
    prepareTransfer: async()=>{
      if(!walletReadyRef.current||email==="phone")return null;
      const synced=await refreshMainWallet();
      return opsRef.current.length?null:synced;
    },
    notifications,
    dismissNotification: (id) => {
      setNotifications(prev=>prev.filter(x=>x.id!==id));
      void fetch("/api/auth/wallet-events",{
        method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({action:"dismiss",id})
      }).catch(()=>{});
    },
    syncSocialWallet: () => window.dispatchEvent(new Event("blockbet:wallet-sync")),
    debit: (cents) => {
      if(email!=="phone"&&!walletReadyRef.current)return false;
      if (!Number.isSafeInteger(cents) || cents <= 0 || balanceRef.current < cents) return false;
      assign(balanceRef.current - cents);
      queueDelta(-cents);
      sound.bet();
      return true;
    },
    credit: (cents) => {
      if (!Number.isSafeInteger(cents) || cents <= 0) return 0;
      const credited = Math.min(cents, MAX_BALANCE - balanceRef.current);
      if (credited <= 0) return 0;
      assign(balanceRef.current + credited);
      queueDelta(credited);
      return credited;
    },
    record: (game, wager, payout) => {
      sound.result(wager, payout);
      const row: BetRecord = { id: crypto.randomUUID(), game, wager, payout, at: Date.now() };
      setSaved((prev) => ({ ...prev, history: [row, ...prev.history].slice(0, 250) }));
      window.dispatchEvent(new CustomEvent("blockbet:settled", { detail: row }));
      // Share settled bets from signed-in players only.
      // Publishing is best-effort and never changes the wallet outcome.
      if (email !== "phone") {
        void fetch("/api/auth/live-bets", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(row)
        }).then(() => window.dispatchEvent(new Event("blockbet:bet"))).catch(() => {});
      }
    },
    openCashier: () => setCashierNonce((n) => n + 1),
    resetBalance: async () => {
      if (balanceRef.current >= START_CENTS) return "Reset is available below $100,000.";
      const ranOut = balanceRef.current < MIN_BET;
      if (email === "phone") {
        if (ranOut) await new Promise(resolve => window.setTimeout(resolve, 2000));
        balanceRef.current = START_CENTS;
        setSaved(prev => ({ ...prev, balance: START_CENTS }));
        return null;
      }
      if (!walletReadyRef.current || !await flushGameOps()) return "Your wallet is still syncing. Try again in a moment.";
      if (ranOut) await new Promise(resolve => window.setTimeout(resolve, 2000));
      try {
        const response = await fetch("/api/auth/playusd", {
          method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "reset", generation: generationRef.current }),
        });
        const data = await response.json() as { balance?: number; generation?: number; error?: string };
        if (!response.ok || data.balance === undefined || data.generation === undefined)
          return data.error || "Could not reset the wallet.";
        generationRef.current = data.generation;
        balanceRef.current = data.balance;
        setSaved(prev => ({ ...prev, balance: data.balance!, generation: data.generation! }));
        return null;
      } catch {
        return "Could not reset the wallet. Try again.";
      }
    },
    depositFromCard: (_cents) => "Top-ups are disabled. Receive a transfer or join Rain.",
    withdrawToCard: (cents) => {
      if (cents < 100) return "Minimum withdrawal is $1.00.";
      if (balanceRef.current < cents) return "Insufficient balance.";
      const row: LedgerRow = { id: crypto.randomUUID(), kind: "withdrawal", cents, at: Date.now(), ref: reference() };
      const nextBalance = clamp(balanceRef.current - cents);
      const nextCard = cardRef.current + cents;
      balanceRef.current = nextBalance;
      cardRef.current = nextCard;
      setSaved((prev) => ({
        ...prev,
        balance: nextBalance,
        card: nextCard,
        ledger: [row, ...prev.ledger].slice(0, 40),
      }));
      queueDelta(-cents);
      sound.cash();
      return null;
    },
  };

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet(): WalletValue {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside WalletProvider");
  return ctx;
}
