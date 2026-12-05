/** Logótipo Stock Builder: braço metade real (sólido), metade digital (circuito). Usa currentColor. */
const ARM = "M10,178 L160,178 C184,178 194,162 190,138 L178,66 C182,42 170,22 146,20 C124,18 110,30 112,46 C113,56 120,62 130,64 L142,108 C138,80 120,62 96,64 C68,66 50,90 42,114 C34,120 20,124 10,126 Z";

export function LogoMark({ className = "h-8 w-8", title = "Stock Builder" }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={title}>
      <defs>
        <clipPath id="sb-arm"><path d={ARM} /></clipPath>
        <clipPath id="sb-left"><rect x="0" y="0" width="100" height="200" /></clipPath>
      </defs>
      <path d={ARM} fill="currentColor" clipPath="url(#sb-left)" />
      <g clipPath="url(#sb-arm)" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M100,150 H138 V118 H168 M100,170 H158 V140 M100,96 H122 V70 H158 M132,44 H160" />
      </g>
      <g clipPath="url(#sb-arm)" fill="currentColor">
        <circle cx="168" cy="118" r="7" /><circle cx="158" cy="140" r="7" /><circle cx="158" cy="70" r="7" /><circle cx="160" cy="44" r="7" /><circle cx="122" cy="96" r="5" />
      </g>
      <path d={ARM} fill="none" stroke="currentColor" strokeWidth="7" strokeLinejoin="round" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex flex-col leading-none ${className}`}>
      <span className="font-sans text-[1.05em] font-black tracking-wide">STOCK</span>
      <span className="font-mono text-[0.72em] font-bold tracking-[0.32em]">BUILDER</span>
    </span>
  );
}
