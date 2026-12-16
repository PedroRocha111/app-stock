// Gera as páginas de setor do site (site/<setor>/index.html) a partir de setores.mjs.
// Uso, na raiz do repositório:  node site/_gerador/gerar.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { setores, comum } from "./setores.mjs";
import { cenas } from "./cenas.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M4 12l5 5L20 6"/></svg>';
const checkG = '<svg viewBox="0 0 24 24" fill="none" stroke="#2ecc80" stroke-width="3"><path d="M4 12l5 5L20 6"/></svg>';
const dev = ' <span class="tag">Em desenvolvimento</span>';

const outros = (slug) => comum.setores.filter((s) => s.slug !== slug).map((s) => `<a href="../${s.slug}/">${esc(s.nome)}</a>`).join("");

const page = (c) => `<!DOCTYPE html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Stock Builder ${esc(c.nome)}</title>
<meta name="description" content="${esc(c.descricao)}">
<!-- Configuração: endereço da app e email que recebe os pedidos. -->
<meta name="sb:app-url" content="${comum.appUrl}">
<meta name="sb:contact-email" content="${comum.contactEmail}">
<link rel="icon" href="../favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800;900&family=Geist+Mono:wght@500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/setor.css">
</head>
<body>

<header class="nav">
  <div class="wrap">
    <a class="logo" href="#topo" aria-label="Stock Builder ${esc(c.nome)}, início"><span class="mk"></span><span class="wm"><b>STOCK</b><i>BUILDER</i></span><span class="badge">${esc(c.badge)}</span></a>
    <nav class="links" aria-label="Secções">${c.menu.map(([h, t]) => `<a href="#${h}">${esc(t)}</a>`).join("")}<a href="../">Stock Builder</a></nav>
    <a class="btn ghost" data-app="/login" href="#">Entrar</a>
    <a class="btn solid" href="#contacto">Pedir demonstração</a>
  </div>
</header>

<main id="topo">
<section class="band dark" style="padding-bottom:0">
  <div class="wrap">
    <div class="htop has-scene">
      <div>
        <h1>${esc(c.h1)}</h1>
        <p class="lead">${esc(c.lead)}</p>
        <div class="hcta"><a class="btn solid" href="#contacto">Pedir demonstração</a><a class="btn" href="#calculo">${esc(c.calc.cta)}</a></div>
      </div>
      <div class="scene">${cenas[c.slug]}</div>
    </div>
    <div class="facts3">${c.factos.map(([b, t]) => `<div><strong>${esc(b)}</strong>${esc(t)}</div>`).join("")}</div>
    <p class="note"><span><b>Versão para ${esc(c.nomeCurto)} em preparação.</b> O essencial do Stock Builder (stock, custos, margens e exportação para Excel) já funciona. O que é próprio do setor está marcado como em desenvolvimento.</span></p>

    <div class="win" aria-label="Exemplo do ecrã principal">
      <div class="bar"><i></i><i></i><i></i><span>Stock Builder ${esc(c.nome)} · ${esc(c.ecra.nome)}</span></div>
      <div class="screen">
        ${c.ecra.kpis.map(([s, b, e, up]) => `<div class="k"><small>${esc(s)}</small><b${up ? ' style="color:var(--up)"' : ""}>${esc(b)}</b><em>${esc(e)}</em></div>`).join("")}
        <div class="pane"><h4>${esc(c.ecra.esq.titulo)} <span>agora</span></h4><ul class="list" id="left"></ul></div>
        <div class="pane"><h4>${esc(c.ecra.dir.titulo)} <span>${esc(c.ecra.dir.sub)}</span></h4><ul class="list">${c.ecra.dir.linhas.map((r) => `<li><span class="slot">${esc(r.tag)}</span><p>${esc(r.t)}<small>${esc(r.s)}</small></p><b style="color:${r.up ? "var(--up)" : r.down ? "var(--down)" : "var(--mute)"}">${esc(r.v)}</b></li>`).join("")}</ul></div>
      </div>
    </div>
    <p class="sample">Dados de exemplo.</p>
  </div>
</section>

<section class="band" aria-label="${esc(c.faixa.label)}">
  <div class="wrap carr">
    <p>${esc(c.faixa.texto)}</p>
    <div class="marq"><ul>${c.faixa.itens.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></div>
  </div>
</section>

<section class="band paper" id="${c.menu[0][0]}">
  <div class="wrap">
    <div class="head2">
      <h2>${esc(c.ficha.h2)}</h2>
      <p class="lead">${esc(c.ficha.lead)}</p>
    </div>
    <div class="dev">
      <article class="unit">
        <header><div><h3>${esc(c.ficha.titulo)}</h3><span style="color:var(--mute)">${esc(c.ficha.sub)}</span></div><span class="tag live">${esc(c.ficha.estado)}</span></header>
        <dl>${c.ficha.dados.map(([a, b, up]) => `<dt>${esc(a)}</dt><dd${up ? ' style="color:var(--up)"' : ""}>${esc(b)}</dd>`).join("")}</dl>
        <div><div class="row" style="font-size:14px;margin-bottom:6px"><span style="color:var(--mute)">${esc(c.ficha.barra[0])}</span><b>${c.ficha.barra[1]}%</b></div><div class="batt"><i style="width:${c.ficha.barra[1]}%"></i></div></div>
        <p class="sample" style="padding:0;margin:0">Ficha de exemplo.</p>
      </article>
      <ul class="checks">${c.ficha.pontos.map(([b, t, d]) => `<li>${check}<div><b>${esc(b)}</b><span>${esc(t)}${d ? dev : ""}</span></div></li>`).join("")}</ul>
    </div>
  </div>
</section>

<section class="band" id="calculo">
  <div class="wrap">
    <div class="head2">
      <h2>${esc(c.calc.h2)}</h2>
      <p class="lead">${esc(c.calc.lead)}</p>
    </div>
    <div class="trade">
      <div class="ctl">
        ${c.calc.controlos}
        <p class="sample" style="padding:0;margin:0">Valores de exemplo. Na app usa os teus custos e preços.</p>
      </div>
      <div class="out" aria-live="polite">
        <span>${esc(c.calc.resultado)}</span>
        <div class="big" id="cBig">—</div>
        <div class="rows" id="cRows"></div>
      </div>
    </div>
  </div>
</section>

<section class="band paper" id="${c.menu[2][0]}">
  <div class="wrap">
    <div class="head2">
      <div><span class="tag">Em desenvolvimento</span><h2>${esc(c.fluxo.h2)}</h2></div>
      <p class="lead">${esc(c.fluxo.lead)}</p>
    </div>
    <ol class="route" id="route">${c.fluxo.passos.map(([k, h, p]) => `<li tabindex="0"><span class="stop"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${comum.icones[k]}</svg></span><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join("")}</ol>
    <div class="pk">
      <article class="card">
        <h3>${esc(c.barras.titulo)}</h3>
        <div class="hb">${(() => { const m = Math.max(...c.barras.dados.map((d) => d[1])); return c.barras.dados.map(([l, v, t]) => `<div><span>${esc(l)}</span><i data-w="${((v / m) * 100).toFixed(1)}%" style="width:${((v / m) * 100).toFixed(1)}%"></i><b>${esc(t)}</b></div>`).join(""); })()}</div>
        <p class="sample" style="padding:0;margin:0">Exemplo.</p>
      </article>
      <article class="card">
        <h3>${esc(c.cartao.titulo)}</h3>
        <p>${esc(c.cartao.texto)}</p>
        ${c.cartao.linhas.map(([a, b, up]) => `<div class="row" style="font-size:15px${up ? "" : ";color:var(--mute)"}"><span>${esc(a)}</span><b${up ? ' style="color:var(--up)"' : ""}>${esc(b)}</b></div>`).join("")}
      </article>
    </div>
  </div>
