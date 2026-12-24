"use client";

import Link from "next/link";
import { startTransition, useActionState, useMemo, useRef, useState } from "react";
import { saveItem } from "@/app/actions";
import { Combobox } from "@/components/combobox";
import { shrink } from "@/components/catalog/entity-header";
import { today } from "@/lib/format";
import { STATE_HINTS, STATE_LABELS, STATES, type Catalog, type ItemOverview, type ItemState } from "@/lib/types";

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export function ItemForm({ catalog, item, photoUrl }: { catalog: Catalog; item?: ItemOverview; photoUrl?: string | null }) {
  const [state, action, pending] = useActionState(saveItem, undefined);
  const [brand, setBrand] = useState(item?.brand_name ?? "");
  const [model, setModel] = useState(item?.model_name ?? "");
  const [category, setCategory] = useState(item?.category_name ?? "");
  const [variant, setVariant] = useState(item?.variant_name ?? "");
  const [itemState, setItemState] = useState<ItemState>(item?.state ?? "bom");
  const [preview, setPreview] = useState<string | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const photoFile = useRef<File | null>(null);
  const shownPhoto = preview ?? (removePhoto ? null : photoUrl ?? null);

  function onPickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    photoFile.current = file;
    setPreview(URL.createObjectURL(file));
    setRemovePhoto(false);
  }

  function clearPhoto() {
    photoFile.current = null;
    setPreview(null);
    setRemovePhoto(true);
  }

  // Reduz a foto no telemóvel antes de enviar (mais rápido e dentro do limite de tamanho).
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const file = photoFile.current;
    if (file && file.size > 0) {
      setPreparing(true);
      fd.set("photo", await shrink(file));
      setPreparing(false);
    } else {
      fd.delete("photo");
    }
    startTransition(() => action(fd));
  }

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
    <form onSubmit={onSubmit} className="space-y-5">
      {item && <input type="hidden" name="id" value={item.id} />}

      <section className="card space-y-3">
        <h2 className="font-semibold">Foto</h2>
        {/* Câmara: abre logo a câmara do telemóvel. Galeria: escolhe uma foto que já tens. */}
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onPickPhoto} />
        <input ref={galleryRef} type="file" accept="image/*" className="hidden" onChange={onPickPhoto} />
        <input type="hidden" name="remove_photo" value={removePhoto ? "1" : ""} />
        {shownPhoto && (
          // eslint-disable-next-line @next/next/no-img-element -- pré-visualização local ou link temporário
          <img src={shownPhoto} alt="" className="aspect-[4/3] w-full rounded-lg object-cover ring-1 ring-black/10" />
        )}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => cameraRef.current?.click()}
            className={`flex flex-col items-center justify-center gap-1 rounded-lg text-sm font-medium ${
              shownPhoto ? "btn-secondary" : "h-24 border-2 border-dashed border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
            {shownPhoto ? "Tirar outra" : "Tirar foto"}
          </button>
          <button
            type="button"
            onClick={() => galleryRef.current?.click()}
            className={`flex flex-col items-center justify-center gap-1 rounded-lg text-sm font-medium ${
              shownPhoto ? "btn-secondary" : "h-24 border-2 border-dashed border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <circle cx="9" cy="10" r="1.8" />
              <path d="M21 16l-5-5-8 9" />
            </svg>
            {shownPhoto ? "Outra da galeria" : "Escolher da galeria"}
          </button>
        </div>
        {shownPhoto && (
          <button type="button" onClick={clearPhoto} className="w-full text-sm text-rose-600 underline">
            Remover foto
          </button>
        )}
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">O que é?</h2>
        <div className="field">
          <span>Marca *</span>
          <Combobox
            name="brand"
            required
            value={brand}
            onChange={setBrand}
            options={catalog.brands.map((b) => b.name)}
            placeholder="ex: Osprey"
            emptyHint="Ainda não tens marcas. Escreve a primeira."
          />
        </div>
        <div className="field">
          <span>Modelo *</span>
          <Combobox
            name="model"
            required
            value={model}
            onChange={onModelChange}
            options={modelsForBrand.map((m) => m.name)}
            placeholder="ex: Atmos AG 50"
            emptyHint={brandId ? "Esta marca ainda não tem modelos." : "Escolhe primeiro a marca para ver os modelos."}
          />
        </div>
        <div className="field">
          <span>Variante <span className="font-normal text-zinc-500">(tamanho, cor, capacidade…)</span></span>
          <Combobox
            name="variant"
            value={variant}
            onChange={setVariant}
            options={variantsForModel.map((v) => v.name)}
            placeholder="ex: 50L Azul"
          />
        </div>
        <div className="field">
          <span>Categoria</span>
          <Combobox
            name="category"
            value={category}
            onChange={setCategory}
            options={catalog.categories.map((c) => c.name)}
            placeholder="ex: Mochilas"
          />
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">Estado</h2>
        <input type="hidden" name="state" value={itemState} />
        <div className="grid gap-2" role="radiogroup" aria-label="Estado">
          {STATES.map((s) => (
            <button
              type="button"
              key={s}
              role="radio"
              aria-checked={itemState === s}
              onClick={() => setItemState(s)}
              className={`flex flex-col items-start gap-0.5 rounded-lg px-4 py-2.5 text-left transition ${
                itemState === s ? "bg-ink text-paper" : "bg-zinc-100 dark:bg-zinc-800"
              }`}
            >
              <span className="font-semibold">{STATE_LABELS[s]}</span>
              <span className={`text-xs ${itemState === s ? "opacity-70" : "text-zinc-500"}`}>{STATE_HINTS[s]}</span>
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
              max={item?.sale_date ?? today()}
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
                <span className="chip bg-zinc-100 font-normal peer-checked:bg-ink peer-checked:text-paper dark:bg-zinc-800">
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
        <button className="btn-primary flex-[2]" disabled={pending || preparing}>
          {pending || preparing ? "A guardar…" : item ? "Guardar alterações" : "Adicionar ao stock"}
        </button>
      </div>
    </form>
  );
}
