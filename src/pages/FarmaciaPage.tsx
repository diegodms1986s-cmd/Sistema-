import { useMemo, useState, type FormEvent } from "react";
import { FastImage } from "../components/FastImage";
import { Empty } from "../components/Shell";
import { formatBRL } from "../lib/dates";
import { compressCover, shrinkStoredCovers } from "../lib/images";
import { useSafeDispatch, useStore } from "../state";
import type { ProductShelf } from "../types";

type ShelfFilter = "todos" | ProductShelf;

export function FarmaciaPage() {
  const { state, dispatch } = useStore();
  const safeDispatch = useSafeDispatch();
  const [filter, setFilter] = useState<ShelfFilter>("todos");
  const [name, setName] = useState("");
  const [shelf, setShelf] = useState<ProductShelf>("farmacia");
  const [price, setPrice] = useState("");
  const [cover, setCover] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const products = state.products ?? [];
  const visible = useMemo(
    () => (filter === "todos" ? products : products.filter((item) => item.shelf === filter)),
    [filter, products],
  );

  const onCover = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      setCover(await compressCover(file));
    } catch (err) {
      setCover("");
      setError(err instanceof Error ? err.message : "Não deu para reduzir a capa.");
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const priceCents = Math.round(Number(price.replace(",", ".")) * 100);
    const message = safeDispatch({
      type: "saveProduct",
      product: {
        name,
        shelf,
        priceCents: Number.isFinite(priceCents) ? priceCents : 0,
        cover,
      },
    });
    if (message) {
      setError(message);
      return;
    }
    setName("");
    setPrice("");
    setCover("");
    setError(null);
  };

  return (
    <>
      <h1 className="page-title">Farmácia</h1>
      <p className="muted" style={{ marginTop: -6 }}>
        Capas novas já entram em miniatura. Capas antigas e grandes são reduzidas ao abrir esta tela
        ou no botão abaixo — o produto não é apagado.
      </p>
      <div className="actions" style={{ margin: "12px 0 14px" }}>
        <button
          type="button"
          className="btn ghost"
          disabled={busy}
          onClick={() => {
            setBusy(true);
            setError(null);
            void shrinkStoredCovers(state).then((result) => {
              setBusy(false);
              if (!result.changed) {
                setError(null);
                return;
              }
              dispatch({ type: "replace", state: result.state });
            });
          }}
        >
          {busy ? "Reduzindo capas antigas…" : "Otimizar capas antigas"}
        </button>
      </div>
      <div className="actions" style={{ marginBottom: 14 }}>
        <button
          type="button"
          className={`btn ${filter === "todos" ? "primary" : "ghost"}`}
          onClick={() => setFilter("todos")}
        >
          Todos
        </button>
        <button
          type="button"
          className={`btn ${filter === "farmacia" ? "primary" : "ghost"}`}
          onClick={() => setFilter("farmacia")}
        >
          Farmácia
        </button>
      </div>

      {visible.length === 0 ? (
        <Empty title="Nenhum produto" text="Cadastre com uma capa leve. A foto grande é reduzida antes de salvar." />
      ) : (
        <div className="product-grid">
          {visible.map((product) => (
            <article key={product.id} className="card product-card">
              <FastImage src={product.cover} alt={product.name} />
              <div>
                <h3 style={{ margin: 0 }}>{product.name}</h3>
                <p className="muted" style={{ margin: "4px 0 0" }}>
                  {product.shelf === "farmacia" ? "Farmácia" : "Geral"} · {formatBRL(product.priceCents)}
                </p>
              </div>
              <button
                className="btn ghost"
                type="button"
                onClick={() => safeDispatch({ type: "removeProduct", id: product.id })}
              >
                Remover
              </button>
            </article>
          ))}
        </div>
      )}

      <form className="form card" style={{ marginTop: 16 }} onSubmit={onSubmit}>
        <p className="kicker">Novo produto</p>
        {error ? <div className="error">{error}</div> : null}
        <label>
          Nome
          <input value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
        <label>
          Prateleira
          <select value={shelf} onChange={(event) => setShelf(event.target.value as ProductShelf)}>
            <option value="farmacia">Farmácia</option>
            <option value="geral">Geral (aparece em Todos)</option>
          </select>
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
        <label>
          Capa
          <input
            type="file"
            accept="image/*"
            onChange={(event) => void onCover(event.target.files?.[0])}
          />
        </label>
        {cover ? <FastImage src={cover} alt="Prévia da capa" /> : null}
        <button className="btn primary" type="submit" disabled={busy}>
          {busy ? "Reduzindo capa…" : "Salvar produto"}
        </button>
      </form>
    </>
  );
}
