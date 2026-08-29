import { useEffect, useState, type FormEvent } from "react";
import { WEEKDAY_LABELS } from "../types";
import { useSafeDispatch, useStore } from "../state";

export function CompanyPage() {
  const { state } = useStore();
  const dispatch = useSafeDispatch();
  const [company, setCompany] = useState(state.company);
  const [proName, setProName] = useState("");
  const [saved, setSaved] = useState(false);
  const [proError, setProError] = useState<string | null>(null);

  useEffect(() => {
    setCompany(state.company);
  }, [state.company]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    dispatch({ type: "updateCompany", company });
    setSaved(true);
  };

  const toggleDay = (day: number) => {
    const workDays = company.workDays.includes(day)
      ? company.workDays.filter((item) => item !== day)
      : [...company.workDays, day].sort();
    setSaved(false);
    setCompany({ ...company, workDays });
  };

  return (
    <>
      <h1 className="page-title">Empresa</h1>
      <form className="form card" onSubmit={onSubmit}>
        <label>
          Nome da empresa
          <input
            value={company.name}
            onChange={(event) => {
              setSaved(false);
              setCompany({ ...company, name: event.target.value });
            }}
          />
        </label>
        <label>
          Telefone
          <input
            value={company.phone}
            onChange={(event) => setCompany({ ...company, phone: event.target.value })}
          />
        </label>
        <label>
          Endereço
          <input
            value={company.address}
            onChange={(event) => setCompany({ ...company, address: event.target.value })}
          />
        </label>
        <div className="row">
          <label style={{ flex: 1 }}>
            Abre
            <input
              type="time"
              value={company.openTime}
              onChange={(event) => setCompany({ ...company, openTime: event.target.value })}
            />
          </label>
          <label style={{ flex: 1 }}>
            Fecha
            <input
              type="time"
              value={company.closeTime}
              onChange={(event) => setCompany({ ...company, closeTime: event.target.value })}
            />
          </label>
        </div>
        <div>
          <p className="kicker">Dias de atendimento</p>
          <div className="actions" style={{ marginTop: 8 }}>
            {WEEKDAY_LABELS.map((label, index) => (
              <button
                key={label}
                type="button"
                className={`btn ${company.workDays.includes(index) ? "primary" : "ghost"}`}
                onClick={() => toggleDay(index)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <button className="btn primary" type="submit">
          Salvar empresa
        </button>
        {saved ? <p className="muted">Dados da empresa atualizados.</p> : null}
      </form>

      <h2 className="serif">Profissionais</h2>
      <div className="list">
        {state.professionals.map((professional) => (
          <div key={professional.id} className="card client-card">
            <div>
              <span className="dot" style={{ background: professional.color, marginRight: 8 }} />
              <strong>{professional.name}</strong>
            </div>
            {state.professionals.length > 1 ? (
              <button
                className="btn ghost"
                type="button"
                onClick={() => dispatch({ type: "removeProfessional", id: professional.id })}
              >
                Remover
              </button>
            ) : null}
          </div>
        ))}
      </div>
      <form
        className="form card"
        style={{ marginTop: 12 }}
        onSubmit={(event) => {
          event.preventDefault();
          const message = dispatch({
            type: "saveProfessional",
            professional: { name: proName, color: "#c45c26", active: true },
          });
          if (message) {
            setProError(message);
            return;
          }
          setProError(null);
          setProName("");
        }}
      >
        {proError ? <div className="error">{proError}</div> : null}
        <label>
          Novo profissional
          <input value={proName} onChange={(event) => setProName(event.target.value)} />
        </label>
        <button className="btn ghost" type="submit">
          Adicionar
        </button>
      </form>
    </>
  );
}
