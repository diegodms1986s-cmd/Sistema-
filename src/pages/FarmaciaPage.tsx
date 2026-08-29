import { useEffect, useMemo, useState, type FormEvent } from "react";
import { FastImage } from "../components/FastImage";
import { Empty } from "../components/Shell";
import { formatBRL } from "../lib/dates";
import { compressCover, isThumbnailCover, needsCoverShrink, shrinkStoredCovers } from "../lib/images";
import { useSafeDispatch, useStore } from "../state";
import type { Product, ProductShelf } from "../types";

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
  const [info, setInfo] = useState<string | null>(null);

  const products = state.products ?? [];
  const visible = useMemo(
    () => (filter === "todos" ? products : products.filter((item) => item.shelf === filter)),
    [filter, products],
  );

  const applyShrink = async (current = state) => {
    const result = await shrinkStoredCovers(current);
    if (result.changed) {
      dispatch({ type: "replace", state: result.state });
      setInfo(
        result.changed === 1
          ? "1 capa antiga virou miniatura."
          : `${result.changed} capas antigas viraram miniatura.`,
      );
    }
    return result;
  };

  useEffect(() => {
    void applyShrink();
    // Só na entrada da tela: capas já salvas e grandes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onCover = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      setCover(await compressCover(file));
      setInfo("Capa nova já está em miniatura.");
    } catch (err) {
      setCover("");
      setError(err instanceof Error ? err.message : "Não deu para reduzir a capa.");
    } finally {
      setBusy(false);
    }
  };

  const replaceCover = async (product: Product, file?: File) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const nextCover = await compressCover(file);
      const message = safeDispatch({
        type: "saveProduct",
        product: { ...product, cover: nextCover },
      });
      if (message) {
        setError(message);
        return;
      }
      setInfo(`Capa de ${product.name} virou miniatura.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não deu para reduzir essa capa.");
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
    if (cover) setInfo("Produto salvo com capa em miniatura.");
  };

  return (
    <>
      <h1 className="page-title">Farmácia</h1>
      <p className="muted" style={{ marginTop: -6 }}>
        Tirar a foto não vira miniatura. Troque a capa no produto certo — ela é reduzida na hora.
      </p>
      <div className="actions" style={{ margin: "12px 0 14px" }}>
        <button
          type="button"
          className="btn ghost"
          disabled={busy}
          onClick={() => {
            setBusy(true);
            setError(null);
            void applyShrink().then((result) => {
              setBusy(false);
              if (!result.changed) setInfo("Nenhuma capa grande restante.");
            });
          }}
        >
          {busy ? "Reduzindo capas…" : "Otimizar capas antigas"}
        </button>
      </div>
      {info ? <p style={{ marginTop: 0 }}>{info}</p> : null}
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
              <div className="cover-wrap">
                <FastImage src={product.cover} alt={product.name} />
                {product.cover ? (
                  <span className={`chip ${isThumbnailCover(product.cover) ? "concluido" : "faltou"}`}>
                    {isThumbnailCover(product.cover) ? "Miniatura" : "Capa grande"}
                  </span>
                ) : null}
              </div>
              <div>
                <h3 style={{ margin: 0 }}>{product.name}</h3>
                <p className="muted" style={{ margin: "4px 0 0" }}>
                  {product.shelf === "farmacia" ? "Farmácia" : "Geral"} · {formatBRL(product.priceCents)}
                </p>
              </div>
              <label className="btn ghost" style={{ cursor: "pointer" }}>
                Trocar capa
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    void replaceCover(product, file);
                  }}
                />
              </label>
              <button
                className="btn ghost"
                type="button"
                onClick={() =>
                  safeDispatch({ type: "saveProduct", product: { ...product, cover: "" } })
                }
              >
                Tirar capa
              </button>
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
