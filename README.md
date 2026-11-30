# go-dojo

A web app for practicing Go against a bot on 9×9, 13×13, and 19×19 boards, with game records and stats.

This project is designed to demonstrate:
- A React + Express app running fully in Docker (development setup)
- A Go engine (rules, ko, suicide, area scoring) shared by the browser and the server
- A bot with three levels that runs in a Web Worker, so the board never freezes
- Saving game records to the server, with an offline fallback that syncs later
- Layered server code: routes, controllers, services, repositories

---

## ✨ Features

- Play against the bot on `/`:
  - Board sizes 9×9, 13×13, and 19×19.
  - Bot levels: Easy, Medium, and Hard.
  - Play black, white, or a random color, with 2–9 handicap stones and any komi.
  - Pass, Undo, Hint, and Resign.
  - Hover or tap a point to see if the move is legal, a self-atari, ko, or suicide, with liberties, captures, and atari for that point.
  - Optional overlays: legal moves, territory estimate, and coordinates.
  - A win probability bar that updates after every move.
  - After two passes in a row, the bot marks likely dead stones. Click a group to change it, then confirm the score.
  - Download the game as SGF to review it in Sabaki or KaTrain.
  - An unfinished game comes back after a page reload.
- See progress on `/stats`: win rate, streaks, average margin and moves, stones captured, time played, the last 20 games, wins and losses by level, board size and color, and the full history with SGF download. Export everything as JSON or reset it.
- Read the rules and training tips on `/rules`.
- Switch between Thai and English.

---

## 🧠 Business Rules

1. Rules are Chinese (area) scoring: stones on the board plus surrounded empty points, plus komi for white. The higher score wins.
2. Suicide is illegal unless the move captures. Retaking a ko immediately is illegal.
3. The game ends after two passes in a row, then goes to the scoring phase. "Resume" goes back to playing.
4. With a handicap of 2 or more, the player must take black, komi becomes `0.5`, and white moves first. Without a handicap, the default komi is `7.5`.
5. Bot levels:
   - **Easy:** picks a random reasonable move 30% of the time, otherwise the best heuristic move with a lot of noise.
   - **Medium:** the best heuristic move (captures, escapes, territory) with a little noise.
   - **Hard:** tries the top 10–12 heuristic moves with random playouts (UCB1) for 1.2–2.2 seconds, depending on board size.
6. The Medium and Hard bots resign when, after 45% of the board's points have been played, their win chance is below 2% and the score gap is over 15 points.
7. After the player passes, the bot also passes when it is ahead and almost all empty points are settled.
8. A hint is a Hard bot search for 1 second (1.5 seconds on 19×19). Undos and hints are counted and saved with the game.
9. Undo works only while the game is in play and the bot is not thinking.
10. When a game is saved, the server replays every move. A game with an illegal move is rejected with `422`. The server, not the browser, sets the result and the captures.
11. Each player keeps at most 1,000 games. When a new game goes over the limit, the oldest one is removed.
12. If the server cannot be reached, the game is saved in the browser and uploaded the next time the stats page loads or a game is saved.

---

## ⚙️ Configuration

Copy the example file, then edit `.env`:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `APP_NAME` | Project name |
| `APP_ENV` | Used in the Docker image tag, such as `go-dojo-server:dev` |
| `CLIENT_PORT` | Web port on the host (default `3000`) |
| `SERVER_PORT` | API port on the host (default `3001`) |
| `CORS_ORIGINS` | Allowed origins, separated by `,`. Use `*` to allow all. |

Set in `docker-compose.yml`:

| Variable | Description |
|---|---|
| `PORT` | Port the API listens on inside the container (`3001`) |
| `DATA_DIR` | Folder where the server keeps `games.json` (default `data`, relative to the server folder). In Docker it is `/app/data`, on the `go-dojo-data` volume, so records survive a rebuild. |
| `VITE_API_URL` | API address that the web app forwards `/api` requests to |

---

## 🚀 How to Run

### 1. Start the containers
```bash
docker compose up -d --build
```

The API and the web app start automatically. The `client` container waits until the `server` health check passes.

### 2. Open the app
- Web app: `http://localhost:3000` (or your `CLIENT_PORT`)
- Health check: `http://localhost:3001/health` (or your `SERVER_PORT`)

Game records are saved in `/app/data/games.json` on the `go-dojo-data` volume.

### 3. After changing code
The `server` and `client` folders are mounted into the containers, so changes show up without a rebuild. The web app reloads by itself. On macOS the server does not, so restart it:
```bash
docker compose restart server
```

After adding or removing a package, rebuild the containers:
```bash
docker compose up -d --build
```

---

## 🔌 API

API paths start with `/api/v1`. The health check is at `/health`.

Every JSON response uses one shape:

```json
{ "status": "ok", "data": {} }
```
```json
{ "status": "error", "message": "Not found" }
```

There is no sign-in. The browser creates a random player id, keeps it in `localStorage`, and sends it in the `X-Player-Id` header (8–64 characters of `A-Z a-z 0-9 _ -`).

