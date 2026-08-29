import { Link, Navigate } from "react-router-dom";
import { hasEntered, markEntered } from "../lib/session";
import { useStore } from "../state";

export function WelcomePage() {
  const { state } = useStore();
  const alreadyInPlatform =
    hasEntered() ||
    state.clients.length > 0 ||
    state.appointments.length > 0 ||
    state.services.length > 0 ||
    (state.products?.length ?? 0) > 0;

  if (alreadyInPlatform) {
    return <Navigate to="/plataforma" replace />;
  }

  return (
    <section className="welcome" aria-label="Tela inicial">
      <p className="kicker">Tela inicial</p>
      <div className="welcome-mark" aria-hidden="true">
        A
      </div>
      <h1 className="serif welcome-title">Agenda Buddy</h1>
      <p className="welcome-copy">
        Toque em Home para entrar direto na plataforma: agenda, clientes e empresa.
      </p>
      <Link className="btn primary welcome-home" to="/plataforma" onClick={markEntered}>
        Home
      </Link>
      <p className="muted">Entrar na plataforma</p>
    </section>
  );
}
