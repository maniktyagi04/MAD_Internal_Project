# SquadUp

Full-stack gaming and hackathon LFG platform: Expo + React Native (web, iOS, Android) frontend, Express + Socket.io backend, PostgreSQL (Neon) with Drizzle ORM.

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React Native, Expo SDK 57, Expo Router, TypeScript, NativeWind (Tailwind CSS), React Native Web |
| Realtime client | socket.io-client |
| Icons / assets | lucide-react-native, expo-linear-gradient, expo-clipboard |
| Session storage | expo-secure-store with localStorage fallback on web |
| Backend | Node.js 22, Express, TypeScript, Socket.io, bcryptjs, jsonwebtoken, zod |
| Database | PostgreSQL on Neon, Drizzle ORM + drizzle-kit |

## Layout

```
squadup/
├── frontend/
│   ├── app/                    # Expo Router routes (landing, auth, onboarding, tabs, lobby, player)
│   ├── components/             # Brand emblem, avatar, chips, buttons, lobby card, toggle
│   ├── context/AuthContext.tsx # JWT session, onboarding and demo login
│   ├── services/               # api client, socket client, secure storage, shared types
│   └── theme/tokens.ts         # Colours, realm styles, onboarding option lists
└── backend/
    ├── src/db/                 # Drizzle schema, client and seeder
    ├── src/routes/             # auth, users, lobbies
    ├── src/sockets/            # Socket.io lobby namespace
    ├── src/jobs/               # 15s auto-dissolve worker
    └── src/server.ts           # Express + Socket.io entrypoint
```

## 1. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run db:push
npm run db:seed
npm run dev
```

`DATABASE_URL` points at the Neon instance, `PORT=5000`, plus `JWT_SECRET` and an optional `CLIENT_ORIGIN`.

The API listens on `http://127.0.0.1:5000` with `GET /health`.

## 2. Frontend

```bash
cd frontend
npm install
npm run web
```

Create `frontend/.env` only if the API is not on the default host:

```
EXPO_PUBLIC_API_URL=http://127.0.0.1:5000
```

On native simulators the app derives the API host from the Expo dev server host automatically.

## Demo account

```
kai@squadup.gg / SquadUp123!
```

The signup and login screens both expose a **Quick Demo Login (KAI_VALO)** button.

Seeded content: KAI_VALO, ViperQueen, ShadowStrike, NovaByte, PixelRonin, four live lobbies (Valorant, Hackathon, Free Fire, BGMI), squad comms threads and KAI_VALO's recent Valorant matches.

## API surface

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/auth/signup` | Create account, returns JWT + user |
| POST | `/api/auth/login` | Verify credentials, marks user online, returns JWT + user |
| GET | `/api/auth/me` | Current profile from Bearer token |
| PATCH | `/api/users/onboarding` | Save realms, tag, rank, role, voice prefs, sets `onboarding_completed` |
| GET | `/api/users/:id` | Player profile, stats, trust endorsements, match history |
| GET | `/api/lobbies` | Feed filtered by category, search, mic and ranked |
| POST | `/api/lobbies` | Create lobby, unique `#SQ-XXXX`, auto expiry |
| GET | `/api/lobbies/:id` | Lobby detail with members and messages |
| POST | `/api/lobbies/:id/join` | Join squad, system message, live broadcast |
| PATCH | `/api/lobbies/:id/ready` | Toggle ready state |

Socket events: `room:join`, `room:leave`, `chat:send` → `chat:new_message`, `member:ready_changed`, `lobby:launch_game` → `lobby:game_started`, `lobby:created`, `lobby:updated`, `lobby:dissolved`.

The worker in `backend/src/jobs/autoDissolve.ts` sweeps every 15 seconds and dissolves expired lobbies.

## Scripts

| Location | Command | Effect |
| --- | --- | --- |
| backend | `npm run dev` | tsx watch server |
| backend | `npm run build` / `npm start` | Compile to `dist` and run |
| backend | `npm run db:push` | Apply Drizzle schema |
| backend | `npm run db:seed` | Seed demo data |
| frontend | `npm run web` | Expo web dev server |
| frontend | `npm run ios` / `npm run android` | Native simulators |
| frontend | `npm run typecheck` | TypeScript check |
