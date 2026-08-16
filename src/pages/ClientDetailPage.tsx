import { Link, useNavigate, useParams } from "react-router-dom";
import { AppointmentItem } from "../components/AppointmentItem";
import { Empty } from "../components/Shell";
import { formatPhoneBR, whatsappLink } from "../lib/phone";
import { clientAppointments } from "../lib/selectors";
import { useStore } from "../state";

export function ClientDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, dispatch } = useStore();
  const client = state.clients.find((item) => item.id === id);
  if (!client) {
    return <Empty title="Cliente não encontrado" text="Ele pode ter sido removido." />;
  }
  const history = clientAppointments(state, client.id);

  return (
    <>
      <h1 className="page-title">{client.name}</h1>
      <div className="card stack-sm" style={{ marginBottom: 14 }}>
        <p className="muted">{client.phone ? formatPhoneBR(client.phone) : "Sem telefone"}</p>
        {client.email ? <p>{client.email}</p> : null}
        {client.notes ? <p>{client.notes}</p> : null}
        <div className="actions" style={{ marginTop: 8 }}>
          <Link className="btn ghost" to={`/clientes/${client.id}/editar`}>
            Editar
          </Link>
          {client.phone ? (
            <a
              className="btn clay"
              href={whatsappLink(client.phone, `Olá ${client.name}!`)}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp
            </a>
          ) : null}
          <Link className="btn primary" to={`/agenda/novo?cliente=${client.id}`}>
            Agendar
          </Link>
          <button
            className="btn danger"
            type="button"
            onClick={() => {
              dispatch({ type: "removeClient", id: client.id });
              navigate("/clientes");
            }}
          >
            Excluir
          </button>
        </div>
      </div>
      <h2 className="serif">Histórico</h2>
      {history.length === 0 ? (
        <Empty title="Sem horários" text="Este cliente ainda não tem agenda." />
      ) : (
        <div className="list">
          {history.map((appointment) => (
            <AppointmentItem key={appointment.id} appointment={appointment} />
          ))}
        </div>
      )}
    </>
  );
}
