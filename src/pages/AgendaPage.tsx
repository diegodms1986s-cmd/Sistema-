import { useMemo, useState } from "react";
import { addDays } from "date-fns";
import { AppointmentItem } from "../components/AppointmentItem";
import { Empty, Fab } from "../components/Shell";
import { WeekStrip } from "../components/WeekStrip";
import { formatDateLong } from "../lib/dates";
import { appointmentsOnDay } from "../lib/selectors";
import { useStore } from "../state";

export function AgendaPage() {
  const { state } = useStore();
  const [day, setDay] = useState(() => new Date());
  const items = useMemo(() => appointmentsOnDay(state, day), [state, day]);

  return (
    <>
      <div className="row">
        <h1 className="page-title">Agenda</h1>
        <div className="actions">
          <button className="btn ghost" type="button" onClick={() => setDay(addDays(day, -7))}>
            ←
          </button>
          <button className="btn ghost" type="button" onClick={() => setDay(new Date())}>
            Hoje
          </button>
          <button className="btn ghost" type="button" onClick={() => setDay(addDays(day, 7))}>
            →
          </button>
        </div>
      </div>
      <WeekStrip selected={day} onSelect={setDay} />
      <p className="muted" style={{ textTransform: "capitalize", margin: "14px 0" }}>
        {formatDateLong(day)}
      </p>
      {items.length === 0 ? (
        <Empty title="Sem horários" text="Nada marcado neste dia." />
      ) : (
        <div className="list">
          {items.map((appointment) => (
            <AppointmentItem key={appointment.id} appointment={appointment} />
          ))}
        </div>
      )}
      <Fab to="/agenda/novo" />
    </>
  );
}
