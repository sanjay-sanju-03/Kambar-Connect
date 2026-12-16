# Kambar-Connect (Kasargod Bus Guide)

Kasargod Bus Guide is a mobile-first, bilingual community web app for scheduled private-bus departure times between **New Bus Stand (Kasargod)** and **Kambar**. It helps passengers see the next bus in both directions at a glance based on their device's local time, and browse or filter the full daily timetable.

> **Note:** This is a community-maintained timetable, not a live GPS tracker. Timings are approximate and buses may be delayed—please allow extra time.

## Features

- **Live Dual-Direction Next Bus**: Shows the next departing bus for both `New Bus Stand → Kambar` and `Kambar → New Bus Stand` simultaneously against a live 1-second local clock.
- **Real-Time Status & Countdowns**: Live countdown badges (`Boarding`, `Soon`, `Upcoming`, `Departed`, or `First bus tomorrow`) that update automatically.
- **Search & Time Filtering**: Filter services by bus operator name, stop, or departures on/after a chosen time.
- **Full Timetable & Trip Details**: Browse all daily services (28 outbound, 27 inbound) and inspect route stops and timing notes.
- **Bilingual UI (English & Malayalam)**: Instant language toggle across all views and labels (`Plus Jakarta Sans` + `Noto Sans Malayalam`).
- **Offline Fallback**: Falls back to the bundled schedule in `src/data.js` if the backend API is unreachable.
- **Protected `/admin` Route**: Email/password sign-in with HTTP-only JWT sessions to edit and save the live schedule JSON.

## Tech Stack

- **Frontend**: React 18, Vite 6, vanilla CSS (`src/styles.css`), Vercel Web Analytics (`@vercel/analytics`)
- **Backend**: Express.js (`server/index.js`) with Node.js ESM
- **Storage**: MongoDB Atlas (optional) or local JSON file (`server/data/schedule.json`)
- **Auth**: `bcryptjs` password hashing + `jsonwebtoken` stored in HTTP-only cookies
- **Deployment**: Ready for Vercel (`vercel.json` + `api/index.js`) or Render (`render.yaml`)

## Project Structure

```text
├── api/index.js              # Vercel serverless entry point
├── server/
│   ├── auth.js               # Admin JWT & bcrypt authentication
│   ├── db.js                 # MongoDB Atlas connection helper
│   ├── index.js              # Express API & static dist server
│   ├── schedule.js           # Schedule reading & normalisation helpers
│   ├── schedule.test.js      # Node built-in test suite
│   └── data/schedule.json    # Local timetable data
├── src/
│   ├── api.js                # /api/schedule fetcher with offline fallback
│   ├── data.js               # Bundled fallback timetable
│   ├── main.jsx              # React SPA (Home, Timetable, Details, Admin)
│   └── styles.css            # Design tokens, responsive layout & animations
├── index.html
├── vite.config.js
├── vercel.json
└── render.yaml
```

## Run Locally

1. Install dependencies:

   ```powershell
   npm install
   ```

2. Create a `.env` file from `.env.example` and configure as needed:

   - `MONGODB_URI` — MongoDB Atlas connection string (optional; without it, the app uses `server/data/schedule.json` and env-based admin credentials)
   - `MONGODB_DB` — Database name (defaults to `kasargod-bus-guide`)
   - `SESSION_SECRET` — Secret key for signing admin JWT cookies
   - `ADMIN_EMAIL` & `ADMIN_PASSWORD` — Admin login credentials

3. Start the Express API server:

   ```powershell
   npm run server
   ```

4. In a second terminal, start the Vite dev server:

   ```powershell
   npm run dev
   ```

5. Open `http://localhost:5173` (Vite proxies `/api` requests to `http://localhost:3001`).

## Scripts

- `npm run dev` — Start Vite development server
- `npm run server` — Start Express API with file watching (`--watch`)
- `npm run build` — Build production frontend bundle to `dist/`
- `npm run preview` — Preview production build locally
- `npm start` — Run Express server serving both `/api` and `dist/`
- `npm run test:server` — Run server unit tests (`node --test server/schedule.test.js`)

## API Endpoints

- `GET /api/health` — Service & database health check
- `GET /api/schedule` — Current schedule and metadata
- `GET /api/routes/:routeId/trips` — Normalised trips for a specific route direction
- `POST /api/suggestions` — Submit a short timetable correction message
- `POST /api/admin/login` — Admin sign-in (sets HTTP-only cookie)
- `POST /api/admin/logout` — Admin sign-out
- `GET /api/admin/session` — Verify active admin session
- `PUT /api/admin/schedule` — Update the live schedule (requires admin auth)
# Kambar-Connect (Kasargod Bus Guide)

