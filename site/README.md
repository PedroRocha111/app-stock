# Site Stock Builder

Site público da marca Stock Builder, com duas páginas estáticas, sem build nem dependências (só HTML, CSS e JavaScript):

- `index.html`: a marca Stock Builder, para revendedores e lojas em geral.
- `lojas/index.html`: **Stock Builder Lojas**, a versão para lojas de telemóveis e informática (IMEI e número de série, retomas, encomendas de transportadoras, equipa).

- `construcao/`, `restauracao/`, `madeiras/`: versões para construção e materiais, restaurantes, e madeiras e carpintarias.

Todas as páginas ligam-se entre si e usam o mesmo logótipo (`favicon.svg` é o ícone da app).

### Páginas de setor

As páginas `construcao/`, `restauracao/` e `madeiras/` são geradas a partir de `_gerador/setores.mjs` (textos, exemplos e calculadoras) e usam `assets/setor.css`. Para mudar um texto ou acrescentar um setor, edita `setores.mjs` e corre na raiz do repositório:

```
node site/_gerador/gerar.mjs
```

Endereços por setor: `/lojas`, `/construcao`, `/restauracao`, `/madeiras`.

## Configurar

No topo de cada página há duas linhas para ajustar (nas páginas de setor geradas, muda em `_gerador/setores.mjs`):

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

Sem custos: o site fica no endereço gratuito da Vercel (por exemplo `stock-builder.vercel.app`, se o nome estiver livre, escolhido em **Settings → Domains**), tal como a app em `app-stock-tau.vercel.app`.

Se um dia quiserem domínio próprio, `stockbuilder.pt` parecia livre em dezembro de 2026 (`stockbuilder.com` e `stockbuilder.app` estão ocupados).
