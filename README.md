# 搞掂 Gauu Dim (Get it Done)

A Hong Kong local services marketplace. A customer posts a task, local people send offers, the customer picks one and pays, and both sides review each other. The product model follows the spec in the Claude Doc "Hong Kong task marketplace product and architecture spec". All code, copy and branding here are original.

The name is 搞掂 (Gauu Dim) in Chinese and Get it Done in English. Both live in `lib/i18n.ts` (`brandMark`, `brand` and `brandFull`). Trademark and domain checks are still to be done.

## Status

Slices 1 and 2 are built. You can browse tasks, view a task, log in with a Hong Kong mobile number and a one time code, and post a task. Everything is in Traditional Chinese (zh-HK) and English. Tasks are stored in Postgres.

| Area | State |
| --- | --- |
| Browse page with list, map, filters and sort | Done. The list follows the map, with a switch to turn that off |
| Task detail with offers, questions and access details | Done |
| zh-HK and English routing and strings | Done |
| Task photos (thumbnail on the list, gallery and viewer on the task page) | Done for the sample data. Posters can't upload photos yet |
| Task text in both languages, with a show original switch | Sample data has hand written translations. Any other task gets a Translate button once a service key is set |
| Postgres storage, migrations and sample data | Done |
| Phone login with a one time code, sessions, display name | Done, but no real SMS or WhatsApp provider yet |
| App shell (bottom tab bar on phones, header links on desktop) | Done. Tabs are Home, Browse, a raised Post button, Chats and Me. My tasks sits under Me |
| Home screen (search, scrolling category icons, post card, fresh task photo cards, how it works, quick posts) | Done |
| Post a task as one scrolling form with five sections, a live preview and a sticky Post bar | Done. Photo upload is left out for now |
| Browse (photo tiles, category chips, filters sheet with district distance, price and availability) | Done. Filters are a bottom sheet on phones and a side panel on desktop |
| My tasks (the tasks you posted, grouped by status) and My offers (tasks you offered on, with their state) | Done |
| Chats (one private chat per assigned task, between the poster and the person they chose) | Done. It refreshes every few seconds. There are no push notifications yet |
| Me (name, language, log out, shortcuts) | Done. Notifications, payments and task alerts show "Coming soon" |
| Making offers, public questions and replies, accepting an offer, withdrawing, cancelling and completing a task | Done and saved to the database. The static demo keeps these switched off |
| Payments and payouts | Not started |
| Reviews, notifications, admin tools | Not started |

## Sample data

There are 69 invented tasks across 15 categories and all 18 districts, posted by 10 invented people. About two thirds have a translation into the other language, written by hand to stand in for automatic translation. The rest are deliberately left in their original language so you can see both cases. The tasks live in `lib/seed.ts` and `lib/seed-tasks.ts`. When the sample set changes, the app reloads the sample rows on next start and leaves real tasks alone.

## Photos

Most sample tasks have one to four AI-generated photos of typical spaces and items, such as a flat-pack shelf, a worn door handle or a parcel ready for pickup. The demo banner identifies the tasks and profiles as fictional. Photos are reused across sample tasks in the same category.

The sample assets in `public/sample-photos/` contain compressed JPEG photos embedded in SVG files, preserving the image URLs used by existing seed databases and the GitHub Pages export. Which photos each task gets is set in `lib/seed.ts`. Task cards show the first photo and a "+N" count when there are more. The task page has a gallery and a full-size viewer with arrow-key and Escape support. URLs are stored in the `task_photos` table.

Real uploads are not built. They need object storage, size and type limits, stripping of location data from the files, and some form of image moderation before anyone else can see them.

## Translations

A task keeps the language its poster wrote it in. If a translation exists, people reading the site in the other language see it by default, marked "Translated", and the task page has a switch to see the original. Search looks at both versions. Translations sit in the `task_translations` table.

If a task has no translation in the language you are reading, the task page shows a **Translate** button (when a service is configured). One click sends the title and description to DeepL, saves the result in `task_translations` and shows it with the usual "Translated" tag. It happens once per task per language, so later readers get the saved text for free. The code is in `app/[locale]/tasks/[slug]/actions.ts`, and the service sits behind one small interface in `lib/translate/provider.ts`, so Google or another service can be added there.

Set it up by creating a DeepL API Free key and putting it in `DEEPL_AUTH_KEY`, in `.env.local` or in your host's settings. With no key the button simply doesn't appear. Anyone can press the button, so a monthly character cap protects the free allowance. It defaults to 400,000 characters (set `TRANSLATE_MONTHLY_CHAR_LIMIT` to change it), and once it's reached the button says translation is paused until next month. Characters are given back if the service fails. The cap counts calendar months in UTC, which may not line up exactly with DeepL's billing month.

What I tested, using a fake DeepL server and not the real service, because the build environment can't reach DeepL. The request goes to `/v2/translate` with the key in the `Authorization` header, source `EN` or `ZH`, target `ZH-HANT` or `EN-GB`. The result is saved and still there after a reload, the cap pauses the button, and a failing service shows an error and refunds the characters. Check the first real translation by eye when you add a key, and check DeepL's current terms and limits.

