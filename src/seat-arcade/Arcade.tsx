import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../components/AuthProvider";
import { HighlightPage } from "../components/Highlights";
import { GAMES } from "../data/games";
import { Race } from "../pages/Race";
import { Stats } from "../pages/Stats";
import { useWallet } from "../state/wallet";
import { mountArcade, type ArcadeState, type LiveBet } from "./arcade";

const Community = lazy(() => import("../pages/Community").then(module => ({ default: module.Community })));
const Play = lazy(() => import("../pages/Play").then(module => ({ default: module.Play })));

const tableGames = new Set(["blackjack", "roulette", "baccarat", "hilo"]);
const games = GAMES.map(game => [
  game.id, game.name, game.id === "packs" ? "packs" : tableGames.has(game.id) ? "tables" : "arcade",
] as const);

export function Arcade() {
  const auth = useAuth();
  const { balance, history, cashierNonce, resetBalance } = useWallet();
  const [xp, setXP] = useState(0);
  const [resetting, setResetting] = useState(false);
  const [walletNotice, setWalletNotice] = useState("");
  const [liveBets, setLiveBets] = useState<LiveBet[]>([]);
  const [feedError, setFeedError] = useState(false);
  const [slots, setSlots] = useState<{ page: Element | null; chat: Element | null }>({ page: null, chat: null });
  const app = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const toast = useRef<HTMLDivElement>(null);
  const runtime = useRef<ReturnType<typeof mountArcade> | null>(null);
  const currentAuth = useRef(auth);
  const currentReset = useRef(resetBalance);
  const resetPending = useRef(false);
  const snapshot = useMemo<ArcadeState>(() => ({
    balance, history, liveBets, feedError, xp, resetting, walletNotice,
    displayName: auth.displayName, canSignIn: auth.canSignIn, isGuest: auth.isGuest,
  }), [balance, history, liveBets, feedError, xp, resetting, walletNotice, auth.displayName, auth.canSignIn, auth.isGuest]);
  const current = useRef(snapshot);

  useLayoutEffect(() => {
    currentAuth.current = auth;
    currentReset.current = resetBalance;
    if (current.current !== snapshot) {
      current.current = snapshot;
      runtime.current?.render();
    }
  });

  useLayoutEffect(() => {
    const mounted = mountArcade(
      app.current!, layer.current!, toast.current!, games,
      () => current.current,
      action => {
        const auth = currentAuth.current;
        if (action === "sign-in") auth.showSignIn();
        if (action === "sign-up") auth.showSignUp();
        if (action === "sign-out") void auth.logout();
        if (action === "reset-wallet" && !resetPending.current) {
          resetPending.current = true;
          setResetting(true);
          setWalletNotice("");
          void currentReset.current().then(error => setWalletNotice(error ?? "Balance reset to 100,000 USD."))
            .catch(() => setWalletNotice("Could not reset the wallet. Try again."))
            .finally(() => {
              resetPending.current = false;
              setResetting(false);
            });
        }
      },
      (page, chat) => setSlots(previous =>
        previous.page === page && previous.chat === chat ? previous : { page, chat }),
    );
    runtime.current = mounted;
    return () => {
      runtime.current = null;
      mounted.dispose();
    };
  }, []);

  useEffect(() => {
    if (cashierNonce > 0) runtime.current?.openWallet();
  }, [cashierNonce]);

  useEffect(() => {
    if (auth.isGuest) return;
    const controller = new AbortController();
    async function loadRank() {
      try {
        const response = await fetch("/api/auth/rank", { signal: controller.signal, cache: "no-store" });
        if (!response.ok) return;
        const data = await response.json() as { xp?: number };
        if (!controller.signal.aborted && typeof data.xp === "number" && Number.isFinite(data.xp)) {
          setXP(Math.max(0, data.xp));
        }
      } catch { /* The next settled wager refreshes the rank. */ }
    }
    void loadRank();
    window.addEventListener("blockbet:bet", loadRank);
    return () => {
      controller.abort();
      window.removeEventListener("blockbet:bet", loadRank);
    };
  }, [auth.isGuest]);

  useEffect(() => {
    const controller = new AbortController();
    let loading = false;
    async function refresh() {
      if (loading) return;
      loading = true;
      try {
        const response = await fetch("/api/auth/live-bets", {
          cache: "no-store", signal: controller.signal,
        });
        if (!response.ok) throw new Error("Live bets unavailable");
        const data = await response.json() as { bets: LiveBet[] };
        if (controller.signal.aborted) return;
        const next = Array.isArray(data.bets) ? data.bets : [];
        setLiveBets(previous => previous.length === next.length &&
          previous.every((bet, index) => bet.id === next[index]?.id && bet.label === next[index]?.label) ? previous : next);
        setFeedError(false);
      } catch {
        if (!controller.signal.aborted) setFeedError(true);
      } finally {
        loading = false;
      }
    }
    void refresh();
    const poll = window.setInterval(() => {
      if (!document.hidden) void refresh();
    }, 15000);
    return () => {
      controller.abort();
      window.clearInterval(poll);
    };
  }, []);

  return <>
    <div className="blockbet-arcade" ref={app} />
    <div className="blockbet-layer" ref={layer} />
    <div id="toast" className="blockbet-toast" ref={toast} />
    {slots.page && createPortal(<Routes>
      <Route path="/game/flip" element={<Navigate to="/game/coinflip" replace />} />
      <Route path="/game/:id" element={<Suspense fallback={<p role="status">Opening game…</p>}><Play /></Suspense>} />
      <Route path="/race" element={<Race />} />
      <Route path="/stats" element={<Stats />} />
      <Route path="/highlight" element={<HighlightPage />} />
      <Route path="*" element={null} />
    </Routes>, slots.page)}
    {slots.chat && createPortal(
      <Suspense fallback={<p role="status">Opening chat…</p>}><Community compact /></Suspense>,
      slots.chat,
    )}
  </>;
}
