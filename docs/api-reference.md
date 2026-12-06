# API reference: Grand Heist API 1.0.0

Generated from `src/docs/openapi.yaml` by `npm run docs:api`. Base URL: `/api/v1`. Try every endpoint in Swagger UI at `/api/v1/docs/`.

Every error answers `{ "error": { "code": "...", "message": "..." } }`. "Login" means the header `Authorization: Bearer <token>`.

## Hub Contract

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/health` | Check API and database health | nothing | 200, 503 |
| GET | `/game-info` | Get Grand Heist game information | nothing | 200 |
| GET | `/results` | Get finished games and player results | X-Hub-Key | 200, 400, 401 |

## Accounts

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/auth/register` | Register a new PLAYER account | nothing | 201, 400, 409 |
| POST | `/auth/login` | Log in and receive a JWT | nothing | 200, 400, 401 |
| GET | `/auth/me` | Get the currently authenticated account | login | 200, 401 |

## Users

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/users` | List all user accounts | login | 200, 401, 403 |
| PATCH | `/users/{id}/role` | Change a user's role | login | 200, 400, 401, 403, 404, 409 |

## Question Sets

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/question-sets` | List question sets owned by the authenticated host | login | 200, 400, 401, 403 |
| POST | `/question-sets` | Create a question set | login | 201, 400, 401, 403 |
| GET | `/question-sets/{id}` | Get a question set | login | 200, 401, 403, 404 |
| PATCH | `/question-sets/{id}` | Update a question set title | login | 200, 400, 401, 403, 404 |
| DELETE | `/question-sets/{id}` | Delete a question set | login | 204, 401, 403, 404 |
| PUT | `/question-sets/{id}/cover` | Upload a question set cover image | login | 200, 400, 401, 403, 404, 413 |

## Questions

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/question-sets/{id}/questions` | List questions in a question set | login | 200, 401, 403, 404 |
| POST | `/question-sets/{id}/questions` | Add a question to a question set | login | 201, 400, 401, 403, 404 |
| PATCH | `/question-sets/{id}/questions/{questionId}` | Update a question | login | 200, 400, 401, 403, 404 |
| DELETE | `/question-sets/{id}/questions/{questionId}` | Delete a question | login | 204, 401, 403, 404 |

## Sessions

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/sessions` | Create a game session | login | 201, 400, 401, 403 |
| GET | `/sessions/{code}` | Get session details using its join code | nothing | 200, 400, 404 |
| PATCH | `/sessions/{code}` | Update session status or current question position | login | 200, 400, 401, 403, 404 |
| GET | `/sessions/{code}/leaderboard` | Get the session leaderboard | nothing | 200, 400, 404 |

## Gameplay

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/sessions/{code}/question` | Get the current question for a session | nothing | 200, 400, 404 |
| POST | `/sessions/{code}/answers` | Submit an answer to the current question | login | 201, 400, 401, 404, 409 |

## Players

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/sessions/{code}/players` | List players in a session | nothing | 200, 400, 404 |
| POST | `/sessions/{code}/players` | Join a session using its join code | login | 200, 201, 400, 401, 404, 409 |

