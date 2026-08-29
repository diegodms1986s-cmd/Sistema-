import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  AUTHORIZED_ADMIN_EMAIL,
  endAdminSession,
  readAdminSession,
  readLastAdminEmail,
  startAdminSession,
} from "../lib/admin";

export function AdminPage() {
  const [session, setSession] = useState<string | null>(() => readAdminSession());
  const [email, setEmail] = useState(() => readLastAdminEmail());
  const [error, setError] = useState<string | null>(null);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next = startAdminSession(email);
    if (!next) {
      setError("E-mail não autorizado para administração.");
      return;
    }
    setError(null);
    setSession(next);
  };

  if (!session) {
    return (
      <>
        <h1 className="page-title">Administração</h1>
        <p className="muted" style={{ marginTop: -8 }}>
          <Link to="/mais">← Voltar para Mais</Link>
        </p>
        <form className="form card" onSubmit={onSubmit}>
          <p className="muted">
            Área do admin. Entre com o e-mail autorizado para abrir o painel.
          </p>
          {error ? <div className="error">{error}</div> : null}
          <label>
            E-mail do admin
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={AUTHORIZED_ADMIN_EMAIL}
              required
            />
          </label>
          <button className="btn primary" type="submit">
            Entrar na administração
          </button>
        </form>
      </>
    );
  }

  return (
    <>
      <h1 className="page-title">Administração</h1>
      <p className="muted" style={{ marginTop: -8 }}>
        <Link to="/mais">← Voltar para Mais</Link>
      </p>
      <div className="card" style={{ marginBottom: 14 }}>
        <p className="kicker">Admin autorizado</p>
        <p style={{ margin: "6px 0 0" }}>{session}</p>
      </div>
      <div className="list">
        <Link className="card client-card" to="/farmacia">
          <div>
            <h3 style={{ margin: 0 }}>Farmácia</h3>
            <p className="muted">Capas reduzidas em Todos e Farmácia</p>
          </div>
          <span>›</span>
        </Link>
        <Link className="card client-card" to="/empresa">
          <div>
            <h3 style={{ margin: 0 }}>Empresa</h3>
            <p className="muted">Nome, horário, endereço e equipe</p>
          </div>
          <span>›</span>
        </Link>
        <Link className="card client-card" to="/servicos">
          <div>
            <h3 style={{ margin: 0 }}>Serviços</h3>
            <p className="muted">Duração e preço</p>
          </div>
          <span>›</span>
        </Link>
        <Link className="card client-card" to="/relatorios">
          <div>
            <h3 style={{ margin: 0 }}>Relatórios</h3>
            <p className="muted">Movimento do mês</p>
          </div>
          <span>›</span>
        </Link>
      </div>
      <div className="actions" style={{ marginTop: 16 }}>
        <button
          className="btn ghost"
          type="button"
          onClick={() => {
            endAdminSession();
            setSession(null);
            setEmail("");
          }}
        >
          Sair da administração
        </button>
      </div>
    </>
  );
}
