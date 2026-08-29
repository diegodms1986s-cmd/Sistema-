import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useStore } from "../state";

const MAIS_PATHS = [
  "/mais",
  "/admin",
  "/administracao",
  "/empresa",
  "/servicos",
  "/relatorios",
  "/farmacia",
];

export function Shell({ children }: { children: ReactNode }) {
  const { state } = useStore();
  const location = useLocation();
  const isWelcome = location.pathname === "/";
  const maisActive = MAIS_PATHS.includes(location.pathname);

  return (
    <div className={`app-shell${isWelcome ? " welcome-shell" : ""}`}>
      {isWelcome ? null : (
        <header className="topbar">
          <Link className="brand" to="/plataforma" aria-label="Home — entrar na plataforma">
            <div className="mark">A</div>
            <div>
              <small>Cliente · empresa</small>
              <strong>{state.company.name || "Agenda Buddy"}</strong>
            </div>
          </Link>
        </header>
      )}
      {children}
      {isWelcome ? null : (
        <nav className="nav" aria-label="Principal">
          <NavLink to="/plataforma">
            <span>⌂</span>Home
          </NavLink>
          <NavLink to="/agenda">
            <span>▦</span>Agenda
          </NavLink>
          <NavLink to="/clientes">
            <span>☺</span>Clientes
          </NavLink>
          <NavLink to="/mais" className={maisActive ? "active" : undefined}>
            <span>☰</span>Mais
          </NavLink>
        </nav>
      )}
    </div>
  );
}

export function Fab({ to }: { to: string }) {
  const navigate = useNavigate();
  return (
    <button className="fab" aria-label="Novo" onClick={() => navigate(to)}>
      +
    </button>
  );
}

export function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty card">
      <h3 className="serif">{title}</h3>
      <p>{text}</p>
    </div>
  );
}
