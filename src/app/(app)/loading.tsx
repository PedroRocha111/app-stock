/** Aparece logo ao tocar num botão ou separador, enquanto a página seguinte carrega. */
export default function Loading() {
  return (
    <div className="animate-pulse space-y-4 pt-2" aria-busy="true" aria-label="A carregar">
      <div className="h-8 w-2/3 rounded-lg bg-black/10 dark:bg-white/10" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-20 rounded-lg bg-black/10 dark:bg-white/10" />
        <div className="h-20 rounded-lg bg-black/10 dark:bg-white/10" />
      </div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-20 rounded-lg bg-black/10 dark:bg-white/10" />
      ))}
    </div>
  );
}
