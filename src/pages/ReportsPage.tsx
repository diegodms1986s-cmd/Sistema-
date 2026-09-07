import { formatBRL } from "../lib/dates";
import { countByStatus, monthRevenueCents } from "../lib/reports";
import { STATUS_LABEL } from "../types";
import { useStore } from "../state";

export function ReportsPage() {
  const { state } = useStore();
  const month = new Date();
  const revenue = monthRevenueCents(state, month);
  const counts = countByStatus(state, month);

  return (
    <>
      <h1 className="page-title">Relatórios</h1>
      <div className="card stat" style={{ marginBottom: 12 }}>
        <span>Faturamento do mês (concluídos)</span>
        <strong>{formatBRL(revenue)}</strong>
      </div>
      <div className="list">
        {(Object.keys(counts) as Array<keyof typeof counts>).map((status) => (
          <div key={status} className="card client-card">
            <span className={`chip ${status}`}>{STATUS_LABEL[status]}</span>
            <strong>{counts[status]}</strong>
          </div>
        ))}
      </div>
    </>
  );
}
