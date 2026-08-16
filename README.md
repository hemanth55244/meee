# for mehuu

A private, romantic gift website for Ujala ("Mehuu") — full MERN stack (MongoDB, Express, React, Node). Built with the **Midnight Aurora** design language: deep night gradients, glass cards, glowing script type, floating sparks.

## Stack

| Layer    | Tech                                                                 |
| -------- | -------------------------------------------------------------------- |
| Frontend | React 18 + TypeScript, Vite 5, React Router 6, Tailwind CSS, shadcn/ui, TanStack Query, Zustand |
| Backend  | Express (MVC: routes/controllers/models/middleware/services), Mongoose |
| Database | MongoDB 8                                                             |
| AI       | Backend-only, OpenAI-compatible API (optional key)                    |
| Uploads  | Multer -> Cloudinary (local `/uploads` fallback)                      |

## Structure

```
server/
  src/
    config/site.config.js      <- ALL personal content (edit this)
    config/env.js              <- env vars consumed by the server
    index.js                   <- Express entry
    seed.js                    <- loads config into MongoDB
    models/                    <- Memory, Photo, ChatMessage, MoodEntry, Reason,
                                  Letter, MailboxNote, Term, Tracker
    controllers/               <- content, ai, photo, chat, mood, letter,
                                  mailbox, term, tracker, admin
    routes/api.routes.js       <- content + AI + upload + admin endpoints
    middleware/                <- auth (secret/admin/unlock), rate limit, error, multer
    services/ai.service.js     <- LLM calls + graceful fallbacks
    services/upload.service.js <- Cloudinary or local storage
  uploads/                     <- locally stored photos (fallback mode)
client/
  src/
    main.tsx                   <- app entry (QueryClient, Router)
    App.tsx                    <- routes + layout shell (pages code-split)
    lib/api.ts                 <- typed API client + secret-code storage
    lib/utils.ts               <- cn() helper
    hooks/useApi.ts            <- TanStack Query hooks + mutations
    stores/useAppStore.ts      <- Zustand: mood theme, unlocked flag
    components/                <- ui/ (shadcn), layout/, Reveal
    pages/                     <- Home, Story, Photos, Magic, Chat, Secret,
                                  Letters, Mailbox, Dictionary, Wheel, Streak,
                                  Compliment, Admin
```

## Getting started

```bash
# 1. install everything (npm workspaces)
npm run install:all

# 2. configure the server
cp server/.env.example server/.env

# 3. make sure MongoDB is running (default mongodb://127.0.0.1:27017)
#    then seed content from the config file:
npm run seed

# 4. run server + client together
npm run dev
```

Open http://localhost:5173

## Editing content

All personal content lives in `server/src/config/site.config.js` — names, dates, memories, photo captions, chat seeds, the finale line. After editing:

```bash
npm run seed
```

## The entry gate

The whole app sits behind a full-screen passcode screen at `/` — nothing else renders until it's passed.

- `POST /api/unlock` compares the code **server-side** against `SECRET_CODE`; the real code never reaches the browser.
- On success it returns a short-lived **signed JWT** (`JWT_SECRET`, default 12h) and sets it as an **HttpOnly cookie** (`mehuu_unlock`), so a reload stays unlocked without re-entering.
- `GET /api/unlock/verify` re-checks the cookie on load.
- Wrong tries show a random cute/teasing message (no "incorrect" anywhere), shake the input, and after 3+ fails the server returns a soft hint. The endpoint is rate-limited to **10 attempts / 15 min**.
- Routes: `/` is the gate; the app lives under `/app` (`/app`, `/app/memories`, `/app/photos`, `/app/chat`, `/app/reasons`, `/app/mood`, `/app/poem`, `/app/translate`, `/app/secret`) and redirects to `/` until unlocked.
- Note: the input is text-based (not `inputMode="numeric"`) because `SECRET_CODE` is alphanumeric — a numeric keyboard would make it impossible to type. If you want a numeric-only passcode, set `SECRET_CODE` to digits.

## The app shell

Every feature page renders inside a shared shell (`AppShell`), so navigation and behavior stay consistent:

