# Guia de configuração (passo a passo)

Este guia é para pores a app a funcionar online, no teu telemóvel, sem precisares de programar.
Vais criar duas contas gratuitas:

- **Supabase**: é onde ficam guardados os teus dados (a base de dados e as contas de acesso).
- **Vercel**: é quem põe a app online, com um endereço tipo `app-stock.vercel.app`.

Demora cerca de 15 minutos. Faz os passos pela ordem.

---

## Parte 1 — Supabase (base de dados)

### 1.1 Criar conta e projeto
1. Vai a <https://supabase.com> e carrega em **Start your project**.
2. Entra com **Continue with GitHub** (usa a mesma conta do GitHub).
3. Carrega em **New project**.
4. Preenche:
   - **Name**: `app-stock`
   - **Database Password**: carrega em **Generate a password** e guarda-a num sítio seguro (não vais precisar dela no dia a dia, mas convém não a perder).
   - **Region**: escolhe uma na Europa (ex: *West EU (Ireland)* ou *Central EU (Frankfurt)*).
5. Carrega em **Create new project** e espera 1 a 2 minutos até ficar pronto.

### 1.2 Criar as tabelas
1. No menu da esquerda, abre **SQL Editor**.
2. Carrega em **+ New query** (ou "New SQL snippet").
3. Abre o ficheiro [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) aqui no GitHub, carrega no botão **Copy raw file** (ícone de copiar, no canto superior direito do ficheiro) e cola tudo no editor do Supabase.
4. Carrega em **Run** (canto inferior direito).
5. Deve aparecer **"Success. No rows returned"**. Se aparecer um erro, copia a mensagem e envia-ma.

> Só precisas de fazer isto **uma vez**. Quando houver atualizações à base de dados, vê a secção [Atualizar a base de dados](#atualizar-a-base-de-dados) no fim.

### 1.3 Simplificar o registo (recomendado)
Como a app é só para ti, não precisas de confirmar o email:
1. Menu da esquerda: **Authentication** → **Sign In / Providers** (ou "Providers").
2. Abre **Email** e **desliga** a opção **Confirm email**. Guarda (**Save**).

### 1.4 Copiar as chaves
1. Carrega no botão **Connect** no topo da página (ou vai a **Project Settings** → **API Keys**).
2. Copia estes dois valores para um bloco de notas:
   - **Project URL** — algo como `https://abcdefgh.supabase.co`
   - **Publishable key** — começa por `sb_publishable_...`
     (se só vires uma chave chamada **anon public**, a que começa por `eyJ...`, também serve)

> ⚠️ **Nunca** copies a chave **secret** / **service_role**. Essa é privada e a app não precisa dela.

---

## Parte 2 — Vercel (pôr a app online)

> Faz esta parte **depois de aceitares (merge) o Pull Request** no GitHub, para a Vercel publicar a versão completa.

1. Vai a <https://vercel.com/signup> e escolhe **Continue with GitHub**. Plano: **Hobby** (gratuito).
2. Carrega em **Add New…** → **Project**.
3. Na lista, encontra **app-stock** e carrega em **Import**.
   (Se não aparecer, carrega em "Adjust GitHub App Permissions" e dá acesso ao repositório.)
4. Abre a secção **Environment Variables** e adiciona as duas:

   | Key (nome) | Value (valor) |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | o *Project URL* do passo 1.4 |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | a *Publishable key* do passo 1.4 |

5. Carrega em **Deploy** e espera 1 a 2 minutos.
6. No fim aparece o endereço da tua app (ex: `https://app-stock-xxxx.vercel.app`). Guarda-o.

### 2.1 Dizer ao Supabase qual é o endereço da app
1. No Supabase: **Authentication** → **URL Configuration**.
2. Em **Site URL**, cola o endereço da Vercel e guarda.
3. Mais abaixo, em **Redirect URLs**, carrega em **Add URL**, escreve o endereço da Vercel seguido de `/**`
   (ex: `https://app-stock-tau.vercel.app/**`) e guarda. Isto permite que os links de confirmar conta e de
   recuperar a palavra-passe voltem para a tua app.

---

## Parte 3 — Usar no telemóvel

1. Abre o endereço da app no telemóvel.
2. Carrega em **Criar conta**, põe o teu email e uma palavra-passe (mínimo 8 caracteres).
3. Instala a app no ecrã principal:
   - **iPhone (Safari)**: botão **Partilhar** → **Adicionar ao ecrã principal**.
   - **Android (Chrome)**: menu **⋮** → **Instalar app** (ou "Adicionar ao ecrã principal").

### 3.1 Fechar a porta a desconhecidos (importante)
Depois de criares a tua conta, impede que outras pessoas criem contas na tua app:
1. Supabase → **Authentication** → **Sign In / Providers** (ou "Settings").
2. **Desliga** a opção **Allow new users to sign up** e guarda.

Mesmo que alguém criasse uma conta, nunca veria os teus dados (cada conta só vê o que é seu), mas assim fica tudo mais arrumado.

---

## Atualizar a base de dados

Algumas melhorias precisam de mudar a base de dados. Cada uma vem num ficheiro novo em
[`supabase/migrations/`](supabase/migrations/), numerado por ordem. Para cada ficheiro novo:

1. Supabase → **SQL Editor** → **+ New query**.
2. Copia o conteúdo do ficheiro, cola e carrega em **Run**.
3. Deve aparecer **"Success. No rows returned"**.

Corre o SQL **antes** de aceitares o PR que o traz, para a app nova não arrancar com a base de dados antiga.

| Ficheiro | O que muda |
| --- | --- |
| `0001_init.sql` | Cria todas as tabelas (já feito na configuração inicial) |
| `0002_estado_unico.sql` | Junta condição e estado num só campo, com os níveis da Vinted |
| `0003_catalogo_fotos.sql` | Fotos no catálogo (armazenamento privado) e juntar duplicados |
| `0004_seguranca.sql` | Limites de segurança: preços, tamanho dos textos e só fotos JPG no armazenamento |
| `0005_perfil.sql` | Perfil (nome, tipo de conta), aceitação dos termos e apagar conta |
| `0006_perfil_v2.sql` | Apelido e foto de perfil, e recupera o nome e o tipo de conta dados no registo |
| `0007_fotos_artigos.sql` | Foto em cada artigo (aparece na lista, no artigo e ao editar) |
| `0008_metas.sql` | Meta de vendas do mês (lucro e número de vendas) |

---

## Para correr no computador (opcional, para quem programa)

```bash
cp .env.example .env.local   # e preenche com os valores do passo 1.4
npm install
npm run dev                  # abre http://localhost:3000
```