The GitHub Pages demo has no server, so it has no Translate button.

## Run it

Needs Node 20 or later.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The root redirects to `/zh-HK/tasks`. Use `/en/tasks` for English.

With no setup, the app runs an in-process Postgres (PGlite) and keeps its files in `.data/pglite`, which is git ignored. The first start creates the tables and loads the invented sample data. Delete `.data` to start again.

In development the login code is printed to the terminal running `npm run dev`. To also show it on the login page, copy `.env.example` to `.env.local` and set `AUTH_DEV_SHOW_CODE=true`.

Other commands are `npm run typecheck`, `npm run build` and `npm start`.

## Static demo on GitHub Pages

`bash demo/build.sh` builds a read-only copy of the site (browse and task pages, invented sample data, no login or posting) into `demo-out/`. It works on a copy, so the real app is untouched. The output is published from the `gh-pages` branch at https://pulseau.github.io/Gauu-Dim/. The sample dates are fixed at build time, so rebuild and push the branch now and then to keep "35 minutes ago" and the due dates looking current.

## Configuration

All settings are environment variables. Put local values in `.env.local`, which is git ignored. Never commit real values, because this repository is public.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | A Postgres connection string. When it's unset, the app uses the in-process database described above. |
| `AUTH_SECRET` | A long random string used to hash one time codes. Required in production, the app refuses to start login without it. |
| `AUTH_DEV_SHOW_CODE` | Set to `true` to show the one time code on the login page. Fine for development and a private pilot with friends. It must never be on once strangers can reach the site. It also switches on the "test version" banner. |
| `DEEPL_AUTH_KEY` | Your DeepL API key. Turns on the Translate button. Keys ending in `:fx` use the free plan host. Never commit it. |
| `TRANSLATE_MONTHLY_CHAR_LIMIT` | Characters translated per month before the button pauses. Defaults to 400000. |
| `SEED_SAMPLE_DATA` | Set to `false` to skip loading the invented sample tasks into an empty database. It also hides the "sample data" banner. |
| `DB_POOL_MAX` | Connections kept open per server instance. Defaults to 1 on Vercel and 5 elsewhere. |
| `PGLITE_DIR` | Where the in-process database keeps its files. Defaults to `.data/pglite`. |

## Free pilot online

A private pilot with friends can run at no cost. It uses Vercel's free Hobby plan (non-commercial use only), a free Neon Postgres database, and the free `*.vercel.app` address. The login code is shown on screen, so nobody needs an SMS provider.

1. **Database.** Create a Neon project in the region closest to Hong Kong, which is Singapore. Copy the pooled connection string. It starts with `postgres://` and the host contains `-pooler`.
2. **Host.** Import this GitHub repository into Vercel as a new project. Leave the build settings alone.
3. **Environment variables.** Add these on the project's Settings, Environment Variables page. Don't put them in the repository or send them in chat.

   | Name | Value |
   | --- | --- |
   | `DATABASE_URL` | The Neon connection string |
   | `AUTH_SECRET` | A long random string, e.g. from `openssl rand -base64 32` |
   | `AUTH_DEV_SHOW_CODE` | `true` |
   | `SEED_SAMPLE_DATA` | `false` |

4. **First visit.** Deploy, then open the site once yourself. The first request creates the tables, so do it before inviting anyone.
5. **Invite people.** Send the link privately. Because the code appears on screen, anyone with the link can log in as any number, so keep it to people you trust. Use `docs/pilot-test-script.md` to guide them.

Neon's free database sleeps when idle, so the first load after a quiet spell can take a few seconds. Moving to real traffic means Vercel Pro, a paid SMS or WhatsApp sender, and turning `AUTH_DEV_SHOW_CODE` off.

## Layout

```
app/[locale]/layout.tsx        Root layout, header, sample data banner
app/[locale]/tasks/page.tsx    Browse page (server) feeding BrowseClient
app/[locale]/tasks/[slug]/     Task detail page
app/[locale]/page.tsx          Home screen (search, categories, fresh tasks)
app/[locale]/tasks/new/        Post a task page and its server action
app/[locale]/my-tasks/         Tasks you posted, grouped by status
app/[locale]/messages/         Chats (empty state)
app/[locale]/account/          Me page, name, language, log out
app/[locale]/login/            Phone number and code login
app/[locale]/welcome/          First login, choose a display name
app/[locale]/auth-actions.ts   Login, name and logout server actions
components/BrowseClient.tsx    Filters, list and map state
components/TaskMap.tsx         MapLibre map and price pins (browser only)
components/TaskCard.tsx        One task in the list
components/TaskTabs.tsx        Offers and questions tabs
components/PostTaskWizard.tsx  Posting form (one scrolling page with a live preview)
components/FiltersSheet.tsx    Browse filters, full screen on phones and a side panel on desktop
components/TabBar.tsx          Bottom tab bar, phones only
components/HomeSearch.tsx      Search box on the home screen
components/Icon.tsx            Original line icons, including one per category
components/LoginForm.tsx       Phone and code form
lib/types.ts                   Domain types
lib/reference.ts               Categories and the 18 districts
lib/seed.ts                    Invented sample data, generated relative to now
lib/seed-db.ts                 Loads the sample data into an empty database
lib/db.ts                      Database adapter (Postgres or PGlite) and migration runner
lib/migrations.ts              Schema, one entry per migration. Never edit one that has shipped.
lib/repository.ts              The only place pages read and write task data
lib/auth.ts                    One time codes, sessions, current user
lib/otp-sender.ts              Delivers codes. Console only for now.
lib/phone.ts                   Hong Kong number validation and formatting
lib/post-task.ts               Posting rules shared by the form and the server action
lib/i18n.ts                    English and zh-HK strings
lib/format.ts                  HKD, dates, relative times
```

