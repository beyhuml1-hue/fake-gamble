import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AgeGate } from "./components/AgeGate";
import { AuthProvider } from "./components/AuthProvider";
import { AppShell } from "./components/AppShell";
import { ModeSelect, UnblockedGames } from "./pages/ModeSelect";
import { Lobby } from "./pages/Lobby";
import { Play } from "./pages/Play";
import { Community } from "./pages/Community";
import { HighlightPage } from "./components/Highlights";
import { Race } from "./pages/Race";
import { Stats } from "./pages/Stats";
import { WalletProvider } from "./state/wallet";

export default function App() {
  return (
    <AgeGate>
      <AuthProvider>
        {(walletIdentity, adjustment) => (
          <WalletProvider key={walletIdentity} email={walletIdentity} adjustment={adjustment}>
            <BrowserRouter basename={/^\/classic(?:\/|$)/.test(window.location.pathname) ? "/classic" : "/"}>
              <Routes>
                <Route index element={<ModeSelect />} />
                <Route path="unblocked" element={<UnblockedGames />} />
                <Route path="unblocked/:id" element={<UnblockedGames />} />
                <Route element={<AppShell />}>
                  <Route path="gamble" element={<Lobby />} />
                  <Route path="chat" element={<Community />} />
                  <Route path="highlight" element={<HighlightPage />} />
                  <Route path="race" element={<Race />} />
                  <Route path="stats" element={<Stats />} />
                  <Route path="game/:id" element={<Play />} />
                </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </WalletProvider>
        )}
      </AuthProvider>
    </AgeGate>
  );
}