- **Navigation** comes from a single source of truth, `client/src/lib/nav.ts` — desktop gets a fixed left sidebar, mobile gets a top bar with a slide-out drawer (focus-trapped, Escape to close). Every section pairs an icon with a label.
- **Page transitions** — each route mounts with a subtle fade/slide-in (`PageTransition`, keyed by pathname).
- **Loading states** — every data page shows skeleton placeholders (`<Skeleton>`) while fetching.
- **Empty states** — every list page has a designed empty state (`EmptyState`) so nothing looks broken when a collection is empty.
- **Toasts** — a single global toaster (`useToastStore` + `<Toaster/>` in `AppShell`) replaces per-page toast stacks; all async buttons disable and show busy states while in flight.
- **Accessibility** — a skip-to-content link, `role="main"` landmark, visible focus rings on every control, alt text on all images (including a required caption/alt on photo uploads).

## The secret layer

- Photo uploads and the hidden **Secret** page are gated by a shared code (`SECRET_CODE` in `server/.env`). The client sends it as the `x-secret-code` header from localStorage; it is never shown in the UI.
- On the Photos page, an "add one" button appears after unlocking, letting you upload photos privately.

## Adding photos

Two ways:

1. **Drop a file** into `server/uploads/` and reference it in `site.config.js` (`source: 'uploads/myphoto.jpg'`), then reseed.
2. **Upload via the site** (requires the secret code) or via API:

```bash
curl -X POST http://localhost:5000/api/photos/upload \
  -H "x-secret-code: YOUR_CODE" \
  -F "image=@photo.jpg" -F "caption=a memory"
```

With Cloudinary credentials set in `server/.env`, uploads go to Cloudinary; otherwise they are stored under `server/uploads/` and served at `/uploads/...`.

## AI features

The chat ("ask me anything"), the infinite-reason generator, the memory-to-story rewriter, and mood replies are wired up. **All AI calls happen on the server** — the key never reaches the browser. Endpoints are rate-limited (10/min).

The chat prefers the **Anthropic Messages API** (backend-only `ANTHROPIC_API_KEY`, model `claude-sonnet-4-6`). The relationship context and persona are derived from `server/src/config/site.config.js`, and conversation history is stored server-side in MongoDB (`ChatMessage`) — the frontend only sends the new message.

To enable, provide **your own key** in `server/.env`:

```env
# preferred for chat
ANTHROPIC_API_KEY=your-key-here
ANTHROPIC_MODEL=claude-sonnet-4-6

# fallback for chat + the other generators (Groq, DeepSeek, etc.)
AI_API_KEY=your-key-here
AI_BASE_URL=https://api.groq.com/openai/v1
AI_MODEL=llama-3.3-70b-versatile
```

Without any key the site still works — the AI features degrade to curated fallback lines instead of failing.

## Phase 6 features

Eight advanced ideas shipped on top of the original six:

- **Sealed letters** (`/app/letters`) — write now, read later. A `Letter` model with `unlockDate`; the API only returns the body once the **server clock** passes the date, so the sealed text can't be peeked from the browser. Created via the admin editor.
- **Reciprocal mailbox** (`/app/mailbox`) — notes Mehuu leaves back for you, stored in their own collection (`MailboxNote`) with `from: 'mehuu' | 'you'`. Genuinely two-way; posting requires a valid entry-gate cookie.
- **Mood journal graph** (`/app/mood`) — every mood check-in is logged, and `GET /api/moods/history` aggregates per-day counts rendered with **Recharts** as a small "sky over time" chart.
- **Spin-the-wheel date generator** (`/app/wheel`) — a CSS-animated wheel (8 categories); the landing category triggers a backend AI call (`POST /api/ai/date-idea`) for a specific idea.
- **"Our language" dictionary** (`/app/dictionary`) — a `Term` model; saving a term + rough meaning triggers the AI to expand it into a proper definition entry.
- **Streak / ritual tracker** (`/app/streak`) — a server-side `Tracker` singleton (`lastVisit`, `streak`). Date math happens on the server, so clearing browser storage can't reset it.
- **Compliment jar** (`/app/compliment`) — a server-side visit counter; every `COMPLIMENT_EVERY` (default 5) visits the jar mints a **fresh AI compliment** and resets. In between it returns warm seeded lines.
- **Admin edit mode** (`/app/admin`) — a hidden editor behind its **own password** (`ADMIN_CODE` + `ADMIN_JWT_SECRET`, separate JWT cookie `mehuu_admin`). Simple forms to add/delete memories, photos, reasons, and seal letters — no editing `site.config.js` by hand.