Kasargod Bus Guide is a mobile-first, bilingual community web app for scheduled private-bus departure times between **New Bus Stand (Kasargod)** and **Kambar**. It helps passengers see the next bus in both directions at a glance based on their device's local time, and browse or filter the full daily timetable.

> **Note:** This is a community-maintained timetable, not a live GPS tracker. Timings are approximate and buses may be delayed—please allow extra time.

## Features

- **Live Dual-Direction Next Bus**: Shows the next departing bus for both `New Bus Stand → Kambar` and `Kambar → New Bus Stand` simultaneously against a live 1-second local clock.
- **Real-Time Status & Countdowns**: Live countdown badges (`Boarding`, `Soon`, `Upcoming`, `Departed`, or `First bus tomorrow`) that update automatically.
- **Search & Time Filtering**: Filter services by bus operator name, stop, or departures on/after a chosen time.
- **Full Timetable & Trip Details**: Browse all daily services (28 outbound, 27 inbound) and inspect route stops and timing notes.
- **Bilingual UI (English & Malayalam)**: Instant language toggle across all views and labels (`Plus Jakarta Sans` + `Noto Sans Malayalam`).
- **Offline Fallback**: Falls back to the bundled schedule in `src/data.js` if the backend API is unreachable.
- **Protected `/admin` Route**: Email/password sign-in with HTTP-only JWT sessions to edit and save the live schedule JSON.

## Tech Stack

- **Frontend**: React 18, Vite 6, vanilla CSS (`src/styles.css`), Vercel Web Analytics (`@vercel/analytics`)
- **Backend**: Express.js (`server/index.js`) with Node.js ESM
- **Storage**: MongoDB Atlas (optional) or local JSON file (`server/data/schedule.json`)
- **Auth**: `bcryptjs` password hashing + `jsonwebtoken` stored in HTTP-only cookies
- **Deployment**: Ready for Vercel (`vercel.json` + `api/index.js`) or Render (`render.yaml`)

## Project Structure

```text
├── api/index.js              # Vercel serverless entry point
├── server/
│   ├── auth.js               # Admin JWT & bcrypt authentication
│   ├── db.js                 # MongoDB Atlas connection helper
│   ├── index.js              # Express API & static dist server
│   ├── schedule.js           # Schedule reading & normalisation helpers
│   ├── schedule.test.js      # Node built-in test suite
│   └── data/schedule.json    # Local timetable data
├── src/
│   ├── api.js                # /api/schedule fetcher with offline fallback
│   ├── data.js               # Bundled fallback timetable
│   ├── main.jsx              # React SPA (Home, Timetable, Details, Admin)
│   └── styles.css            # Design tokens, responsive layout & animations
├── index.html
├── vite.config.js
├── vercel.json
└── render.yaml
```

## Run Locally

1. Install dependencies:

   ```powershell
   npm install
   ```

2. Create a `.env` file from `.env.example` and configure as needed:

   - `MONGODB_URI` — MongoDB Atlas connection string (optional; without it, the app uses `server/data/schedule.json` and env-based admin credentials)
   - `MONGODB_DB` — Database name (defaults to `kasargod-bus-guide`)
   - `SESSION_SECRET` — Secret key for signing admin JWT cookies
   - `ADMIN_EMAIL` & `ADMIN_PASSWORD` — Admin login credentials

3. Start the Express API server:

   ```powershell
   npm run server
   ```

4. In a second terminal, start the Vite dev server:

   ```powershell
   npm run dev
   ```

5. Open `http://localhost:5173` (Vite proxies `/api` requests to `http://localhost:3001`).

## Scripts

- `npm run dev` — Start Vite development server
- `npm run server` — Start Express API with file watching (`--watch`)
- `npm run build` — Build production frontend bundle to `dist/`
- `npm run preview` — Preview production build locally
- `npm start` — Run Express server serving both `/api` and `dist/`
- `npm run test:server` — Run server unit tests (`node --test server/schedule.test.js`)

## API Endpoints

- `GET /api/health` — Service & database health check
- `GET /api/schedule` — Current schedule and metadata
- `GET /api/routes/:routeId/trips` — Normalised trips for a specific route direction
- `POST /api/suggestions` — Submit a short timetable correction message
- `POST /api/admin/login` — Admin sign-in (sets HTTP-only cookie)
- `POST /api/admin/logout` — Admin sign-out
- `GET /api/admin/session` — Verify active admin session
- `PUT /api/admin/schedule` — Update the live schedule (requires admin auth)
