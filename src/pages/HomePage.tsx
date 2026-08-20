import { useMemo } from "react";
import { Link } from "react-router-dom";
import { formatBRL, formatDateLong } from "../lib/dates";
import { monthRevenueCents } from "../lib/reports";
import { appointmentsOnDay } from "../lib/selectors";
import { demoState } from "../lib/seed";
import { AppointmentItem } from "../components/AppointmentItem";
import { Empty, Fab } from "../components/Shell";
import { useStore } from "../state";

export function HomePage() {
  const { state, dispatch } = useStore();
  const today = useMemo(() => new Date(), []);
  const todays = appointmentsOnDay(state, today);
  const activeToday = todays.filter((item) => item.status !== "cancelado");
  const revenue = monthRevenueCents(state, today);
  const isEmpty =
    state.clients.length === 0 && state.appointments.length === 0 && state.services.length === 0;

  return (
    <>
      <section className="banner">
        <p className="kicker">Hoje</p>
        <h1 className="serif" style={{ margin: 0, fontSize: 34 }}>
          {formatDateLong(today)}
        </h1>
        <p>
          {activeToday.length === 0
            ? "Nenhum horário marcado ainda."
            : `${activeToday.length} horário${activeToday.length > 1 ? "s" : ""} na agenda.`}
        </p>
      </section>

      <div className="stats" style={{ margin: "14px 0" }}>
        <div className="card stat">
          <span>Hoje</span>
          <strong>{activeToday.length}</strong>
        </div>
        <div className="card stat">
          <span>Clientes</span>
          <strong>{state.clients.length}</strong>
        </div>
        <div className="card stat">
          <span>Mês</span>
          <strong>{formatBRL(revenue)}</strong>
        </div>
      </div>

      {isEmpty ? (
        <div className="card" style={{ marginBottom: 14 }}>
          <p className="kicker">Começar</p>
          <h2 className="serif" style={{ margin: "6px 0 8px" }}>
            Seu Agenda Buddy está vazio
          </h2>
          <p className="muted">
            Cadastre clientes, serviços e horários. Se você já tinha cadastro e o atalho abriu
            vazio, toque em Mais e importe o backup — os dados ficam neste aparelho, não na
            assinatura.
          </p>
          <div className="actions" style={{ marginTop: 12 }}>
            <button
              className="btn primary"
              onClick={() => dispatch({ type: "replace", state: demoState() })}
            >
              Ver demonstração
            </button>
            <Link className="btn ghost" to="/clientes/novo">
              Cadastrar cliente
            </Link>
          </div>
        </div>
      ) : null}

      <div className="row" style={{ marginBottom: 10 }}>
        <h2 className="serif" style={{ margin: 0 }}>
          Agenda de hoje
        </h2>
        <Link to="/agenda">Ver semana</Link>
      </div>
      {todays.length === 0 ? (
        <Empty title="Dia livre" text="Toque no + para marcar o primeiro horário." />
      ) : (
        <div className="list">
          {todays.map((appointment) => (
            <AppointmentItem key={appointment.id} appointment={appointment} />
          ))}
        </div>
      )}
      <Fab to="/agenda/novo" />
    </>
  );
}
