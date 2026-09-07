import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Empty, Fab } from "../components/Shell";
import { formatPhoneBR } from "../lib/phone";
import { searchClients } from "../lib/selectors";
import { useStore } from "../state";

export function ClientsPage() {
  const { state } = useStore();
  const [query, setQuery] = useState("");
  const clients = useMemo(() => searchClients(state, query), [state, query]);

  return (
    <>
      <h1 className="page-title">Clientes</h1>
      <input
        className="search"
        placeholder="Buscar por nome, telefone ou e-mail"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {clients.length === 0 ? (
        <Empty title="Nenhum cliente" text="Cadastre a agenda da sua carteira." />
      ) : (
        <div className="list">
          {clients.map((client) => (
            <Link key={client.id} className="card client-card" to={`/clientes/${client.id}`}>
              <div>
                <h3 style={{ margin: 0 }}>{client.name}</h3>
                <p className="muted" style={{ margin: "4px 0 0" }}>
                  {client.phone ? formatPhoneBR(client.phone) : "Sem telefone"}
                </p>
              </div>
              <span className="muted">›</span>
            </Link>
          ))}
        </div>
      )}
      <Fab to="/clientes/novo" />
    </>
  );
}
