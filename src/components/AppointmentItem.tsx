import { Link } from "react-router-dom";
import type { Appointment } from "../types";
import { STATUS_LABEL } from "../types";
import { formatTime } from "../lib/dates";
import { clientById, professionalById, serviceById } from "../lib/selectors";
import { useStore } from "../state";

export function StatusChip({ status }: { status: Appointment["status"] }) {
  return <span className={`chip ${status}`}>{STATUS_LABEL[status]}</span>;
}

export function AppointmentItem({ appointment }: { appointment: Appointment }) {
  const { state } = useStore();
  const client = clientById(state, appointment.clientId);
  const service = serviceById(state, appointment.serviceId);
  const professional = professionalById(state, appointment.professionalId);

  return (
    <Link className="item" to={`/agenda/${appointment.id}`}>
      <time>{formatTime(appointment.start)}</time>
      <div>
        <h3>{client?.name ?? "Cliente removido"}</h3>
        <p>
          {service?.name ?? "Serviço"} · {professional?.name ?? "Profissional"}
        </p>
      </div>
      <StatusChip status={appointment.status} />
    </Link>
  );
}
