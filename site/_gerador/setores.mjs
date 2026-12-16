// Conteúdo das páginas de setor. Depois de mudar, corre:  node site/_gerador/gerar.mjs
// Os números são exemplos e aparecem marcados como tal nas páginas.

export const comum = {
  appUrl: "https://app-stock-tau.vercel.app",
  contactEmail: "", // email que recebe os pedidos dos formulários
  arm: "M10,178 L160,178 C184,178 194,162 190,138 L178,66 C182,42 170,22 146,20 C124,18 110,30 112,46 C113,56 120,62 130,64 L142,108 C138,80 120,62 96,64 C68,66 50,90 42,114 C34,120 20,124 10,126 Z",
  setores: [
    { slug: "lojas", nome: "Lojas de tecnologia" },
    { slug: "construcao", nome: "Construção e materiais" },
    { slug: "restauracao", nome: "Restauração" },
    { slug: "madeiras", nome: "Madeiras e carpintarias" },
  ],
  icones: {
    order: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6"/>',
    box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10"/>',
    shelf: '<path d="M3 4v16 M21 4v16 M3 9h18 M3 15h18 M7 9V6h4v3 M13 15v-4h4v4"/>',
    truck: '<path d="M2 6h12v10H2z M14 10h4l4 4v2h-8 M6 19a2 2 0 100-4 2 2 0 000 4z M18 19a2 2 0 100-4 2 2 0 000 4z"/>',
    chart: '<path d="M4 20V10 M10 20V4 M16 20v-7 M22 20H2"/>',
    pan: '<path d="M3 12h13a5 5 0 01-5 5H8a5 5 0 01-5-5z M16 12h5 M8 8c0-2 2-2 2-4 M12 8c0-2 2-2 2-4"/>',
    list: '<path d="M8 6h13 M8 12h13 M8 18h13 M3 6h1 M3 12h1 M3 18h1"/>',
    saw: '<path d="M3 17l12-12 4 4L7 21H3z M9 11l2 2 M12 8l2 2"/>',
    recycle: '<path d="M7 19H4l3-5 M17 19h3l-3-5 M12 4l-2 4h4z M7 14l5-10 5 10"/>',
    hand: '<path d="M4 12l5 5L20 6"/>',
  },
};