## API overview

| Method | Path                  | Purpose                          | Gated       |
| ------ | --------------------- | -------------------------------- | ----------- |
| GET    | `/api/health`         | Health check                     |             |
| POST   | `/api/unlock`         | Entry gate (returns JWT + cookie)| rate limit  |
| GET    | `/api/unlock/verify`  | Re-check the unlock cookie       | cookie      |
| POST   | `/api/admin/login`    | Admin editor login (own password)| rate limit  |
| GET    | `/api/admin/verify`   | Re-check the admin cookie        | admin cookie|
| POST   | `/api/admin/memories` | Add a memory                     | admin       |
| PATCH  | `/api/admin/memories/:id` | Update a memory              | admin       |
| DELETE | `/api/admin/memories/:id` | Delete a memory              | admin       |
| POST   | `/api/admin/photos`   | Add a photo                      | admin       |
| PATCH  | `/api/admin/photos/:id` | Update a photo                | admin       |
| DELETE | `/api/admin/photos/:id` | Delete a photo                | admin       |
| POST   | `/api/admin/reasons`  | Add a reason                     | admin       |
| PATCH  | `/api/admin/reasons/:id` | Update a reason               | admin       |
| DELETE | `/api/admin/reasons/:id` | Delete a reason               | admin       |
| POST   | `/api/admin/letters`  | Seal a letter (unlockDate)       | admin       |
| DELETE | `/api/admin/letters/:id` | Delete a sealed letter        | admin       |
| GET    | `/api/site`           | Static copy from config          |             |
| GET    | `/api/memories`       | Memories incl. constellation `x`/`y` |          |
| GET    | `/api/photos`         | Photo gallery                    |             |
| GET    | `/api/reasons`        | Seeded reasons                   |             |
| GET    | `/api/letters`        | Sealed letters (body only when unlocked) |     |
| GET    | `/api/mailbox`        | Two-way mailbox notes            |             |
| POST   | `/api/mailbox`        | Leave a note                     | unlock      |
| GET    | `/api/terms`          | Our-language dictionary          |             |
| POST   | `/api/terms`          | Add a term (AI expands it)       | unlock + rate limit |
| GET    | `/api/streak`         | Current streak + jar state       |             |
| POST   | `/api/streak/visit`   | Record a session (server date math) | unlock  |
| GET    | `/api/compliment`     | Compliment (fresh AI every N visits) |         |
| GET    | `/api/moods`          | Saved mood entries               |             |
| GET    | `/api/moods/history`  | Per-day mood counts (for the chart) |          |
| GET    | `/api/messages`       | Chat seed messages               |             |
| GET    | `/api/ai/status`      | Whether an AI key is configured  |             |
| GET    | `/api/secret/verify`  | Validates the secret code        | secret code |
| POST   | `/api/ai/reason`      | Generate a new reason            | rate limit  |
| POST   | `/api/ai/story`       | Rewrite a memory as a story      | rate limit  |
| POST   | `/api/ai/chat`        | Chat reply (alias for chat/generate) | rate limit |
| POST   | `/api/ai/date-idea`   | Date idea for a wheel category   | rate limit  |
| POST   | `/api/chat/generate`  | Chat reply (server-owned history)     | rate limit |
| POST   | `/api/moods`          | Save a mood entry                |             |
| POST   | `/api/moods/reply`    | Reply to a mood                  | rate limit  |
| POST   | `/api/photos/upload`  | Upload a photo (multipart)       | secret code |

The earlier standalone prototype is preserved under `legacy/` (single-file `static-prototype.html`, plain-JS client in `client-js/`, old server in `server-old/`).

## Deployment

### Folder structure (final)

