# Site Stock Builder

Site público de apresentação do Stock Builder, virado para empresas (lojas de usados, telemóveis e eletrónica, revendedores).
É uma única página estática (`index.html`), sem build nem dependências: só HTML, CSS e JavaScript.

## Configurar

No topo de `index.html` há duas linhas para ajustar:

```html
<meta name="sb:app-url" content="https://app-stock.vercel.app">
<meta name="sb:contact-email" content="">
```

- `sb:app-url`: endereço da app. Os botões **Entrar**, **Criar conta** e as páginas legais apontam para aí.
- `sb:contact-email`: email que recebe os pedidos de demonstração. Enquanto estiver vazio, o formulário só mostra uma mensagem de agradecimento (não envia nada).

## Pôr online na Vercel

1. Na Vercel, **Add New → Project** e escolhe este repositório outra vez (fica um segundo projeto, separado da app).
2. Em **Root Directory** escolhe `site`. Framework: **Other**. Não é preciso comando de build.
3. **Deploy**. Depois podes ligar um domínio próprio em **Settings → Domains**.

## Notas

- Os números do painel, do simulador e dos exemplos são **dados de exemplo** e estão marcados como tal na página.
- As funcionalidades para empresas (multi-utilizador, leitura de IMEI, sociedades, relatórios automáticos) aparecem como **Em desenvolvimento**.
- O logótipo é o mesmo de `src/components/logo.tsx`.