</section>

<section class="band dark" id="equipa">
  <div class="wrap">
    <div class="head2">
      <div><span class="tag">Em desenvolvimento</span><h2>${esc(c.equipa.h2)}</h2></div>
      <p class="lead">${esc(c.equipa.lead)}</p>
    </div>
    <div class="team">
      <article class="f">
        <h3>Permissões por função</h3>
        <div class="scroll"><table class="perm"><thead><tr><th>Pode</th>${c.equipa.cols.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${c.equipa.linhas.map(([p, ...v]) => `<tr><td>${esc(p)}</td>${v.map((x) => (x ? '<td class="y">Sim</td>' : '<td class="n">—</td>')).join("")}</tr>`).join("")}</tbody></table></div>
      </article>
      <div style="display:grid;gap:22px">${c.equipa.cartoes.map(([h, p]) => `<article class="f"><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join("")}</div>
    </div>
  </div>
</section>

<section class="band" id="perguntas">
  <div class="wrap faq">
    <h2>Perguntas frequentes</h2>
    <div>${c.faq.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
  </div>
</section>

<section class="band dark" id="contacto">
  <div class="wrap contact">
    <div>
      <h2>${esc(c.contacto.h2)}</h2>
      <p class="lead">Começamos pelo Porto. Os primeiros parceiros ajudam a definir esta versão e têm acesso antecipado a tudo o que estamos a construir.</p>
      <div class="cl">${["Visita ou demonstração online.", "Ajudamos a trazer o stock que já tens em Excel.", "Contacto direto com quem faz o produto."].map((t) => `<div>${checkG}<span>${t}</span></div>`).join("")}</div>
    </div>
    <form id="form" novalidate>
      <label for="fNome">Nome<input id="fNome" name="nome" autocomplete="name" required></label>
      <label for="fEmpresa">Empresa<input id="fEmpresa" name="empresa" autocomplete="organization"></label>
      <label for="fEmail">Email<input id="fEmail" name="email" type="email" autocomplete="email" required></label>
      <label for="fTel">Telefone<input id="fTel" name="telefone" type="tel" autocomplete="tel"></label>
      ${c.contacto.campos.map(([id, l, ops]) => `<label for="${id}">${esc(l)}<select id="${id}" name="${esc(l)}">${ops.map((o) => `<option>${esc(o)}</option>`).join("")}</select></label>`).join("\n      ")}
      <label class="full" for="fMsg">Mensagem<textarea id="fMsg" name="mensagem" placeholder="${esc(c.contacto.placeholder)}"></textarea></label>
      <p class="err" id="fErr" hidden></p>
      <button class="btn solid full" type="submit">Quero ser parceiro</button>
      <p class="ok" id="fOk" hidden></p>
    </form>
  </div>
</section>
</main>

<footer class="band dark" style="padding-block:36px">
  <div class="wrap">
    <a class="logo" href="../" aria-label="Stock Builder"><span class="mk"></span><span class="wm"><b>STOCK</b><i>BUILDER</i></span></a>
    <nav aria-label="Rodapé"><a href="../">Stock Builder</a>${outros(c.slug)}<a data-app="/privacidade" href="#">Privacidade</a><a data-app="/termos" href="#">Termos</a></nav>
    <small>© 2026 Stock Builder</small>
  </div>
</footer>

<script>
{
const $ = (s) => document.querySelector(s);
const eur = (v, d = 0) => v.toLocaleString("pt-PT", { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/\\u00a0|\\u202f/g, " ") + " €";
const num = (v, d = 0) => v.toLocaleString("pt-PT", { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/\\u00a0|\\u202f/g, " ");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ARM = "${comum.arm}";
let n = 0;
document.querySelectorAll(".mk").forEach((el) => {
  const id = "sb" + n++;
  el.innerHTML = \`<svg viewBox="0 0 200 200" aria-hidden="true"><defs><clipPath id="\${id}a"><path d="\${ARM}"/></clipPath><clipPath id="\${id}l"><rect width="100" height="200"/></clipPath></defs><path d="\${ARM}" fill="currentColor" clip-path="url(#\${id}l)"/><g clip-path="url(#\${id}a)" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M100,150 H138 V118 H168 M100,170 H158 V140 M100,96 H122 V70 H158 M132,44 H160"/></g><g clip-path="url(#\${id}a)" fill="currentColor"><circle cx="168" cy="118" r="7"/><circle cx="158" cy="140" r="7"/><circle cx="158" cy="70" r="7"/><circle cx="160" cy="44" r="7"/><circle cx="122" cy="96" r="5"/></g><path d="\${ARM}" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/></svg>\`;
});
const APP = (document.querySelector('meta[name="sb:app-url"]')?.content || "").replace(/\\/$/, "");
document.querySelectorAll("[data-app]").forEach((a) => { a.href = APP + a.dataset.app; });

/* Ecrã: lista animada (exemplo) */
const rows = ${JSON.stringify(c.ecra.esq.linhas)};
const lbl = (r) => \`<li><span class="slot">\${esc(r.tag)}</span><p>\${esc(r.t)}<small>\${esc(r.s)}</small></p><span class="st \${r.k}">\${esc(r.e)}</span></li>\`;
const left = $("#left");
const drawL = () => { left.innerHTML = rows.slice(0, 4).map(lbl).join(""); };
drawL();
if (!reduce) setInterval(() => { if (document.hidden) return; rows.unshift(rows.pop()); drawL(); }, 3200);

/* Números a contar */
const tween = (el, to, fmt, ms = 700) => {
  if (reduce) { el.textContent = fmt(to); el._v = to; return; }
  const from = el._v ?? 0, t0 = performance.now();
  cancelAnimationFrame(el._raf);
  const step = (t) => { const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 3; el.textContent = fmt(from + (to - from) * e); if (k < 1) el._raf = requestAnimationFrame(step); };
  el._v = to; el._raf = requestAnimationFrame(step);
};
document.querySelectorAll(".k b").forEach((el) => {
  const m = el.textContent.match(/^([^\d]*)([\d ]+(?:,\d+)?)(.*)$/);
  if (!m) return;
  const dec = (m[2].split(",")[1] || "").length, val = Number(m[2].replace(/ /g, "").replace(",", "."));
  tween(el, val, (v) => m[1] + num(v, dec) + m[3], 1400);
});
const setBig = (v, fmt) => tween($("#cBig"), v, fmt, 500);

/* Barras a crescer quando aparecem */
const bars = [...document.querySelectorAll(".hb i")];
if (!reduce && "IntersectionObserver" in window) {
  bars.forEach((b) => { b.style.width = "0"; });
  const barObs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { [...e.target.querySelectorAll("i")].forEach((b, i) => setTimeout(() => { b.style.width = b.dataset.w; }, i * 120)); barObs.unobserve(e.target); } }), { threshold: .3 });
  document.querySelectorAll(".hb").forEach((h) => barObs.observe(h));
}

/* Percurso: passo ativo */
const route = $("#route"), steps = [...route.children];
let cur = 0, auto = true;
const setStep = (i) => { cur = i; steps.forEach((li, j) => li.classList.toggle("on", j <= i)); route.style.setProperty("--p", String(i / (steps.length - 1))); };
steps.forEach((li, i) => { const go = () => { auto = false; setStep(i); }; li.addEventListener("click", go); li.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }); });
setStep(reduce ? steps.length - 1 : 0);
if (!reduce) setInterval(() => { if (auto && !document.hidden) setStep((cur + 1) % steps.length); }, 2200);

/* Faixa em movimento */
const mq = document.querySelector(".marq ul");
if (mq && !reduce) { mq.insertAdjacentHTML("beforeend", mq.innerHTML); mq.parentElement.classList.add("run"); }

/* Cálculo */
(${c.calc.run.toString()})({ $, eur, num, esc, setBig });

/* Formulário */
const MAIL = document.querySelector('meta[name="sb:contact-email"]')?.content || "";
$("#form").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target, err = $("#fErr"), ok = $("#fOk");
  const nome = f.nome.value.trim(), email = f.email.value.trim();
  err.hidden = true; ok.hidden = true;
  if (!nome || !/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(email)) { err.textContent = "Indica o teu nome e um email válido."; err.hidden = false; return; }
  const extra = [...f.querySelectorAll("select")].map((s) => s.name + ": " + s.value).join("\\n");
  const body = \`Nome: \${nome}\\nEmpresa: \${f.empresa.value}\\nEmail: \${email}\\nTelefone: \${f.telefone.value}\\n\${extra}\\n\\n\${f.mensagem.value}\`;
  if (MAIL) {
    location.href = \`mailto:\${MAIL}?subject=\${encodeURIComponent("Parceiro ${c.nomeCurto} · " + (f.empresa.value || nome))}&body=\${encodeURIComponent(body)}\`;
    ok.textContent = \`Obrigado, \${nome}. Abrimos o teu email com o pedido pronto a enviar para \${MAIL}.\`;
  } else {
    ok.textContent = \`Obrigado, \${nome}. Esta é uma pré-visualização: o envio do pedido fica ligado quando o site for publicado.\`;
  }
  ok.hidden = false;
});
}
</script>
</body>
</html>
`;

for (const c of setores) {
  const file = join(root, c.slug, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page(c));
  console.log("gerado", c.slug + "/index.html");
}
