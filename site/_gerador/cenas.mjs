// Ilustrações animadas do topo de cada página de setor (SVG + classes animadas em assets/setor.css).

const dente = (cx, cy, r1, r2, n) => {
  const p = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n, r = i % 2 ? r2 : r1;
    p.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return p.join(" ");
};

export const cenas = {
  construcao: `<svg viewBox="0 0 420 320" role="img" aria-label="Grua a levar uma palete de tijolos para um prédio em obra">
  <defs><clipPath id="cabo"><rect x="0" y="60" width="420" height="260"/></clipPath></defs>
  <rect x="0" y="292" width="420" height="5" fill="currentColor"/>
  <g fill="none" stroke="#4a4a4a" stroke-width="3"><rect x="232" y="104" width="150" height="188"/><path d="M232 151h150 M232 198h150 M232 245h150 M282 104v188 M332 104v188"/></g>
  <rect x="232" y="245" width="150" height="47" fill="currentColor"/>
  <rect x="232" y="198" width="150" height="47" fill="currentColor" opacity=".85"/>
  <rect class="sc-floor" x="232" y="151" width="150" height="47" fill="#2ecc80"/>
  <g fill="#0a0a0a"><rect x="246" y="258" width="22" height="22"/><rect x="296" y="258" width="22" height="22"/><rect x="346" y="258" width="22" height="22"/><rect x="246" y="211" width="22" height="22"/><rect x="296" y="211" width="22" height="22"/><rect x="346" y="211" width="22" height="22"/></g>
  <g stroke="currentColor" stroke-width="4" fill="none" stroke-linejoin="round"><path d="M110 292V52 M134 292V52 M110 292L134 262L110 232L134 202L110 172L134 142L110 112L134 82L110 52"/><path d="M40 52H400 M40 64H400 M122 52V18 M122 18L40 52 M122 18L400 52"/></g>
  <rect x="42" y="64" width="44" height="34" fill="currentColor"/>
  <rect x="98" y="270" width="48" height="22" fill="currentColor"/>
  <g class="sc-trolley">
    <rect x="292" y="64" width="26" height="9" fill="#2ecc80"/>
    <g clip-path="url(#cabo)"><g class="sc-hoist">
      <path d="M305 -200V100" stroke="currentColor" stroke-width="2.5"/>
      <path d="M298 100h14l-7 10z" fill="currentColor"/>
      <g class="sc-load"><path d="M286 110h38" stroke="currentColor" stroke-width="2"/><rect x="282" y="112" width="46" height="26" fill="#b5542f"/><path d="M282 121h46 M282 129h46 M297 112v9 M313 112v9 M290 121v8 M305 121v8 M320 121v8 M297 129v9 M313 129v9" stroke="#0a0a0a" stroke-width="1.6"/><rect x="280" y="138" width="50" height="5" fill="#8a6a3d"/></g>
    </g></g>
  </g>
</svg>`,

  restauracao: `<svg viewBox="0 0 420 320" role="img" aria-label="Tacho ao lume com vapor, talões de pedidos a chegar e um prato pronto">
  <defs><clipPath id="calha"><rect x="196" y="50" width="216" height="100"/></clipPath></defs>
  <rect x="0" y="262" width="420" height="5" fill="currentColor"/>
  <path d="M196 58H412" stroke="currentColor" stroke-width="4"/>
  <g clip-path="url(#calha)"><g class="rs-tickets">
    <g><rect x="206" y="62" width="54" height="74" rx="3" fill="currentColor"/><path d="M214 78h36 M214 90h28 M214 102h34 M214 114h22" stroke="#0a0a0a" stroke-width="3"/></g>
    <g><rect x="272" y="62" width="54" height="74" rx="3" fill="currentColor"/><path d="M280 78h36 M280 90h24 M280 102h32" stroke="#0a0a0a" stroke-width="3"/><circle cx="314" cy="122" r="8" fill="#2ecc80"/><path d="M310 122l3 3 5-6" stroke="#0a0a0a" stroke-width="2" fill="none"/></g>
    <g><rect x="338" y="62" width="54" height="74" rx="3" fill="currentColor"/><path d="M346 78h36 M346 90h30 M346 102h20" stroke="#0a0a0a" stroke-width="3"/></g>
    <g><rect x="404" y="62" width="54" height="74" rx="3" fill="currentColor"/><path d="M412 78h36 M412 90h28" stroke="#0a0a0a" stroke-width="3"/></g>
  </g></g>
  <rect x="40" y="238" width="170" height="24" rx="4" fill="#4a4a4a"/>
  <g class="rs-flame"><path d="M95 238c-8-10 0-18 4-26 2 8 10 12 6 26z M125 238c-8-12 2-22 6-30 2 10 12 14 6 30z M155 238c-8-10 0-18 4-26 2 8 10 12 6 26z" fill="#2ecc80"/></g>
  <path d="M62 176h126v34a20 20 0 01-20 20H82a20 20 0 01-20-20z" fill="currentColor"/>
  <path d="M188 186h42" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>
  <rect x="56" y="168" width="138" height="10" rx="5" fill="currentColor"/>
  <g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path class="rs-steam" d="M95 150c-10-12 10-20 0-34"/><path class="rs-steam d2" d="M125 150c-10-12 10-20 0-34"/><path class="rs-steam d3" d="M155 150c-10-12 10-20 0-34"/></g>
  <ellipse cx="320" cy="252" rx="78" ry="12" fill="currentColor"/>
  <ellipse cx="320" cy="248" rx="56" ry="8" fill="#0a0a0a"/>
  <path d="M282 246c4-26 72-26 76 0z" fill="#e0c341"/>
  <path d="M296 236c8-6 16-6 22 0 M322 232c6-4 14-4 20 2" stroke="#b5542f" stroke-width="5" fill="none" stroke-linecap="round"/>
  <g class="rs-tag"><rect x="344" y="180" width="62" height="30" rx="15" fill="#2ecc80"/><text x="375" y="201" text-anchor="middle" font-family="Geist, sans-serif" font-weight="800" font-size="16" fill="#0a0a0a">29%</text></g>
</svg>`,

  madeiras: `<svg viewBox="0 96 420 204" role="img" aria-label="Serra circular a cortar uma tábua de madeira, com as peças cortadas empilhadas">
  <defs><clipPath id="mesa"><rect x="0" y="0" width="420" height="208"/></clipPath></defs>
  <g clip-path="url(#mesa)"><g class="md-blade"><polygon points="${dente(230, 208, 64, 54, 24)}" fill="#bdbdb9"/><circle cx="230" cy="208" r="40" fill="#8d8d89"/><circle cx="230" cy="208" r="9" fill="#0a0a0a"/><path d="M230 176v-14 M230 240v14 M198 208h-14 M262 208h14" stroke="#0a0a0a" stroke-width="4"/></g></g>
  <rect x="20" y="208" width="380" height="12" fill="currentColor"/>
  <path d="M60 220v72 M360 220v72 M40 292h340" stroke="currentColor" stroke-width="6"/>
  <g class="md-plank"><rect x="-40" y="188" width="200" height="20" fill="#d9a35b"/><path d="M-30 196h60 M40 200h70 M120 194h30" stroke="#a8743a" stroke-width="2"/></g>
  <g class="md-dust" fill="#d9a35b"><circle cx="244" cy="184" r="3"/><circle cx="250" cy="178" r="2"/><circle cx="240" cy="176" r="2.5"/><circle cx="256" cy="186" r="2"/></g>
  <g class="md-stack"><rect x="300" y="186" width="90" height="10" fill="#d9a35b"/><rect x="304" y="174" width="90" height="10" fill="#c98f47"/><rect class="md-new" x="300" y="162" width="90" height="10" fill="#d9a35b"/></g>
  <g fill="currentColor"><rect x="300" y="198" width="90" height="10"/></g>
  <g class="md-tag"><rect x="306" y="120" width="84" height="30" rx="15" fill="#2ecc80"/><text x="348" y="141" text-anchor="middle" font-family="Geist, sans-serif" font-weight="800" font-size="15" fill="#0a0a0a">0,231 m³</text></g>
</svg>`,
};
