import { NavLink, useNavigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useStore } from "../state";

export function Shell({ children }: { children: ReactNode }) {
  const { state } = useStore();
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="mark">A</div>
          <div>
            <small>Cliente · empresa</small>
            <strong>{state.company.name || "Agenda Buddy"}</strong>
          </div>
        </div>
      </header>
      {children}
      <nav className="nav" aria-label="Principal">
        <NavLink to="/" end>
          <span>⌂</span>Início
        </NavLink>
        <NavLink to="/agenda">
          <span>▦</span>Agenda
        </NavLink>
        <NavLink to="/clientes">
          <span>☺</span>Clientes
        </NavLink>
        <NavLink to="/mais">
          <span>☰</span>Mais
        </NavLink>
      </nav>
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
