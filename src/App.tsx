import { HashRouter } from "react-router-dom";
import { AgeGate } from "./components/AgeGate";
import { AuthProvider } from "./components/AuthProvider";
import { Arcade } from "./seat-arcade/Arcade";
import { WalletProvider } from "./state/wallet";

export default function App() {
  return (
    <AgeGate>
      <AuthProvider>
        {(walletIdentity, adjustment) => (
          <WalletProvider key={walletIdentity} email={walletIdentity} adjustment={adjustment}>
            <HashRouter>
              <Arcade />
            </HashRouter>
          </WalletProvider>
        )}
      </AuthProvider>
    </AgeGate>
  );
}
