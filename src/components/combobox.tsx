"use client";

import { useId, useRef, useState } from "react";

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

/**
 * Campo de texto com sugestões: filtra a lista à medida que se escreve e tem uma seta
 * que abre a lista toda. Também aceita um nome novo (cria-se ao guardar).
 */
export function Combobox({
  name,
  value,
  onChange,
  options,
  placeholder,
  required,
  emptyHint,
}: {
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  required?: boolean;
  emptyHint?: string;
}) {
  const [open, setOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const q = norm(value);
  const filtered = showAll || !q ? options : options.filter((o) => norm(o).includes(q));
  const exact = options.some((o) => norm(o) === q);
  const visible = filtered.slice(0, 50);

  function pick(option: string) {
    onChange(option);
    setOpen(false);
    setShowAll(false);
    setActive(-1);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setOpen(true);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, visible.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && open && active >= 0 && visible[active]) {
      e.preventDefault();
      pick(visible[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className="relative">
      <input
        ref={inputRef}
        name={name}
        value={value}
        required={required}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        className="input w-full pr-11"
        onChange={(e) => {
          onChange(e.target.value);
          setShowAll(false);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={onKeyDown}
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label={open ? "Fechar lista" : "Ver todas as opções"}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-zinc-500"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          const next = !(open && showAll);
          setShowAll(next);
          setOpen(next);
          if (next) inputRef.current?.focus();
        }}
      >
        <svg viewBox="0 0 24 24" className={`h-5 w-5 transition-transform ${open && showAll ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (visible.length > 0 || (q && !exact) || (emptyHint && !options.length)) && (
        <ul
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-30 mt-1 max-h-64 overflow-auto rounded-lg bg-card py-1 shadow-lg ring-1 ring-black/10 dark:ring-white/15"
        >
          {visible.map((o, i) => (
            <li key={o} role="option" aria-selected={i === active}>
              <button
                type="button"
                className={`block w-full px-3 py-2.5 text-left ${i === active ? "bg-black/5 dark:bg-white/10" : ""} ${norm(o) === q ? "font-semibold" : ""}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(o)}
              >
                {o}
              </button>
            </li>
          ))}
          {q && !exact && (
            <li className="border-t border-black/5 px-3 py-2 text-sm text-zinc-500 dark:border-white/10">
              Novo: <strong className="text-ink">{value.trim()}</strong> (é criado ao guardar)
            </li>
          )}
          {!options.length && emptyHint && !q && <li className="px-3 py-2 text-sm text-zinc-500">{emptyHint}</li>}
        </ul>
      )}
    </div>
  );
}