export const setores = [
  /* ------------------------------------------------------------------ */
  {
    slug: "construcao",
    nome: "Construção",
    nomeCurto: "construção e materiais",
    badge: "CONSTRUÇÃO",
    descricao: "Stock Builder para construção e lojas de materiais: stock ao saco, ao metro e à palete, material reservado por obra, encomendas a fornecedores, entregas em obra e margem de cada obra.",
    menu: [["materiais", "Materiais"], ["calculo", "Orçamento"], ["obras", "Obras"], ["equipa", "Equipa"]],
    h1: "Os materiais da loja e das obras, contados ao saco e ao metro.",
    lead: "Stock à unidade, ao m², ao metro, ao quilo ou à palete. Material reservado para cada obra, encomendas a fornecedores e entregas em obra. Sabes o que tens no armazém, o que já saiu e quanto ganhaste em cada obra.",
    factos: [["Cada material na sua unidade", "Compras à palete, vendes à caixa, o stock conta em m²."], ["Material por obra", "O que foi para cada obra e o que voltou."], ["Encomendas e entregas", "Do fornecedor ao armazém e do armazém à obra."]],
    ecra: {
      nome: "Armazém",
      kpis: [["Valor em armazém", "48 720 €", "1 214 referências"], ["Margem este mês", "6 940 €", "31 vendas e 3 obras", true], ["Obras ativas", "7", "2 a fechar esta semana"], ["Entregas hoje", "4", "1 à espera de camião"]],
      esq: { titulo: "Encomendas e entregas", linhas: [
        { tag: "OB-12", t: "Moradia Gondomar · 40 sacos de cimento", s: "camião às 10:30", e: "A caminho", k: "wait" },
        { tag: "FORN", t: "Fornecedor · 12 paletes de tijolo 30×20", s: "chega quinta-feira", e: "Encomendado", k: "wait" },
        { tag: "OB-09", t: "Reabilitação Bonfim · 35 m² de cerâmico", s: "entregue às 9:12", e: "Entregue", k: "done" },
        { tag: "STOCK", t: "Cimento CEM II 32,5 · 25 kg", s: "abaixo do mínimo: 18 sacos", e: "Repor", k: "late" },
        { tag: "OB-14", t: "Loja Matosinhos · 60 placas de gesso", s: "reservado para segunda", e: "Reservado", k: "wait" },
      ] },
      dir: { titulo: "Armazém", sub: "na unidade certa", linhas: [
        { tag: "SC", t: "Cimento CEM II 32,5 · 25 kg", s: "18 sacos · mínimo 40", v: "88 €", down: true },
        { tag: "UN", t: "Tijolo 30×20×11", s: "2 300 un · 4 paletes", v: "966 €" },
        { tag: "M²", t: "Pavimento cerâmico 60×60", s: "212 m² · lote L-2311", v: "2 417 €" },
        { tag: "T", t: "Varão A500 Ø12", s: "1,4 t", v: "1 260 €" },
      ] },
    },
    faixa: { label: "Unidades", texto: "Compras e vendes em unidades diferentes? O Stock Builder converte e mantém o stock certo.", itens: ["un", "saco", "m", "m²", "m³", "kg", "t", "palete", "lata"] },
    ficha: {
      h2: "Cada material com lote, unidade e destino.",
      lead: "No cerâmico, o lote e a tonalidade contam. No cimento, conta o mínimo em armazém. Cada referência guarda o que precisas para não faltar nem sobrar.",
      titulo: "Pavimento cerâmico 60×60 · Cinza", sub: "Lote L-2311 · Tonalidade B", estado: "Em stock",
      dados: [["Stock", "212 m² (147 caixas de 1,44 m²)"], ["Reservado para a obra OB-09", "35 m²"], ["Disponível", "177 m²"], ["Custo médio", "11,40 €/m²"], ["Preço de venda", "18,90 €/m²"], ["Margem", "+66%", true]],
      barra: ["Reservado para obras", 17],
      pontos: [
        ["Unidades e conversões", "Compras à palete, vendes à caixa e o stock conta em m², sem contas à mão.", true],
        ["Lotes e tonalidades", "Para não entregares duas tonalidades na mesma obra.", true],
        ["Material reservado por obra", "O que está reservado não aparece como disponível ao balcão.", true],
        ["Mínimos e reposição", "Avisa quando um material desce abaixo do mínimo.", true],
        ["Custo, preço e margem", "Lucro líquido em cada venda e exportação para Excel, como já hoje na app.", false],
      ],
    },
    calc: {
      cta: "Fazer um orçamento de material",
      h2: "Quanto cobrar pelo material de uma obra?",
      lead: "Escolhe o material, a quantidade, o desperdício e a margem. O Stock Builder dá-te o preço para o cliente e o lucro, a partir do custo médio em armazém.",
      resultado: "Preço do material para o cliente",
      controlos: `<label for="cMat">Material<select id="cMat"></select></label>
        <div class="mini-in"><label for="cQtd">Quantidade<input id="cQtd" type="number" min="1" step="1" value="80" inputmode="decimal"></label><label for="cDes">Desperdício<select id="cDes"><option value="0">0%</option><option value="5">5%</option><option value="10" selected>10%</option><option value="15">15%</option></select></label><label for="cMar">Margem<select id="cMar"><option value="15">15%</option><option value="25" selected>25%</option><option value="35">35%</option><option value="50">50%</option></select></label></div>`,
      run: ({ $, eur, num, esc, setBig }) => {
        const mats = [
          { n: "Pavimento cerâmico 60×60", u: "m²", c: 11.4 },
          { n: "Cimento CEM II 32,5 · 25 kg", u: "sacos", c: 4.9 },
          { n: "Tijolo 30×20×11", u: "un", c: 0.42 },
          { n: "Placa de gesso cartonado 13 mm", u: "m²", c: 3.6 },
          { n: "Tinta plástica branca 15 L", u: "latas", c: 38 },
        ];
        const sel = $("#cMat");
        sel.innerHTML = mats.map((m, i) => `<option value="${i}">${esc(m.n)} · ${esc(m.u)}</option>`).join("");
        const go = () => {
          const m = mats[sel.value], q = Math.max(0, Number($("#cQtd").value) || 0), w = Number($("#cDes").value) / 100, g = Number($("#cMar").value) / 100;
          const qq = Math.ceil(q * (1 + w)), cost = qq * m.c, price = cost * (1 + g);
          setBig(price, (v) => eur(v));
          $("#cRows").innerHTML = [["Quantidade com desperdício", num(qq) + " " + m.u], ["Custo médio", eur(m.c, 2) + " por " + m.u.replace(/s$/, "")], ["Custo do material", eur(cost, 2)], ["Lucro", "+" + eur(price - cost, 2)], ["Preço por " + m.u.replace(/s$/, ""), eur(price / Math.max(1, q), 2)]]
            .map(([a, b]) => `<div class="row"><span>${a}</span><b>${b}</b></div>`).join("");
        };
        ["#cMat", "#cQtd", "#cDes", "#cMar"].forEach((s) => $(s).addEventListener("input", go));
        go();
      },
    },
    fluxo: {
      h2: "Do fornecedor à obra, sem perder o rasto.",
      lead: "As encomendas aos fornecedores chegam por transportadoras diferentes e o material sai para várias obras ao mesmo tempo. Cada movimento fica registado com guia, data e obra.",
      passos: [["order", "Encomenda", "Ao fornecedor, a partir dos mínimos e das obras previstas."], ["box", "Recebe", "Confere a guia e dá entrada no armazém."], ["shelf", "Reserva", "Separa o material para cada obra."], ["truck", "Entrega", "Guia de saída para a obra, com data e quem levou."], ["chart", "Fecha a obra", "O que sobrou volta ao stock e vês o lucro da obra."]],
    },
    barras: { titulo: "Margem por obra este trimestre", dados: [["Gondomar", 3420, "3 420 €"], ["Bonfim", 2180, "2 180 €"], ["Matosinhos", 1640, "1 640 €"], ["Maia", 980, "980 €"], ["Foz", 610, "610 €"]] },
    cartao: { titulo: "Sobras e quebras", texto: "O que sobra de uma obra volta ao stock pelo custo certo. As quebras ficam registadas como perda, para saberes quanto custam no fim do mês.", linhas: [["Sobra · 6 m² de cerâmico da OB-09", "+68,40 €", true], ["Quebra · 2 placas de gesso partidas", "−15,60 €"]] },
    equipa: {
      h2: "Armazém, balcão e gerência, cada um no seu lugar.",
      lead: "Quem está no armazém dá entradas e saídas. O comercial faz orçamentos e reserva material. A gerência vê margens e relatórios.",
      cols: ["Gerência", "Armazém", "Comercial"],
      linhas: [["Dar entradas e saídas de material", 1, 1, 0], ["Reservar material para obras", 1, 0, 1], ["Fazer orçamentos", 1, 0, 1], ["Ver custos e margens", 1, 0, 1], ["Gerir utilizadores", 1, 0, 0]],
      cartoes: [["Vários armazéns", "Stock separado por armazém ou estaleiro, com transferências entre eles."], ["Relatórios por obra", "Material gasto, sobras, quebras e margem de cada obra."]],
    },
    faq: [
      ["Substitui o meu programa de faturação?", "Não. O Stock Builder trata do stock, das obras e das margens. As faturas e guias certificadas continuam a sair do teu programa de faturação."],
      ["Serve para empreiteiros sem loja?", "Sim. Um empreiteiro com armazém próprio usa-o para saber que material tem, o que foi para cada obra e quanto ganhou."],
      ["Consigo comprar numa unidade e vender noutra?", "É uma das funcionalidades em desenvolvimento para este setor: comprar à palete, vender à caixa e ter o stock em m²."],
      ["O que já funciona hoje?", "Stock, custo, preço de venda, lucro por venda, finanças e exportação para Excel. O que é específico da construção está marcado como em desenvolvimento."],
      ["Os dados da empresa ficam protegidos?", "Cada conta só vê os seus próprios dados, e a regra é aplicada na base de dados, não apenas na app."],
    ],
    contacto: {
      h2: "Procuramos as primeiras empresas de construção e lojas de materiais.",
      campos: [["fAt", "Atividade", ["Loja de materiais de construção", "Empreiteiro", "Armazém ou distribuidor", "Outro"]], ["fOb", "Obras em simultâneo", ["1 a 3", "4 a 10", "Mais de 10", "Não faço obras"]]],
      placeholder: "Localidade, quantas referências tens em armazém, como controlas o stock hoje…",
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "restauracao",
    nome: "Restauração",
    nomeCurto: "restauração",
    badge: "RESTAURAÇÃO",
    descricao: "Stock Builder para restaurantes: stock de ingredientes com validade e lote, encomendas a fornecedores, desperdício e o custo de cada prato do menu.",
    menu: [["despensa", "Despensa"], ["calculo", "Custo do prato"], ["fornecedores", "Fornecedores"], ["equipa", "Equipa"]],
    h1: "A despensa do teu restaurante, com o custo de cada prato.",
    lead: "Ingredientes com validade e lote, encomendas aos fornecedores, desperdício registado e o food cost de cada prato do menu. Sabes o que comprar, o que está a estragar-se e que pratos dão mesmo dinheiro.",
    factos: [["Custo de cada prato", "Ficha técnica com o preço real dos ingredientes."], ["Validades à vista", "O que expira primeiro sai primeiro."], ["Encomendas aos fornecedores", "Sugeridas pelo consumo e pelos mínimos."]],
    ecra: {
      nome: "Cozinha",
      kpis: [["Valor em stock", "3 860 €", "142 produtos"], ["Food cost do mês", "29%", "objetivo 30%", true], ["A expirar em 3 dias", "6", "84 € em produtos"], ["Encomendas para amanhã", "3", "fornecedores"]],
      esq: { titulo: "Validades e encomendas", linhas: [
        { tag: "FRIO", t: "Natas 35% · 1 L · 6 un", s: "validade amanhã", e: "Usar já", k: "late" },
        { tag: "SECO", t: "Arroz carolino · 5 kg", s: "encomenda ao distribuidor · sexta", e: "Encomendado", k: "wait" },
        { tag: "PEIXE", t: "Bacalhau demolhado · 4 kg", s: "recebido às 8:40 · lote 2412", e: "Recebido", k: "done" },
        { tag: "FRIO", t: "Ovos M · 4 dúzias", s: "abaixo do mínimo", e: "Repor", k: "wait" },
        { tag: "BAR", t: "Água 0,5 L · 2 grades", s: "inventário de domingo", e: "Contado", k: "done" },
      ] },
      dir: { titulo: "Pratos do menu", sub: "food cost", linhas: [
        { tag: "P1", t: "Bacalhau à Brás", s: "custo 3,95 € · venda 14,50 €", v: "31%", up: true },
        { tag: "P2", t: "Francesinha", s: "custo 4,62 € · venda 13,00 €", v: "40%", down: true },
        { tag: "P3", t: "Polvo à lagareiro", s: "custo 8,95 € · venda 22,00 €", v: "46%", down: true },
        { tag: "P4", t: "Arroz de pato", s: "custo 3,26 € · venda 12,50 €", v: "29%", up: true },
      ] },
    },
    faixa: { label: "Zonas", texto: "Organizado como a tua cozinha: o inventário faz-se por zona, em poucos minutos.", itens: ["Câmara frigorífica", "Congelador", "Despensa", "Bar", "Garrafeira"] },
    ficha: {
      h2: "Cada produto com validade, lote e consumo.",
      lead: "Saber que tens natas não chega. Interessa quantas, até quando, em que pratos entram e quanto gastas por semana. É isso que evita faltas e lixo.",
      titulo: "Natas 35% · 1 L", sub: "Lote 24-118 · Câmara frigorífica", estado: "Usar primeiro",
      dados: [["Em stock", "6 un"], ["Validade", "amanhã"], ["Custo", "2,35 €/un"], ["Entra em", "Bacalhau à Brás, Carbonara"], ["Consumo médio", "9 un por semana"], ["Mínimo", "8 un"]],
      barra: ["Validade restante", 10],
      pontos: [
        ["Validade e lote em cada entrada", "O que expira primeiro aparece primeiro.", true],
        ["Fichas técnicas dos pratos", "Ingredientes e quantidades de cada prato, com o custo atualizado.", true],
        ["Desperdício registado", "O que vai para o lixo fica com motivo e valor.", true],
        ["Inventário por zona", "Câmara, despensa e bar, contados no telemóvel.", true],
        ["Custos, preços e exportação", "Custo, preço e exportação para Excel, como já hoje na app.", false],
      ],
    },
    calc: {
      cta: "Calcular o custo de um prato",
      h2: "Quanto custa, de facto, o teu prato?",
      lead: "Escolhe o prato e o preço no menu. O Stock Builder soma os ingredientes, tira o IVA e diz-te o food cost e o preço a cobrar para ficares nos 30%.",
      resultado: "Food cost do prato",
      controlos: `<label for="cPrato">Prato<select id="cPrato"></select></label>
        <label for="cPreco">Preço no menu, com IVA (€)<input id="cPreco" type="number" min="1" step="0.5" inputmode="decimal"></label>
        <div class="calc-items" id="cIng"></div>`,
      run: ({ $, eur, num, esc, setBig }) => {
        const pratos = [
          { n: "Bacalhau à Brás", p: 14.5, i: [["Bacalhau demolhado 180 g", 2.52], ["Batata palha 80 g", 0.48], ["Ovos (2)", 0.44], ["Cebola, azeite e alho", 0.3], ["Salsa e azeitonas", 0.21]] },
          { n: "Francesinha", p: 13, i: [["Pão de forma", 0.25], ["Carnes (bife, linguiça, fiambre)", 2.4], ["Queijo", 0.55], ["Molho", 0.9], ["Ovo", 0.22], ["Batata frita", 0.3]] },
          { n: "Polvo à lagareiro", p: 22, i: [["Polvo 450 g", 7.2], ["Batata a murro", 0.4], ["Azeite e alho", 1.1], ["Grelos", 0.25]] },
          { n: "Arroz de pato", p: 12.5, i: [["Pato 300 g", 2.25], ["Arroz carolino 100 g", 0.16], ["Chouriço", 0.45], ["Cebola, cenoura e caldo", 0.4]] },
        ];
        const sel = $("#cPrato"), pr = $("#cPreco");
        sel.innerHTML = pratos.map((p, i) => `<option value="${i}">${esc(p.n)}</option>`).join("");
        const go = () => {
          const p = pratos[sel.value], price = Math.max(0.5, Number(pr.value) || 0);
          const cost = p.i.reduce((a, x) => a + x[1], 0), net = price / 1.13, fc = (cost / net) * 100;
          const big = $("#cBig");
          setBig(fc, (v) => num(v, 0) + "%");
          big.style.color = fc <= 32 ? "#2ecc80" : fc <= 38 ? "#e0c341" : "#ff4d7a";
          $("#cIng").innerHTML = p.i.map(([a, b]) => `<div class="row"><span>${esc(a)}</span><b>${eur(b, 2)}</b></div>`).join("");
          $("#cRows").innerHTML = [["Custo dos ingredientes", eur(cost, 2)], ["Preço sem IVA (13%)", eur(net, 2)], ["Margem bruta por prato", eur(net - cost, 2)], ["Preço para food cost de 30%", eur(Math.ceil((cost / 0.3) * 1.13 * 2) / 2, 2)]]
            .map(([a, b]) => `<div class="row"><span>${a}</span><b>${b}</b></div>`).join("");
        };
        sel.addEventListener("change", () => { pr.value = pratos[sel.value].p; go(); });
        pr.addEventListener("input", go);
        pr.value = pratos[0].p;
        go();
      },
    },
    fluxo: {
      h2: "Do fornecedor ao prato, com menos desperdício.",
      lead: "Os fornecedores entregam a horas diferentes, os produtos têm validades curtas e o inventário costuma ficar para o fim do mês. Cada passo passa a ficar registado.",
      passos: [["order", "Encomenda", "Sugerida pelo consumo e pelos mínimos de cada produto."], ["box", "Recebe", "Confere quantidades, validade e lote."], ["shelf", "Arruma", "Por zona, com o que expira primeiro à frente."], ["pan", "Usa", "Saídas por prato vendido ou por consumo."], ["list", "Conta", "Inventário e desperdício no fim da semana."]],
    },
    barras: { titulo: "Desperdício este mês, em euros", dados: [["Legumes", 186, "186 €"], ["Peixe", 142, "142 €"], ["Pão", 96, "96 €"], ["Lacticínios", 74, "74 €"], ["Carne", 58, "58 €"]] },
    cartao: { titulo: "Encomendas aos fornecedores", texto: "Com base no consumo e nos mínimos, o Stock Builder sugere a encomenda de cada fornecedor. Quando a encomenda chega, confere-se e a entrada fica feita.", linhas: [["Sugestão · distribuidor de frescos", "14 linhas · 286 €", true], ["Sugestão · bebidas", "6 linhas · 172 €"]] },
    equipa: {
      h2: "Cozinha, sala e gerência, com acessos diferentes.",
      lead: "A cozinha dá entradas, regista desperdício e faz encomendas. A gerência vê o food cost e as margens. O contabilista exporta o que precisa.",
      cols: ["Gerência", "Cozinha", "Contabilista"],
      linhas: [["Dar entradas e registar validades", 1, 1, 0], ["Registar desperdício", 1, 1, 0], ["Fazer encomendas", 1, 1, 0], ["Ver food cost e margens", 1, 0, 1], ["Relatórios e exportação", 1, 0, 1]],
      cartoes: [["Vários restaurantes", "Stock e food cost por casa, e um resumo de todas."], ["Relatório semanal", "Compras, desperdício, food cost e pratos que mais rendem."]],
    },
    faq: [
      ["Liga ao meu programa de faturação ou POS?", "Ainda não. Está em estudo. Para já, as saídas registam-se por prato ou por inventário."],
      ["Serve para o HACCP?", "Ajuda a ter validades e lotes registados, mas não substitui o teu plano HACCP nem os registos que ele exige."],
      ["E se o preço de um ingrediente mudar?", "O custo dos pratos atualiza com o preço da última compra, para veres logo que pratos ficaram caros."],
      ["O que já funciona hoje?", "Stock, custos, preços, finanças e exportação para Excel. O que é específico da restauração está marcado como em desenvolvimento."],
      ["Os dados do restaurante ficam protegidos?", "Cada conta só vê os seus próprios dados, e a regra é aplicada na base de dados, não apenas na app."],
    ],
    contacto: {
      h2: "Procuramos os primeiros restaurantes parceiros.",
      campos: [["fTipo", "Tipo de casa", ["Restaurante", "Café ou snack-bar", "Pastelaria", "Take-away", "Outro"]], ["fRef", "Refeições por dia", ["Até 50", "50 a 150", "Mais de 150"]]],
      placeholder: "Localidade, quantos fornecedores tens, como fazes o inventário hoje…",
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "madeiras",
    nome: "Madeiras",
    nomeCurto: "madeiras e carpintarias",
    badge: "MADEIRAS",
    descricao: "Stock Builder para serrações, armazéns de madeira e carpintarias: stock em m³, m² e peças, encomendas por medida, cortes, sobras e lucro por trabalho.",
    menu: [["armazem", "Armazém"], ["calculo", "Por medida"], ["encomendas", "Encomendas"], ["equipa", "Equipa"]],
    h1: "A madeira do armazém e as peças por medida, ao metro cúbico.",
    lead: "Madeira e painéis em m³, m² e peças, com espécie, secção e humidade. Calcula o preço de uma encomenda por medida, regista os cortes e as sobras, e sabe quanto ganhas em cada trabalho.",
    factos: [["Stock em m³ e em peças", "Cada lote com espécie, secção e humidade."], ["Encomendas por medida", "Preço, prazo e estado de cada trabalho."], ["Sobras aproveitadas", "Cada corte devolve ao stock o que sobra, com medida."]],
    ecra: {
      nome: "Parque",
      kpis: [["Madeira em armazém", "64,8 m³", "e 210 placas"], ["Valor em stock", "41 250 €", "a preço de custo"], ["Encomendas em produção", "9", "3 para esta semana", true], ["Sobras reutilizáveis", "2,1 m³", "87 peças"]],
      esq: { titulo: "Encomendas por medida", linhas: [
        { tag: "E-231", t: "Carpintaria · 40 réguas de pinho 2400×95×22", s: "cortar hoje", e: "Em corte", k: "wait" },
        { tag: "E-229", t: "Particular · tampo de carvalho 1800×800×40", s: "pronto · avisar cliente", e: "Pronto", k: "done" },
        { tag: "E-232", t: "Obra Gaia · vigas de pinho tratado 4000×200×80", s: "entrega sexta-feira", e: "Agendado", k: "wait" },
        { tag: "FORN", t: "Contraplacado de bétula 18 mm · 30 placas", s: "atrasado 2 dias", e: "Atrasado", k: "late" },
        { tag: "E-233", t: "Marcenaria · 12 prateleiras de castanho", s: "orçamento aceite", e: "Novo", k: "wait" },
      ] },
      dir: { titulo: "Parque", sub: "por espécie e secção", linhas: [
        { tag: "M³", t: "Pinho nacional seco 200×50", s: "6,4 m³ · 412 peças", v: "2 528 €" },
        { tag: "M³", t: "Carvalho francês 27 mm", s: "2,1 m³", v: "3 465 €" },
        { tag: "PL", t: "MDF hidrófugo 19 mm 2440×1220", s: "84 placas", v: "2 268 €" },
        { tag: "SOB", t: "Sobras de carvalho", s: "0,3 m³ · 26 peças com medida", v: "495 €", up: true },
      ] },
    },
    faixa: { label: "Espécies e materiais", texto: "Madeira maciça e painéis, cada um na sua unidade: m³, m², metro linear ou placa.", itens: ["Pinho", "Eucalipto", "Carvalho", "Castanho", "Faia", "MDF", "Contraplacado", "Aglomerado", "OSB"] },
    ficha: {
      h2: "Cada lote com espécie, secção e humidade.",
      lead: "Pinho a 12% de humidade não é o mesmo que pinho acabado de serrar. O Stock Builder guarda o que interessa em cada lote, para venderes a madeira certa ao preço certo.",
      titulo: "Pinho nacional · 200×50 mm", sub: "Seco em estufa · lote 24-07", estado: "Em stock",
      dados: [["Stock", "6,4 m³"], ["Peças", "412 (de 2,4 a 4 m)"], ["Humidade", "12 a 14%"], ["Custo médio", "395 €/m³"], ["Preço de venda", "610 €/m³"], ["Margem", "+54%", true]],
      barra: ["Ocupação do parque", 64],
      pontos: [
        ["m³, m², metro linear e peças", "O stock conta em volume e em peças ao mesmo tempo.", true],
        ["Espécie, secção, qualidade e humidade", "Em cada lote, para não haver trocas.", true],
        ["Cortes e sobras", "Cada corte regista o que sobrou, e as sobras ficam em stock com medida.", true],
        ["Etiquetas por lote", "Código em cada lote para dar saídas mais depressa.", true],
        ["Custo, preço e lucro", "Lucro líquido por venda e exportação para Excel, como já hoje na app.", false],
      ],
    },
    calc: {
      cta: "Calcular uma encomenda por medida",
      h2: "Quanto cobrar por uma encomenda por medida?",
      lead: "Escolhe a madeira, as medidas e o número de peças. O Stock Builder calcula o volume, junta o desperdício de corte e o acabamento, e dá-te o preço com a margem que queres.",
      resultado: "Preço da encomenda",
      controlos: `<label for="cMad">Madeira<select id="cMad"></select></label>
        <div class="mini-in"><label for="cL">Comprimento (mm)<input id="cL" type="number" min="1" value="2400" inputmode="numeric"></label><label for="cW">Largura (mm)<input id="cW" type="number" min="1" value="95" inputmode="numeric"></label><label for="cT">Espessura (mm)<input id="cT" type="number" min="1" value="22" inputmode="numeric"></label></div>
        <div class="mini-in"><label for="cN">Peças<input id="cN" type="number" min="1" value="40" inputmode="numeric"></label><label for="cD">Desperdício<select id="cD"><option value="10">10%</option><option value="15" selected>15%</option><option value="20">20%</option><option value="25">25%</option></select></label><label for="cM">Margem<select id="cM"><option value="20">20%</option><option value="30" selected>30%</option><option value="40">40%</option><option value="50">50%</option></select></label></div>
        <label for="cA">Corte e acabamento por peça (€)<input id="cA" type="number" min="0" step="0.5" value="1.5" inputmode="decimal"></label>`,
      run: ({ $, eur, num, esc, setBig }) => {
        const mads = [["Pinho nacional seco", 395], ["Eucalipto", 330], ["Faia", 980], ["Castanho", 1250], ["Carvalho francês", 1650]];
        const sel = $("#cMad");
        sel.innerHTML = mads.map(([n, p], i) => `<option value="${i}">${esc(n)} · ${num(p)} €/m³</option>`).join("");
        const v = (s) => Math.max(0, Number($(s).value) || 0);
        const go = () => {
          const price = mads[sel.value][1], vol = (v("#cL") * v("#cW") * v("#cT") / 1e9) * v("#cN");
          const volw = vol * (1 + v("#cD") / 100), wood = volw * price, lab = v("#cA") * v("#cN"), cost = wood + lab, total = cost * (1 + v("#cM") / 100);
          setBig(total, (v) => eur(v));
          $("#cRows").innerHTML = [["Volume das peças", num(vol, 3) + " m³"], ["Volume com desperdício", num(volw, 3) + " m³"], ["Madeira", eur(wood, 2)], ["Corte e acabamento", eur(lab, 2)], ["Lucro", "+" + eur(total - cost, 2)], ["Preço por peça", eur(total / Math.max(1, v("#cN")), 2)]]
            .map(([a, b]) => `<div class="row"><span>${a}</span><b>${b}</b></div>`).join("");
        };
        ["#cMad", "#cL", "#cW", "#cT", "#cN", "#cD", "#cM", "#cA"].forEach((s) => $(s).addEventListener("input", go));
        go();
      },
    },
    fluxo: {
      h2: "Da serração ao cliente, com cada corte contado.",
      lead: "Os lotes chegam dos fornecedores, as encomendas chegam com medidas, e as sobras acumulam-se no canto da oficina. Tudo passa a ter registo e valor.",
      passos: [["box", "Compra", "Lote com espécie, secção, humidade e custo."], ["shelf", "Arruma", "No parque, por espécie e secção."], ["saw", "Corta", "Para cada encomenda por medida."], ["recycle", "Aproveita", "As sobras com medida voltam ao stock."], ["truck", "Entrega", "E vês o lucro de cada trabalho."]],
    },
    barras: { titulo: "Madeira vendida este trimestre", dados: [["Pinho", 18.4, "18,4 m³"], ["Eucalipto", 9.6, "9,6 m³"], ["Carvalho", 4.2, "4,2 m³"], ["Castanho", 2.8, "2,8 m³"], ["Faia", 1.1, "1,1 m³"]] },
    cartao: { titulo: "Encomendas de clientes e a fornecedores", texto: "Cada encomenda tem medidas, prazo e estado. Quando a madeira do fornecedor atrasa, vês logo que trabalhos ficam parados.", linhas: [["E-229 · tampo de carvalho", "+182,00 €", true], ["Contraplacado de bétula · atrasado", "afeta 2 trabalhos"]] },
    equipa: {
      h2: "Escritório e oficina, cada um com o seu acesso.",
      lead: "Na oficina registam-se cortes e sobras. No escritório fazem-se orçamentos e encomendas. A gerência vê margens por trabalho e por espécie.",
      cols: ["Gerência", "Oficina", "Comercial"],
      linhas: [["Dar entradas, cortes e sobras", 1, 1, 0], ["Ver a fila de encomendas", 1, 1, 1], ["Fazer orçamentos e encomendas", 1, 0, 1], ["Ver custos e margens", 1, 0, 1], ["Gerir utilizadores", 1, 0, 0]],
      cartoes: [["Parque e armazéns", "Stock separado por parque, armazém ou oficina."], ["Relatório por espécie", "Volume comprado, vendido e sobras de cada madeira."]],
    },
    faq: [
      ["Substitui o meu programa de faturação?", "Não. O Stock Builder trata do stock, das encomendas e das margens. As faturas certificadas continuam a sair do teu programa de faturação."],
      ["Serve para uma carpintaria que só compra madeira?", "Sim. Sabes o que tens em stock, o que gastaste em cada trabalho e quanto ganhaste."],
      ["Converte peças em metros cúbicos?", "O cálculo por medida está nesta página. A conversão automática do stock entre peças e m³ está em desenvolvimento."],
      ["O que já funciona hoje?", "Stock, custo, preço de venda, lucro por venda, finanças e exportação para Excel. O que é específico das madeiras está marcado como em desenvolvimento."],
      ["Os dados da empresa ficam protegidos?", "Cada conta só vê os seus próprios dados, e a regra é aplicada na base de dados, não apenas na app."],
    ],
    contacto: {
      h2: "Procuramos as primeiras serrações, armazéns de madeira e carpintarias.",
      campos: [["fAt", "Atividade", ["Serração", "Armazém de madeiras", "Carpintaria", "Marcenaria", "Outro"]], ["fEnc", "Encomendas por medida por semana", ["Até 5", "5 a 20", "Mais de 20"]]],
      placeholder: "Localidade, que madeiras trabalhas, como controlas o stock hoje…",
    },
  },
];
