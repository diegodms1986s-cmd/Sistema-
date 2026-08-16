import { useState, type FormEvent } from "react";
import { formatBRL } from "../lib/dates";
import { Empty } from "../components/Shell";
import { useSafeDispatch, useStore } from "../state";

export function ServicesPage() {
  const { state } = useStore();
  const dispatch = useSafeDispatch();
  const [name, setName] = useState("");
  const [duration, setDuration] = useState("30");
  const [price, setPrice] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const priceCents = Math.round(Number(price.replace(",", ".")) * 100);
    const message = dispatch({
      type: "saveService",
      service: {
        name,
        durationMinutes: Number(duration),
        priceCents: Number.isFinite(priceCents) ? priceCents : 0,
        active: true,
      },
    });
    if (message) {
      setError(message);
      return;
    }
    setName("");
    setDuration("30");
    setPrice("");
    setError(null);
  };

  return (
    <>
      <h1 className="page-title">Serviços</h1>
      <form className="form card" onSubmit={onSubmit} style={{ marginBottom: 14 }}>
        {error ? <div className="error">{error}</div> : null}
        <label>
          Nome
          <input value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
        <label>
          Duração (minutos)
          <input
            type="number"
            min={5}
            step={5}
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
          />
        </label>
        <label>
          Preço (R$)
          <input
            inputMode="decimal"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            placeholder="0,00"
          />
        </label>
        <button className="btn primary" type="submit">
          Adicionar serviço
        </button>
      </form>
      {state.services.length === 0 ? (
        <Empty title="Nenhum serviço" text="Ex.: corte, consulta, visita técnica." />
      ) : (
        <div className="list">
          {state.services.map((service) => (
            <div key={service.id} className="card client-card">
              <div>
                <h3 style={{ margin: 0 }}>{service.name}</h3>
                <p className="muted" style={{ margin: "4px 0 0" }}>
                  {service.durationMinutes} min · {formatBRL(service.priceCents)}
                </p>
              </div>
              <button
                className="btn ghost"
                type="button"
                onClick={() => dispatch({ type: "removeService", id: service.id })}
              >
                Remover
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
