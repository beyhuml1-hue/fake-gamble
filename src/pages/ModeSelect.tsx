import { Link, Navigate, useParams } from "react-router-dom";
import { useAuth } from "../components/AuthProvider";
import { PracticeBoard } from "../games/BoardArcade";
import "./mode-select.css";

export function ModeSelect() {
  const { logout } = useAuth();
  return <main className="auth-screen">
    <section className="auth-card mode-card">
      <span className="auth-logo" aria-hidden="true">B</span>
      <h1>BlockBet</h1>
      <nav aria-label="Game modes">
        <Link className="bet-btn" to="/unblocked">Unblocked Games</Link>
        <Link className="bet-btn" to="/gamble">Gamble</Link>
      </nav>
      <button className="auth-back" type="button" onClick={() => void logout()}>Sign out</button>
    </section>
  </main>;
}

export function UnblockedGames() {
  const { id } = useParams();
  if (id !== undefined && id !== "chess" && id !== "connect-four") return <Navigate to="/unblocked" replace />;
  return <main className="auth-screen">
    <section className="auth-card mode-card">
      <Link to={id ? "/unblocked" : "/"}>‹ {id ? "Unblocked Games" : "Home"}</Link>
      <h1>{id === "chess" ? "Chess" : id === "connect-four" ? "Connect Four" : "Unblocked Games"}</h1>
      {id ? <PracticeBoard key={id} game={id} /> : <nav aria-label="Unblocked games">
        <Link className="bet-btn" to="/unblocked/chess">Chess</Link>
        <Link className="bet-btn" to="/unblocked/connect-four">Connect Four</Link>
      </nav>}
    </section>
  </main>;
}
