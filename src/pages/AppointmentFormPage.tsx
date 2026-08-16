import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { parseISO } from "date-fns";
import { addMinutes, formatBRL, parseLocalDateTime, toLocalInputValue } from "../lib/dates";
import { whatsappLink } from "../lib/phone";
import { clientById, professionalById, serviceById } from "../lib/selectors";
import { STATUS_LABEL, type AppointmentStatus } from "../types";
import { useSafeDispatch, useStore } from "../state";

const STATUSES: AppointmentStatus[] = [
  "agendado",
  "confirmado",
  "concluido",
  "cancelado",
  "faltou",
];

export function AppointmentFormPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { state } = useStore();
  const dispatch = useSafeDispatch();
  const existing = state.appointments.find((item) => item.id === id);

  const [clientId, setClientId] = useState(existing?.clientId ?? params.get("cliente") ?? "");
  const [serviceId, setServiceId] = useState(existing?.serviceId ?? "");
  const [professionalId, setProfessionalId] = useState(
    existing?.professionalId ?? state.professionals.find((item) => item.active)?.id ?? "",
  );
  const [startLocal, setStartLocal] = useState(
    existing ? toLocalInputValue(parseISO(existing.start)) : toLocalInputValue(new Date()),
  );
  const [status, setStatus] = useState<AppointmentStatus>(existing?.status ?? "agendado");
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const [error, setError] = useState<string | null>(null);

  const service = serviceById(state, serviceId);
  const client = clientById(state, clientId);
  const professional = professionalById(state, professionalId);
  const startDate = parseLocalDateTime(startLocal);
  const endIso = useMemo(() => {
    if (!service || !startDate) return "";
    return addMinutes(startDate, service.durationMinutes).toISOString();
  }, [service, startDate]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!startDate || !endIso) {
      setError("Informe um horário válido.");
      return;
    }
    const message = dispatch({
      type: "saveAppointment",
      appointment: {
        id: existing?.id,
        clientId,
        serviceId,
        professionalId,
        start: startDate.toISOString(),
        end: endIso,
        status,
        notes,
      },
    });
    if (message) {
      setError(message);
      return;
    }
    navigate("/agenda");
  };

  return (
    <>
      <h1 className="page-title">{existing ? "Horário" : "Novo horário"}</h1>
      <form className="form card" onSubmit={onSubmit}>
        {error ? <div className="error">{error}</div> : null}
        <label>
          Cliente
          <select value={clientId} onChange={(event) => setClientId(event.target.value)} required>
            <option value="">Selecione</option>
            {state.clients.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        {state.clients.length === 0 ? (
          <Link to="/clientes/novo">Cadastrar um cliente primeiro</Link>
        ) : null}
        <label>
          Serviço
          <select value={serviceId} onChange={(event) => setServiceId(event.target.value)} required>
            <option value="">Selecione</option>
            {state.services.filter((item) => item.active).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} · {item.durationMinutes} min · {formatBRL(item.priceCents)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Profissional
          <select
            value={professionalId}
            onChange={(event) => setProfessionalId(event.target.value)}
            required
          >
            <option value="">Selecione</option>
            {state.professionals.filter((item) => item.active).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Início
          <input
            type="datetime-local"
            value={startLocal}
            onChange={(event) => setStartLocal(event.target.value)}
            required
          />
        </label>
        <p className="muted">
          Término previsto:{" "}
          {service && endIso
            ? new Date(endIso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
            : "—"}
          {professional ? ` · ${professional.name}` : ""}
        </p>
        <label>
          Status
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as AppointmentStatus)}
          >
            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {STATUS_LABEL[item]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Observações
          <textarea value={notes} onChange={(event) => setNotes(event.target.value)} />
        </label>
        <div className="actions">
          <button className="btn primary" type="submit">
            Salvar
          </button>
          {client?.phone ? (
            <a
              className="btn clay"
              href={whatsappLink(
                client.phone,
                `Olá ${client.name}, confirmando seu horário na ${state.company.name}.`,
              )}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp
            </a>
          ) : null}
          {existing ? (
            <button
              className="btn danger"
              type="button"
              onClick={() => {
                dispatch({ type: "removeAppointment", id: existing.id });
                navigate("/agenda");
              }}
            >
              Excluir
            </button>
          ) : null}
        </div>
      </form>
    </>
  );
}