## Decisions worth knowing

- **Phone first, own layout.** The layout is designed for a phone and the desktop site is the same pages in a wider frame. Below 720px the header only carries the brand and the language switch, and the bottom tab bar takes over. Patterns were chosen after looking at other service and classifieds apps (a raised centre Post button, search first home, photo cards, chip filters, a posting form that previews the result). The posting form hides the header and tab bar on phones so it fills the screen. Wording, icons and illustrations are original.
- **Posting form and photos.** Photo upload is not in the posting form. It needs file storage and a moderation step first (see the list below). Sample tasks still show photos.
- **Distance filter.** Distance is measured in a straight line from the centre of the chosen district to each task's pin, and only applies once a district is picked.

- **Map tiles.** The map uses the free OpenFreeMap style so it works with no key. Before launch, move to a paid tile provider and check street and building coverage in Hong Kong. The style URL is one constant in `components/TaskMap.tsx`.
- **Locations are approximate on purpose.** Pins show a general area. Exact addresses are meant to be released only after a task is assigned.
- **Task language.** Each task keeps the language its poster wrote it in (`lang`), and the interface language is separate.
- **Data access.** Pages and actions only call functions in `lib/repository.ts` and `lib/auth.ts`. SQL stays in those files. PostGIS is not used yet, locations are plain latitude and longitude columns.
- **Login.** There are no passwords. A 6 digit code is valid for 10 minutes, allows 5 tries and can be re-sent after 30 seconds. Only a hash of the code is stored. Session tokens are random, only their hash is stored, and the cookie is `httpOnly` and `sameSite=lax` (and `secure` in production).
- **Privacy.** Phone numbers are stored so codes can be sent, and are never shown to other users. The display name is the only public identity, and the welcome page asks for a first name plus a surname initial. No HKID numbers are collected anywhere.
- **Pin locations.** A new task's pin is its district centre plus a small repeatable offset, so the map never shows the exact door. The optional landmark text is public, and the form tells people not to enter an address.
- **Posting limits.** Each account can post 10 tasks per 24 hours. This is a basic guard, not abuse protection.
- **No GST or VAT.** Hong Kong has none, so prices are shown as plain HKD amounts.

## Before this goes in front of real people

- Add a real one time code provider in `lib/otp-sender.ts`, such as a WhatsApp Business template with an SMS fallback. Until then, login only works for people who can see the server console or when `AUTH_DEV_SHOW_CODE` is on.
- Check the login limits against real traffic. A phone can ask for 5 codes an hour, one IP address for 15 codes and 40 wrong guesses an hour, and a code allows 5 tries. They sit in `lib/auth.ts` and stop most abuse of a paid SMS route, but they are not a full defence.
- Tell people who post that their title and description may be sent to a translation service, on the posting form and in a privacy notice. Also add IP based limits on the Translate button, since the monthly cap stops overspend but not one person using it all up.
- Add photo upload to the posting flow. It needs object storage, size and type checks, and image moderation first.
- Set `SEED_SAMPLE_DATA=false` on a real deployment. That hides the sample banner and leaves the marketplace empty.
- Check trademark and domain availability for the name.
- Get legal advice on holding customer funds, contractor status and the Personal Data (Privacy) Ordinance before payments or ID checks go in.

## Offers, assignment and chat

- One offer per person per task, enforced by a unique index. A person can withdraw an offer until it is accepted.
- Accepting an offer is one SQL statement that checks the poster, the open status and that the offer belongs to the task, so two clicks can't assign a task twice. The other offers stay on the page and show as not chosen.
- Questions are public. Only the poster can reply, once per question. Questions close when a task is assigned.
- The chat opens when a task is assigned and is readable and writable only by the poster and the chosen person. It stays open after completion. There is no phone number or contact sharing, on purpose.
- Limits per person per 24 hours are 20 offers, 20 questions and 300 chat messages. They are a basic guard and not abuse protection.
- Poster only actions are Accept, Cancel and Mark as complete. Completion is the poster's word for now. It does not release any money.

## Next slices, in order

1. Payment through a provider that supports marketplace payouts. Get legal advice on holding funds first. Payout would hang off the completed status.
2. Two sided reviews after completion, which also feed the rating on profiles.
3. Notifications by WhatsApp, SMS and email, so people hear about offers and messages without opening the site.
4. Photo upload, then profile photos and ID checks.
5. Admin tools for reports, refunds, disputes and blocking people.
6. PostGIS and a search index once there is enough data to need them.
