# Stock Builder

Gestão de stock e rentabilidade para revenda de artigos novos e em segunda mão (Vinted, OLX, Wallapop, Facebook Marketplace…).
Pensada para o telemóvel primeiro e instalável como app (PWA).

Identidade: preto e branco, estética mecânica. O logótipo é um braço a fazer bícep, metade real (sólido) e metade digital (circuito), em `src/components/logo.tsx`. Verde e vermelho ficam reservados para lucro e prejuízo.

👉 **Para pôr a app a funcionar, segue o [guia de configuração](SETUP.md).**

## O que já faz (Fase 1, semana 1)

- **Adicionar ao stock** com marca → modelo → variante, categoria, estado (Novo com etiqueta, Novo sem etiqueta, Muito bom, Bom, Satisfatório, Com defeito), preço e data de compra, onde compraste e onde está anunciado.
- Marcas, modelos e variantes são **reaproveitados automaticamente** (escrever "osprey" ou "Osprey " dá a mesma marca), para os históricos e médias baterem certo.
- **Marcar como vendido** com preço, taxas e portes, e ver o **lucro líquido** e a margem antes de confirmar.
- **Editar**, anular uma venda ou apagar um artigo.
- **Filtros**: em stock / vendidos / todos, categoria, plataforma (compra, anúncio ou venda) e pesquisa por texto.
- Resumo no topo: artigos em stock e valor investido, lucro do mês e lucro total.
- **Finanças**: lucro líquido por mês (e por dia ao tocar num mês), faturado, investido, margem, tempo até vender, artigos parados há mais de 60 dias e os modelos mais vendidos, com filtros por ano, categoria e plataforma.
- **Catálogo** marca → modelo → variante: cartões com foto, unidades, vendas e lucro; em cada nível um gráfico do preço médio de compra vs. venda por mês, mudar o nome, juntar duplicados e tirar ou escolher uma foto.

- **Simulador de compra**: escreves quanto te pedem e a app diz a margem estimada com base nas tuas vendas (variante → modelo → marca) e o preço máximo para ganhares 30%.
- **Exportar para Excel**: descarrega todos os artigos num ficheiro que o Excel abre diretamente (também serve de cópia de segurança).

## Próximos passos (resto da Fase 1)

- Gráficos de preço médio de compra vs. venda ao longo do tempo.
- Simulador de compra ("com base no teu histórico, este artigo dá-te X% de margem").
- Gerir plataformas e categorias (renomear, juntar duplicados).

## Tecnologia

- [Next.js](https://nextjs.org) 16 (App Router, Server Actions) + Tailwind CSS 4
- [Supabase](https://supabase.com) (Postgres + autenticação, com Row Level Security)
- Alojamento na [Vercel](https://vercel.com)

### Estrutura

```
supabase/migrations/               modelo de dados (correr por ordem no SQL Editor)
src/proxy.ts                        renova a sessão e protege as páginas
src/app/actions.ts                  guardar artigo, vender, anular, apagar
src/app/(app)/                      páginas da app (stock, artigo, modelo)
src/app/login/                      entrar / criar conta
src/components/                     formulários, filtros, cartões
```

### Modelo de dados

```
categories ─┐
brands ── models ── variants
              │
            items ──< item_listings >── platforms
              │                            │
            sales ─────────────────────────┘
```

- `items` é cada unidade física comprada; `sales` guarda a venda (preço, taxas, portes).
- A vista `item_overview` junta tudo e calcula `net_profit = preço − taxas − portes − custo`.
- Um trigger mantém `items.status` (`em_stock` / `vendido`) sincronizado com `sales`.
- Plataformas predefinidas: Vinted, OLX, Wallapop, Facebook Marketplace, Feira / Loja física, Outra.

### Desenvolvimento

```bash
cp .env.example .env.local
npm install
npm run dev
```
