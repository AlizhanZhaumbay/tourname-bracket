# Tournament Bracket

A web app for single elimination tournaments: Laravel REST API with JWT, React SPA and PostgreSQL. Each runs as a separate Docker Compose service.

## Getting started

```bash
git clone -b hw-4 https://github.com/AlizhanZhaumbay/tourname-bracket.git
cd tourname-bracket
docker compose up -d --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000/api |
| PostgreSQL | `localhost:5432` (`tournament` / `secret`) |

Demo account: **demo@example.com** / **password**.

On first start the backend generates `APP_KEY` and `JWT_SECRET`, runs migrations and seeds demo data (every table has at least 10 records). If a port is busy: `BACKEND_PORT=8001 FRONTEND_PORT=3001 DB_HOST_PORT=5433 docker compose up -d --build`.

## Entities and relationships

- **one-to-one**: user ↔ player (`players.user_id` is unique);
- **one-to-many**: team → players, tournament → matches;
- **many-to-many**: tournaments ↔ teams through `tournament_team` (with `seed`).

## Authentication (JWT)

1. `POST /api/auth/register` or `POST /api/auth/login` returns `access_token`.
2. The token is signed with `JWT_SECRET` (HS256) and holds the user id and expiry time. The server keeps no sessions: it checks the signature and expiry on every request.
3. The client sends `Authorization: Bearer <token>`.
4. The token lives 120 minutes. `POST /api/auth/logout` blacklists it.

All `GET` endpoints are public. All `POST`, `PUT`, `PATCH` and `DELETE` endpoints (except sign up and log in) are in `Route::middleware('auth:api')` and return `401 {"message": "Unauthenticated."}` without a valid token.

## Frontend

React + Vite + React Router in `frontend/`, served by nginx, which proxies `/api` to the backend.

| Route | Access | Page |
|---|---|---|
| `/`, `/tournaments/:id` | public | Tournaments, bracket and standings |
| `/login`, `/register` | guests | Log in, sign up |
| `/profile` | **logged in** | User info and linked player, change username and password |
| `/manage`, `/manage/tournaments/:id` | **logged in** | Create a tournament, register teams, generate the bracket, enter match scores (winner moves on, champion gets confetti) |

- **Token**: stored in `localStorage`; on page load `GET /api/auth/me` restores the user.
- **Route protection**: `ProtectedRoute` redirects guests to `/login` and returns them to the wanted page after log in; `GuestRoute` keeps logged-in users away from `/login` and `/register`.
- **API client**: adds the bearer token; on `401` or token expiry it logs the user out with a "session expired" message.
- **States**: loaders and "Saving…" buttons; `422` errors under form fields, other errors in an alert.

## Endpoints

All URLs start with `/api`. 🔒 means the endpoint needs `Authorization: Bearer <token>`. Without it the answer is `401 Unauthorized`.

`PATCH` changes only the fields you send. `PUT` replaces the whole resource, so all fields must be sent (nullable fields can be `null`), otherwise `422`. Request bodies and example responses for every endpoint are in the Postman collection.

| # | Method | URL | Description |
|---|---|---|---|
| 1 | GET | `/teams` | List teams |
| 2 | POST 🔒 | `/teams` | Create a team |
| 3 | GET | `/teams/{team}` | Get a team with its players |
| 4 | PUT / PATCH 🔒 | `/teams/{team}` | Update a team |
| 5 | DELETE 🔒 | `/teams/{team}` | Delete a team |
| 6 | GET | `/teams/{team}/players` | List players of a team |
| 7 | POST 🔒 | `/teams/{team}/players` | Create a player in a team |
| 8 | GET | `/teams/{team}/matches` | Matches of a team |
| 9 | GET | `/players` | List players |
| 10 | GET | `/players/{player}` | Get a player |
| 11 | PUT / PATCH 🔒 | `/players/{player}` | Update a player or move them to another team |
| 12 | DELETE 🔒 | `/players/{player}` | Delete a player |
| 13 | GET | `/tournaments` | List tournaments |
| 14 | POST 🔒 | `/tournaments` | Create a tournament |
| 15 | GET | `/tournaments/{tournament}` | Get a tournament |
| 16 | PUT / PATCH 🔒 | `/tournaments/{tournament}` | Update a tournament |
| 17 | DELETE 🔒 | `/tournaments/{tournament}` | Delete a tournament |
| 18 | GET | `/tournaments/{tournament}/teams` | List registered teams |
| 19 | POST 🔒 | `/tournaments/{tournament}/teams` | Register a team |
| 20 | DELETE 🔒 | `/tournaments/{tournament}/teams/{team}` | Withdraw a team |
| 21 | POST 🔒 | `/tournaments/{tournament}/bracket` | Generate the bracket |
| 22 | GET | `/tournaments/{tournament}/bracket` | Get the bracket |
| 23 | DELETE 🔒 | `/tournaments/{tournament}/bracket` | Reset the bracket |
| 24 | GET | `/tournaments/{tournament}/matches` | List matches of a tournament |
| 25 | GET | `/tournaments/{tournament}/standings` | Get the standings |
| 26 | GET | `/matches/{match}` | Get a match |
| 27 | PUT / PATCH 🔒 | `/matches/{match}` | Change the match time |
| 28 | PUT 🔒 | `/matches/{match}/result` | Save or fix a result |
| 29 | POST | `/auth/register` | Sign up |
| 30 | POST | `/auth/login` | Log in |
| 31 | POST 🔒 | `/auth/logout` | Log out |
| 32 | GET 🔒 | `/auth/me` | Current user |
| 33 | PATCH 🔒 | `/auth/me` | Change username |
| 34 | PUT 🔒 | `/auth/me/password` | Change password |

## Postman

Import `postman/Tournament-Bracket.postman_collection.json` (`base_url` = `http://localhost:8000/api`). The **Auth** folder logs in and saves the token, which the collection sends in all write requests. Every request has tests and an example response.

## Tests

```bash
docker compose exec backend php artisan test
```

Tests use the separate `tournament_bracket_test` database, so demo data is not touched.