| Method | Path | Player id | Description |
|---|---|---|---|
| `GET` | `/health` | No | Health check |
| `GET` | `/api/v1/games` | Yes | Newest games first, in `data.games` (`limit`, default `50`, max `500`) |
| `POST` | `/api/v1/games` | Yes | Save a finished game (`201`) |
| `DELETE` | `/api/v1/games` | Yes | Delete all own games (`200`, empty `data`) |
| `GET` | `/api/v1/games/:id/sgf` | Yes | Download one game as an SGF file (not JSON) |
| `GET` | `/api/v1/stats` | Yes | Own stats summary |

Body of `POST /api/v1/games`:

```json
{
  "size": 9,
  "level": "medium",
  "player": "B",
  "handicap": 0,
  "komi": 7.5,
  "moves": [40, 30, -1, -1],
  "winner": "B",
  "reason": "score",
  "margin": 5.5,
  "black": 47,
  "white": 41.5,
  "duration": 312,
  "undos": 1,
  "hints": 0
}
```

- `moves` are point indexes (`y × size + x`). `-1` is a pass.
- `margin`, `black`, and `white` are `null` when the game ended by resignation.
- `duration` is in seconds.

---

## 📊 Example Output

Server console:

```
2026-11-30T10:30:01.120Z INFO  go-dojo API listening on port 3001 (data: /app/data)
2026-11-30T10:42:17.904Z INFO  SIGTERM received, closing server
```

`GET /api/v1/stats`:

```json
{
  "status": "ok",
  "data": {
    "total": 12,
    "wins": 7,
    "losses": 5,
    "winRate": 0.5833,
    "currentStreak": 2,
    "bestStreak": 3,
    "resignWins": 2,
    "resignLosses": 1,
    "averageMoves": 86,
    "averageWinMargin": 9.5,
    "totalCaptured": 41,
    "totalTime": 4380,
    "byLevel": { "easy": { "wins": 5, "losses": 0 }, "medium": { "wins": 2, "losses": 5 } },
    "bySize": { "9x9": { "wins": 6, "losses": 3 }, "13x13": { "wins": 1, "losses": 2 } },
    "byColor": { "B": { "wins": 4, "losses": 2 }, "W": { "wins": 3, "losses": 3 } },
    "recent": ["loss", "win", "win"]
  }
}
```

- `currentStreak` is positive for wins and negative for losses.
- `totalTime` is in seconds.

---

## 📁 Project Structure

```
go-dojo/
├── client/                      # React + Vite
│   ├── src/
│   │   ├── pages/               # One file per page
│   │   ├── components/          # Board, game, stats, layout, and common parts
│   │   ├── hooks/               # Page state and API calls
│   │   ├── services/
│   │   │   ├── api/             # API calls and offline sync (the only place that knows the URLs)
│   │   │   └── game/            # Game flow and the bot worker client
│   │   ├── workers/             # Bot and analysis Web Worker
│   │   ├── lib/go/              # Go engine: rules, bot, SGF, stats
│   │   ├── context/             # Current game, preferences, and toasts
│   │   ├── i18n/                # Thai and English texts
│   │   ├── constants/           # Defaults and option lists
│   │   ├── enums/
│   │   ├── routes/              # Paths
│   │   └── types/
│   ├── vite.config.ts           # /api proxy to the server
│   └── Dockerfile
├── server/                      # Express
│   ├── src/
│   │   ├── routes/              # Paths and middleware (/health and /api/v1)
│   │   ├── controllers/         # Read the request, call a service, send the response
│   │   ├── services/            # Business logic
│   │   ├── repositories/        # File storage (and an in-memory version)
│   │   ├── middlewares/         # Player id check and error handler
│   │   ├── validators/          # Input validation with zod
│   │   ├── lib/go/              # The same Go engine as the client, without the bot
│   │   ├── utils/               # Logger and HTTP errors
│   │   ├── config/              # Env and settings
│   │   ├── types/               # API response types
│   │   ├── app.ts               # Express app
│   │   └── index.ts             # Start and graceful shutdown
│   └── Dockerfile
├── docker-compose.yml
└── .env.example
```

---

## ⚠️ Known Limitations

- There is no sign-in. The player id lives in `localStorage`, so clearing browser data or switching device starts a new record, and anyone who knows an id can read or delete its games.
- The bot runs in the browser, so the server cannot check who really won. It only checks that every move is legal.
- Records are kept in one JSON file and the whole file is rewritten on every save. This only works for a single server instance.
- `lib/go` is copied in both `client` and `server`, so a rule change has to be made in both places.
- The Docker setup is for development only. There is no production image yet.
- Validation errors return only a short message, such as `Invalid game`, without saying which field is wrong.

---

## 🤖 AI Assistance

- **UX/UI design:** the page layouts, the board, the play and stats screens, and the scoring dialog
- **Formulas:** the bot rules in [🧠 Business Rules](#-business-rules), such as the playout search, the resign and pass checks, and the dead stone guess
- **Translations:** the Thai and English texts in `client/src/i18n/`

---

## 📄 License
MIT License. See [LICENSE](LICENSE).
