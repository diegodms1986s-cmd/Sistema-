import { useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { formatPhoneBR } from "../lib/phone";
import { useSafeDispatch, useStore } from "../state";

export function ClientFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state } = useStore();
  const dispatch = useSafeDispatch();
  const existing = state.clients.find((item) => item.id === id);

  const [name, setName] = useState(existing?.name ?? "");
  const [phone, setPhone] = useState(existing?.phone ?? "");
  const [email, setEmail] = useState(existing?.email ?? "");
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const message = dispatch({
      type: "saveClient",
      client: { id: existing?.id, name, phone, email, notes },
    });
    if (message) {
      setError(message);
      return;
    }
    navigate("/clientes");
  };

  return (
    <>
      <h1 className="page-title">{existing ? "Editar cliente" : "Novo cliente"}</h1>
      <form className="form card" onSubmit={onSubmit}>
        {error ? <div className="error">{error}</div> : null}
        <label>
          Nome
          <input value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
        <label>
          Telefone
          <input
            value={formatPhoneBR(phone)}
            onChange={(event) => setPhone(event.target.value.replace(/\D/g, ""))}
            inputMode="tel"
            placeholder="(11) 99999-0000"
          />
        </label>
        <label>
          E-mail
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label>
          Observações
          <textarea value={notes} onChange={(event) => setNotes(event.target.value)} />
        </label>
        <button className="btn primary" type="submit">
          Salvar
        </button>
      </form>
    </>
  );
}
