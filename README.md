<div align="center">

<img src="public/icon-512.png" alt="Stock Builder logo" width="110" />

# Stock Builder

**Stock and profit management for reselling new and second-hand items**
<br />
Vinted · OLX · Wallapop · Facebook Marketplace · and more

<p>
  <a href="https://app-stock-tau.vercel.app"><img src="https://img.shields.io/badge/Live%20demo-app--stock--tau.vercel.app-111111?style=for-the-badge&logo=vercel&logoColor=white" alt="Live demo" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3FCF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/PWA-installable-5A0FC8?style=flat-square&logo=pwa&logoColor=white" alt="PWA" />
</p>

</div>

---

## ✨ Overview

Stock Builder helps resellers know exactly what they have, what they spent and what they actually earn. It is designed **mobile-first** and can be installed on the phone as an app (PWA).

The visual identity is black and white with a mechanical feel. The logo is an arm flexing its bicep, half real (solid) and half digital (circuit). Green and red are reserved for profit and loss.

> 🇵🇹 The app interface is in Portuguese. To run your own copy, follow the [setup guide](SETUP.md) (in Portuguese).

## 🚀 Features

| | |
|---|---|
| 📦 **Stock** | Add items by brand → model → variant, with category, condition, purchase price and date, where it was bought and where it is listed. Brands and models are deduplicated automatically, so history and averages stay accurate. |
| 💶 **Sales** | Mark an item as sold with price, fees and shipping, and see the **net profit** and margin before confirming. Edit, undo a sale or delete an item. |
| 🔎 **Filters** | In stock / sold / all, category, platform (purchase, listing or sale) and free-text search. |
| 📊 **Finances** | Net profit per month (and per day), revenue, money invested, margin, time to sell, items stuck for 60+ days and best-selling models. |
| 🗂️ **Catalogue** | Brand → model → variant cards with photos, units, sales and profit, plus an average buy vs. sell price chart, renaming and merging duplicates. |
| 🧮 **Purchase simulator** | Type the asking price and get the estimated margin based on your own sales history, and the maximum price to earn 30%. |
| 📤 **Excel export** | Download every item in a file Excel opens directly (also works as a backup). |
| 🔐 **Accounts & security** | Sign-in and sign-up, password recovery, profile and account types, Row Level Security, CSP headers and server-side photo cleaning. |

## 🛠️ Tech stack

- **[Next.js](https://nextjs.org) 16** with App Router and Server Actions
- **[Tailwind CSS](https://tailwindcss.com) 4**
- **[Supabase](https://supabase.com)**: Postgres and authentication, with Row Level Security
- **[Vercel](https://vercel.com)** for hosting

## 🧱 Data model

```
categories ─┐
brands ── models ── variants
              │
            items ──< item_listings >── platforms
              │                            │
            sales ─────────────────────────┘
```

- `items` is each physical unit bought; `sales` stores the sale (price, fees, shipping).
- The `item_overview` view joins everything and computes `net_profit = price − fees − shipping − cost`.
- A trigger keeps `items.status` (`em_stock` / `vendido`) in sync with `sales`.
- Default platforms: Vinted, OLX, Wallapop, Facebook Marketplace, fair / physical store, other.

## 📁 Project structure

```
supabase/migrations/   data model (run in order in the SQL Editor)
src/proxy.ts           refreshes the session and protects pages
src/app/actions.ts     save item, sell, undo, delete
src/app/(app)/         app pages (stock, item, model, finances, catalogue)
src/app/(legal)/       privacy, terms and cookies
src/app/login/         sign in / sign up
src/components/        forms, filters, cards, charts
```

## 💻 Running locally

```bash
cp .env.example .env.local   # add your Supabase URL and anon key
npm install
npm run dev                  # http://localhost:3000
```

Full step-by-step instructions (Supabase, Vercel and environment variables) are in [SETUP.md](SETUP.md). Security notes are in [SEGURANCA.md](SEGURANCA.md).

## 🗺️ Roadmap

- [x] Stock, sales, filters and data model
- [x] Finances dashboard
- [x] Catalogue with photos and price charts
- [x] Purchase simulator and Excel export
- [x] Profile, account types and legal pages
- [ ] Manage platforms and categories (rename, merge duplicates)

---

<div align="center">
  Made by <a href="https://github.com/PedroRocha111">Pedro Rocha</a> · Porto, Portugal
</div>
