import type { BetRecord } from "../state/wallet";

export type LiveBet = BetRecord & { label: string };
export type ArcadeState = {
  balance: number;
  history: BetRecord[];
  isGuest: boolean;
  canSignIn: boolean;
  displayName: string | null;
  liveBets: LiveBet[];
  feedError: boolean;
};
export type ArcadeAction = "sign-in" | "sign-up" | "sign-out";

export function mountArcade(
  app: HTMLElement,
  layer: HTMLElement,
  toast: HTMLElement,
  games: readonly (readonly [string, string, string])[],
  getState: () => ArcadeState,
  onAction: (action: ArcadeAction) => void,
  onSlots: (page: Element | null, chat: Element | null) => void,
): { render: () => void; openWallet: () => void; dispose: () => void };
