# Site Stock Builder

Site público da marca Stock Builder, com duas páginas estáticas, sem build nem dependências (só HTML, CSS e JavaScript):

- `index.html`: a marca Stock Builder, para revendedores e lojas em geral.
- `lojas/index.html`: **Stock Builder Lojas**, a versão para lojas de telemóveis e informática (IMEI e número de série, retomas, encomendas de transportadoras, equipa).

As duas páginas ligam-se entre si e usam o mesmo logótipo (`favicon.svg` é o ícone da app).

## Configurar

No topo de `index.html` e de `lojas/index.html` há duas linhas para ajustar (iguais nas duas):

```html
<meta name="sb:app-url" content="https://app-stock-tau.vercel.app">
<meta name="sb:contact-email" content="">
```

- `sb:app-url`: endereço da app. Os botões **Entrar**, **Criar conta** e as páginas legais apontam para aí.
- `sb:contact-email`: email que recebe os pedidos de demonstração. Enquanto estiver vazio, o formulário só mostra uma mensagem de agradecimento (não envia nada).

## Pôr online na Vercel

1. Na Vercel, **Add New → Project** e escolhe este repositório outra vez (fica um segundo projeto, separado da app).
2. Em **Root Directory** escolhe `site`. Framework: **Other**. Não é preciso comando de build.
3. **Deploy**. Depois podes ligar um domínio próprio em **Settings → Domains**.

## Domínio

Sugestão: `stockbuilder.pt` para o site, com a versão para lojas em `stockbuilder.pt/lojas` (já funciona assim, sem custo extra) ou num subdomínio `lojas.stockbuilder.pt`. A app pode ficar em `app.stockbuilder.pt`.

## Notas

- Os números do painel, do simulador e dos exemplos são **dados de exemplo** e estão marcados como tal na página.
- As funcionalidades para empresas (multi-utilizador, leitura de IMEI, sociedades, relatórios automáticos) aparecem como **Em desenvolvimento**.
- O logótipo é o mesmo de `src/components/logo.tsx`.
