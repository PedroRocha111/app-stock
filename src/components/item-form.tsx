"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import { saveItem } from "@/app/actions";
import { today } from "@/lib/format";
import {
  CONDITION_LABELS,
  STATE_LABELS,
  type Catalog,
  type ItemCondition,
  type ItemOverview,
  type ItemState,
} from "@/lib/types";

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export function ItemForm({ catalog, item }: { catalog: Catalog; item?: ItemOverview }) {
  const [state, action, pending] = useActionState(saveItem, undefined);
  const [brand, setBrand] = useState(item?.brand_name ?? "");
  const [model, setModel] = useState(item?.model_name ?? "");
  const [category, setCategory] = useState(item?.category_name ?? "");
  const [condition, setCondition] = useState<ItemCondition>(item?.condition ?? "segunda_mao");
  const [itemState, setItemState] = useState<ItemState>(item?.state ?? "usado");

  // Sugestões: só modelos da marca escrita, só variantes do modelo escrito.
  const brandId = catalog.brands.find((b) => same(b.name, brand))?.id;
  const modelsForBrand = useMemo(
    () => (brandId ? catalog.models.filter((m) => m.brand_id === brandId) : []),
    [brandId, catalog.models],
  );
  const modelMatch = modelsForBrand.find((m) => same(m.name, model));
  const variantsForModel = modelMatch ? catalog.variants.filter((v) => v.model_id === modelMatch.id) : [];

  function onModelChange(value: string) {
    setModel(value);
    // Se o modelo já existe e tem categoria, preenche-a automaticamente.
    const m = modelsForBrand.find((x) => same(x.name, value));
    if (m?.category_id && !category) {
      const c = catalog.categories.find((x) => x.id === m.category_id);
      if (c) setCategory(c.name);
    }
  }

  return (
    <form action={action} className="space-y-5">
      {item && <input type="hidden" name="id" value={item.id} />}

      <section className="card space-y-3">
        <h2 className="font-semibold">O que é?</h2>
        <label className="field">
          <span>Marca *</span>
          <input
            name="brand"
            list="brands"
            required
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="ex: Osprey"
            autoComplete="off"
            className="input"
          />
          <datalist id="brands">
            {catalog.brands.map((b) => (
              <option key={b.id} value={b.name} />
            ))}
          </datalist>
        </label>
        <label className="field">
          <span>Modelo *</span>
          <input
            name="model"
            list="models"
            required
            value={model}
            onChange={(e) => onModelChange(e.target.value)}
            placeholder="ex: Atmos AG 50"
            autoComplete="off"
            className="input"
          />
          <datalist id="models">
            {modelsForBrand.map((m) => (
              <option key={m.id} value={m.name} />
            ))}
          </datalist>
        </label>
        <label className="field">
          <span>Variante <span className="font-normal text-zinc-500">(tamanho, cor, capacidade…)</span></span>
          <input
            name="variant"
            list="variants"
            defaultValue={item?.variant_name ?? ""}
            placeholder="ex: 50L Azul"
            autoComplete="off"
            className="input"
          />
          <datalist id="variants">
            {variantsForModel.map((v) => (
              <option key={v.id} value={v.name} />
            ))}
          </datalist>
        </label>
        <label className="field">
          <span>Categoria</span>
          <input
            name="category"
            list="categories"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="ex: Mochilas"
            autoComplete="off"
            className="input"
          />
          <datalist id="categories">
            {catalog.categories.map((c) => (
              <option key={c.id} value={c.name} />
            ))}
          </datalist>
        </label>
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">Condição e estado</h2>
        <input type="hidden" name="condition" value={condition} />
        <p className="text-sm font-medium">Condição</p>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(CONDITION_LABELS) as ItemCondition[]).map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => setCondition(c)}
              className={`btn ${condition === c ? "bg-emerald-600 text-white" : "bg-zinc-100 dark:bg-zinc-800"}`}
            >
              {CONDITION_LABELS[c]}
            </button>
          ))}
        </div>
        <input type="hidden" name="state" value={itemState} />
        <p className="text-sm font-medium">Estado</p>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(STATE_LABELS) as ItemState[]).map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => setItemState(s)}
              className={`btn ${itemState === s ? "bg-emerald-600 text-white" : "bg-zinc-100 dark:bg-zinc-800"}`}
            >
              {STATE_LABELS[s]}
            </button>
          ))}
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">Compra</h2>
        <div className="grid grid-cols-2 gap-3">
          <label className="field">
            <span>Preço de compra (€) *</span>
            <input
              name="purchase_price"
              inputMode="decimal"
              required
              defaultValue={item ? String(item.purchase_price).replace(".", ",") : ""}
              placeholder="0,00"
              className="input"
            />
          </label>
          <label className="field">
            <span>Data *</span>
            <input
              name="purchase_date"
              type="date"
              required
              defaultValue={item?.purchase_date ?? today()}
              className="input"
            />
          </label>
        </div>
        <label className="field">
          <span>Onde compraste</span>
          <select name="purchase_platform_id" defaultValue={item?.purchase_platform_id ?? ""} className="input">
            <option value="">—</option>
            {catalog.platforms.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">Venda</h2>
        <label className="field">
          <span>Preço anunciado (€)</span>
          <input
            name="asking_price"
            inputMode="decimal"
            defaultValue={item?.asking_price != null ? String(item.asking_price).replace(".", ",") : ""}
            placeholder="opcional"
            className="input"
          />
        </label>
        <fieldset className="field">
          <span>Anunciado em</span>
          <div className="flex flex-wrap gap-2">
            {catalog.platforms.map((p) => (
              <label key={p.id} className="cursor-pointer">
                <input
                  type="checkbox"
                  name="listed"
                  value={p.id}
                  defaultChecked={item?.listed_platform_ids.includes(p.id)}
                  className="peer sr-only"
                />
                <span className="chip bg-zinc-100 font-normal peer-checked:bg-sky-600 peer-checked:text-white dark:bg-zinc-800">
                  {p.name}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="field">
          <span>Notas</span>
          <textarea name="notes" rows={2} defaultValue={item?.notes ?? ""} className="input" />
        </label>
      </section>

      {state?.error && <p className="alert-error">{state.error}</p>}

      <div className="sticky bottom-24 z-10 flex gap-2">
        <Link href={item ? `/items/${item.id}` : "/"} className="btn-secondary flex-1">
          Cancelar
        </Link>
        <button className="btn-primary flex-[2]" disabled={pending}>
          {pending ? "A guardar…" : item ? "Guardar alterações" : "Adicionar ao stock"}
        </button>
      </div>
    </form>
  );
}
