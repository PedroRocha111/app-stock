/**
 * Ecrã de abertura da app instalada. Continua o ecrã do sistema (fundo preto + logótipo)
 * com uma pequena animação: o logótipo desenha-se, aparece "Stock Builder" e tudo desvanece.
 * Só aparece na app instalada, sempre que a app abre do zero (no máximo uma vez a cada 5 minutos); no navegador não aparece.
 * Feito em HTML + CSS (sem esperar pelo React), para não haver um "salto" ao abrir.
 */
const ARM = "M10,178 L160,178 C184,178 194,162 190,138 L178,66 C182,42 170,22 146,20 C124,18 110,30 112,46 C113,56 120,62 130,64 L142,108 C138,80 120,62 96,64 C68,66 50,90 42,114 C34,120 20,124 10,126 Z";

const SHOW = `(function(){try{var d=document.documentElement;var s=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;var n=Date.now(),l=+localStorage.getItem('sb-splash')||0;if(!s||n-l<300000)return;localStorage.setItem('sb-splash',String(n));d.classList.add('sb-splash');setTimeout(function(){d.classList.remove('sb-splash')},2000)}catch(e){}})();`;

export function Splash() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SHOW }} />
      <div id="sb-splash" aria-hidden>
        <svg viewBox="0 0 200 200" className="sb-mark">
          <defs>
            <clipPath id="sbs-arm"><path d={ARM} /></clipPath>
            <clipPath id="sbs-left"><rect x="0" y="0" width="100" height="200" /></clipPath>
          </defs>
          <path className="sb-fill" d={ARM} fill="currentColor" clipPath="url(#sbs-left)" />
          <g clipPath="url(#sbs-arm)" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
            <path className="sb-trace" pathLength={1} d="M100,150 H138 V118 H168 M100,170 H158 V140 M100,96 H122 V70 H158 M132,44 H160" />
          </g>
          <g className="sb-dots" clipPath="url(#sbs-arm)" fill="currentColor">
            <circle cx="168" cy="118" r="7" /><circle cx="158" cy="140" r="7" /><circle cx="158" cy="70" r="7" /><circle cx="160" cy="44" r="7" /><circle cx="122" cy="96" r="5" />
          </g>
          <path className="sb-outline" pathLength={1} d={ARM} fill="none" stroke="currentColor" strokeWidth="7" strokeLinejoin="round" />
        </svg>
        <div className="sb-word">
          <span className="sb-stock">STOCK</span>
          <span className="sb-builder">BUILDER</span>
        </div>
        <p className="sb-tag">O teu stock, ao pormenor.</p>
      </div>
    </>
  );
}
