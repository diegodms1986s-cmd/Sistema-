import { Link } from "react-router-dom";
import { demoState } from "../lib/seed";
import { exportState, importState, resetState } from "../lib/storage";
import { useStore } from "../state";

export function MorePage() {
  const { state, dispatch } = useStore();

  const downloadBackup = () => {
    const blob = new Blob([exportState(state)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "agenda-buddy-backup.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <h1 className="page-title">Mais</h1>
      <div className="list">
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
      </div>

      <h2 className="serif">Dados neste aparelho</h2>
      <p className="muted">
        Tudo fica salvo neste celular, neste atalho. Instalar o app de novo não deve apagar
        clientes. Faça backup se for trocar de aparelho.
      </p>
      <div className="actions">
        <button className="btn primary" type="button" onClick={downloadBackup}>
          Baixar backup
        </button>
        <label className="btn ghost" style={{ cursor: "pointer" }}>
          Importar backup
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
          className="btn ghost"
          type="button"
          onClick={() => dispatch({ type: "replace", state: demoState() })}
        >
          Carregar demonstração
        </button>
        <button
          className="btn danger"
          type="button"
          onClick={() => {
            if (confirm("Apagar todos os dados deste aparelho?")) {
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
