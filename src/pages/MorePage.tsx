import { Link } from "react-router-dom";
import { importState, resetState, shareAgendaCopy } from "../lib/storage";
import { useStore } from "../state";

export function MorePage() {
  const { state, dispatch } = useStore();

  return (
    <>
      <h1 className="page-title">Mais</h1>
      <div className="list">
        <Link className="card client-card" to="/farmacia">
          <div>
            <h3 style={{ margin: 0 }}>Farmácia</h3>
            <p className="muted">Todos e capas leves</p>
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
        <Link className="card client-card" to="/empresa">
          <div>
            <h3 style={{ margin: 0 }}>Empresa</h3>
            <p className="muted">Horário, endereço e equipe</p>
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
        <Link className="card client-card" to="/admin">
          <div>
            <h3 style={{ margin: 0 }}>Administração</h3>
            <p className="muted">Painel do admin autorizado</p>
          </div>
          <span>›</span>
        </Link>
      </div>

      <h2 className="serif">Seus clientes</h2>
      <p className="muted">
        A lista fica neste celular. Instalar o atalho não apaga ninguém. Se quiser uma cópia
        no WhatsApp ou nos Arquivos, use o botão abaixo.
      </p>
      <div className="actions">
        <button className="btn primary" type="button" onClick={() => void shareAgendaCopy(state)}>
          Enviar cópia (WhatsApp)
        </button>
        <label className="btn ghost" style={{ cursor: "pointer" }}>
          Trazer cópia de volta
          <input
            type="file"
            accept="application/json"
            hidden
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              const text = await file.text();
              dispatch({ type: "replace", state: importState(text) });
            }}
          />
        </label>
        <button
          className="btn danger"
          type="button"
          onClick={() => {
            if (confirm("Apagar todos os clientes e horários deste celular?")) {
              dispatch({ type: "replace", state: resetState() });
            }
          }}
        >
          Zerar dados
        </button>
      </div>
    </>
  );
}
