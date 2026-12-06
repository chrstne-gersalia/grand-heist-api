# SE2 handoff: building the Grand Heist frontend

## Connection

| Item | Value |
|---|---|
| Base URL (production) | https://grand-heist-api-chrstne-gersalia.onrender.com/api/v1 |
| Base URL (local) | http://localhost:3001/api/v1 |
| Contract | Hub Contract v1.3; Swagger UI at `/docs/`, `src/docs/openapi.yaml` |
| CORS | Add the frontend website origin to `CORS_ORIGINS` in the server environment. Include the protocol, such as `https://your-frontend.onrender.com`. |
| Login | Send `POST /auth/login` with the school ID and password. Keep the returned token and send it on protected requests using `Authorization: Bearer <token>`. If the API returns `401`, log in again to get a new token. |
| First request | The free Render server may sleep when unused. The first request can take longer while the server starts. Wait for the response before trying again. |

## Screens and the endpoints they use

| Screen | Endpoints |
|---|---|
| Register and Login | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Player Game | `POST /sessions/:code/players`, `GET /sessions/:code/question`, `POST /sessions/:code/answers`, `GET /sessions/:code/leaderboard` |
| Host Dashboard | `GET /question-sets`, `POST /question-sets`, `POST /sessions`, `GET /sessions/:code`, `PATCH /sessions/:code`, `GET /sessions/:code/players` |

## Known limits and the SE2 backlog

1. The production API uses a free Render server. It may sleep when unused, so the first request can be slow.
2. The frontend must handle invalid or expired tokens by asking the user to log in again.
3. Build and test the frontend screens for account access, player gameplay, and host controls using the API endpoints listed above.