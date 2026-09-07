import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatBRL, formatDateLong, msUntilNextBrazilMidnight } from "../lib/dates";
import { monthRevenueCents } from "../lib/reports";
import { appointmentsOnDay } from "../lib/selectors";
import { hasUserData, mergeStates, recoverSavedAgenda } from "../lib/storage";
import { AppointmentItem } from "../components/AppointmentItem";
import { Empty, Fab } from "../components/Shell";
import { useStore } from "../state";

function useBrazilNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer = 0;
    const tick = () => {
      setNow(new Date());
      timer = window.setTimeout(tick, Math.min(60_000, msUntilNextBrazilMidnight()));
    };
    timer = window.setTimeout(tick, Math.min(60_000, msUntilNextBrazilMidnight()));
    const onWake = () => {
      if (document.visibilityState === "hidden") return;
      setNow(new Date());
    };
    document.addEventListener("visibilitychange", onWake);
    window.addEventListener("focus", onWake);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onWake);
      window.removeEventListener("focus", onWake);
    };
  }, []);
  return now;
}

export function HomePage() {
  const { state, dispatch } = useStore();
  const today = useBrazilNow();
  const todays = appointmentsOnDay(state, today);
  const activeToday = todays.filter((item) => item.status !== "cancelado");
  const revenue = monthRevenueCents(state, today);
  const isEmpty =
    state.clients.length === 0 && state.appointments.length === 0 && state.services.length === 0;
  const [recovering, setRecovering] = useState(false);
  const [recoverMsg, setRecoverMsg] = useState<string | null>(null);

  const recover = async () => {
    setRecovering(true);
    setRecoverMsg(null);
    const stored = await recoverSavedAgenda();
    setRecovering(false);
    if (stored && hasUserData(stored)) {
      dispatch({ type: "replace", state: mergeStates(state, stored) });
      setRecoverMsg(
        stored.clients.length === 1
          ? "1 cliente de volta na agenda."
          : `${stored.clients.length} clientes de volta na agenda.`,
      );
      return;
    }
    setRecoverMsg("Não achei um cadastro anterior neste celular.");
  };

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
          <p className="kicker">Sua agenda</p>
          <h2 className="serif" style={{ margin: "6px 0 8px" }}>
            Seus clientes ficam neste celular
          </h2>
          <p className="muted">
            Pode instalar o atalho e usar o app normalmente. O cadastro não some na ativação.
            Se a lista abriu vazia, toque abaixo — a gente procura o que já estava salvo aqui.
          </p>
          {recoverMsg ? <p style={{ marginTop: 10 }}>{recoverMsg}</p> : null}
          <div className="actions" style={{ marginTop: 12 }}>
            <button className="btn primary" type="button" onClick={() => void recover()} disabled={recovering}>
              {recovering ? "Procurando…" : "Trazer meus clientes de volta"}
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
