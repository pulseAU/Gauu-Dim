# 搞掂 Gauu Dim (Get it Done)

A Hong Kong local services marketplace. A customer posts a task, local people send offers, the customer picks one and pays, and both sides review each other. The product model follows the spec in the Claude Doc "Hong Kong task marketplace product and architecture spec". All code, copy and branding here are original.

The name is 搞掂 (Gauu Dim) in Chinese and Get it Done in English. Both live in `lib/i18n.ts` (`brandMark`, `brand` and `brandFull`). Trademark and domain checks are still to be done.

## Status

Slice 1 is built. It covers browsing tasks and viewing a task, in Traditional Chinese (zh-HK) and English, using invented sample data.

| Area | State |
| --- | --- |
| Browse page with list, map, filters and sort | Done |
| Task detail with offers, questions and access details | Done |
| zh-HK and English routing and strings | Done |
| Accounts and phone login | Not started |
| Post a task wizard | Not started |
| Making offers, accepting, chat | Not started |
| Payments and payouts | Not started |
| Reviews, notifications, admin tools | Not started |
| Real database | Not started, sample data sits behind `lib/repository.ts` |

## Run it

Needs Node 20 or later.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The root redirects to `/zh-HK/tasks`. Use `/en/tasks` for English.

Other commands are `npm run typecheck`, `npm run build` and `npm start`.

## Layout

```
app/[locale]/layout.tsx        Root layout, header, sample data banner
app/[locale]/tasks/page.tsx    Browse page (server) feeding BrowseClient
app/[locale]/tasks/[slug]/     Task detail page
components/BrowseClient.tsx    Filters, list and map state
components/TaskMap.tsx         MapLibre map and price pins (browser only)
components/TaskCard.tsx        One task in the list
components/TaskTabs.tsx        Offers and questions tabs
lib/types.ts                   Domain types
lib/reference.ts               Categories and the 18 districts
lib/seed.ts                    Invented sample data, generated relative to now
lib/repository.ts              The only place pages read data from
lib/i18n.ts                    English and zh-HK strings
lib/format.ts                  HKD, dates, relative times
```

## Decisions worth knowing

- **Map tiles.** The map uses the free OpenFreeMap style so it works with no key. Before launch, move to a paid tile provider and check street and building coverage in Hong Kong. The style URL is one constant in `components/TaskMap.tsx`.
- **Locations are approximate on purpose.** Pins show a general area. Exact addresses are meant to be released only after a task is assigned.
- **Task language.** Each task keeps the language its poster wrote it in (`lang`), and the interface language is separate.
- **Data access.** Pages only call functions in `lib/repository.ts`. Replacing the seed data with Postgres and PostGIS means rewriting that file, not the pages.
- **No GST or VAT.** Hong Kong has none, so prices are shown as plain HKD amounts.

## Next slices, in order

1. Accounts, phone login with a one time code, one profile for both roles.
2. Postgres and PostGIS behind the repository, with migrations and a seed script.
3. Post a task wizard (title and date, location, details, budget).
4. Offers and public questions, written to the database.
5. Accepting an offer, private chat, and payment through a provider that supports marketplace payouts. Get legal advice on holding funds first.
6. Completion, payout and two sided reviews.
7. Notifications by WhatsApp, SMS and email.
8. Admin tools for reports, refunds and disputes.