```
for-mehuu/
  client/                  # React + TS + Vite frontend (builds to client/dist)
    src/                   # pages, components, hooks, stores, lib
    vite.config.ts         # dev proxy + allowedHosts; build is static output
  server/                  # Express API (MVC)
    src/
      index.js             # entry: app.listen
      app.js               # express app (CORS, cookie, /uploads, /api)
      seed.js              # load site.config.js into MongoDB
      config/env.js        # all env vars consumed by the server
      config/site.config.js# ALL personal content (names, memories, photos, chat)
      models/              # Memory, Photo, ChatMessage, MoodEntry, Reason
      controllers/         # content, ai, photo, chat, mood, auth
      routes/api.routes.js # all /api endpoints
      middleware/          # auth (secret code), rate limit, error, multer
      services/            # ai.service.js, upload.service.js
    uploads/               # local photo fallback (Cloudinary recommended in prod)
    .env.example           # template — copy to .env, never commit .env
  legacy/                  # earlier single-file prototypes (not deployed)
```

### Run / build commands

**Local development** (MongoDB must be running locally first):

```bash
npm run install:all          # install root + both workspaces
cp server/.env.example server/.env   # then fill in your values
npm run seed                 # load content into MongoDB
npm run dev                  # server on :5000 + client on :5173 (concurrently)
```

Then open http://localhost:5173 — Vite proxies `/api` and `/uploads` to the backend.

**Build (production artifacts):**

```bash
# frontend -> client/dist
cd client && npm run build

# backend -> runs with plain node (no build step)
cd server && npm start       # reads PORT from env
```

**Production run (one host serving both):** the simplest option — build the client, serve `client/dist` from the Express server, and skip Vercel entirely. To do that, add static serving in `server/src/app.js` (`app.use(express.static('<path to client/dist>'))` with a history fallback to `index.html`) and you have a single process, same-origin cookies (`COOKIE_SAME_SITE=lax`), no CORS.

**Production run (two hosts — the split setup below):** set `VITE_API_URL` in the frontend build, deploy backend on Render/Railway, frontend on Vercel/Netlify (see env vars below).

### Recommended hosting (low-cost, private)

| Piece     | Recommended host         | Why                                                         | Cost            |
| --------- | ------------------------ | ------------------------------------------------------------ | --------------- |
| Frontend  | Vercel or Netlify        | Static build from `client/`; free tier, auto HTTPS, previews | $0              |
| Backend   | Render (Web Service) or Railway | Small Node container; free/low tiers, env dashboard     | ~$0–$7/mo       |
| Database  | MongoDB Atlas            | Free M0 cluster, never on your laptop                        | $0              |
| Images    | Cloudinary               | Free tier (~25GB storage) — required for Render since its disk is ephemeral | $0 |

Caveats for the two-host setup:
- Render's filesystem is **ephemeral** — do NOT rely on `server/uploads/` there; configure Cloudinary so photo uploads are stored remotely.
- The frontend and backend are different origins, so set `COOKIE_SAME_SITE=none` + `COOKIE_SECURE=true` in the backend, and `CLIENT_ORIGIN` to the frontend URL.
- Seed images referenced by `site.config.js` (`source: 'uploads/...'`) live in the repo under `server/uploads/`; upload new photos via the site (secret code) so they go to Cloudinary.

### Environment variables (set in host dashboards — never committed)

**Backend host (Render/Railway):**

```env
NODE_ENV=production
PORT=10000                      # Render/Railway set this for you
MONGO_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/for_mehuu
SECRET_CODE=<the entry-gate + secret-layer code>
JWT_SECRET=<long random string — separate from SECRET_CODE>
COOKIE_SECURE=true
COOKIE_SAME_SITE=none           # cross-origin frontend
CLIENT_ORIGIN=https://<your-frontend-domain>
ADMIN_CODE=<a separate password for the hidden /admin editor>
ADMIN_JWT_SECRET=<long random string — separate from JWT_SECRET>
COMPLIMENT_EVERY=5
AI_API_KEY=<your OpenAI-compatible key, e.g. Groq>
ANTHROPIC_API_KEY=<your Anthropic key>   # preferred for chat
CLOUDINARY_CLOUD_NAME=<...>
CLOUDINARY_API_KEY=<...>
CLOUDINARY_API_SECRET=<...>
```

**Frontend host (Vercel/Netlify) — build-time:**

```env
VITE_API_URL=https://<your-backend-domain>   # no trailing slash
```

`VITE_API_URL` is read at build time and baked into `client/dist` — if you change it, redeploy the frontend. Copy `client/.env.example` → `client/.env` locally and reference the same variable.
