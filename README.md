
# Grand Heist API

![CI](https://github.com/chrstne-gersalia/grand-heist-api/actions/workflows/ci.yml/badge.svg)

Backend API for **Grand Heist**, a tournament game for the SorSU Bulan Campus library.

CS 313 Software Engineering 1, A.Y. 2026-2027.

- Developer: Christine G. Gersalia ([chrstne-gersalia](https://github.com/chrstne-gersalia)), BSCS 3-2
- Group and game concept: Team 8 (3-2) - Grand Heist

This is my own build of my group's game concept. Every commit in this repository was made by me, with Git, on my own computer or in my own Codespace.

## Live Deployment

Live API:
https://grand-heist-api-chrstne-gersalia.onrender.com/api/v1

[API Documentation (Swagger UI)](https://grand-heist-api-chrstne-gersalia.onrender.com/api/v1/docs/)

[Live Health Check](https://grand-heist-api-chrstne-gersalia.onrender.com/api/v1/health)

## Tech stack

| Layer | Tool |
|---|---|
| Runtime | Node.js 22 LTS or newer |
| Web framework | Express 5 |
| Database | PostgreSQL 16 or newer |
| ORM and migrations | Sequelize 6 with sequelize-cli |

## Setup

```bash
git clone https://github.com/chrstne-gersalia/grand-heist-api.git
cd grand-heist-api
npm install
```

Copy `.env.example` to `.env`, then put your own PostgreSQL password in `DB_PASSWORD`.

```bash
npm run db:create
npm run db:migrate
npm run db:seed
npm run db:check
npm run dev
```

## Demo accounts

The demo password for accounts with a null `password_hash` is:

- Password: `GrandHeist123`

The `demo-passwords` seeder updates only users whose `password_hash` is null. Existing demo accounts with placeholder hashes are not changed.

## Environment variables

| Key | Example | Purpose |
|---|---|---|
| NODE_ENV | development | Which config block to use |
| PORT | 3001 | Port the API listens on (the library assigns the final port at deployment) |
| DB_HOST | 127.0.0.1 | PostgreSQL host |
| DB_PORT | 5432 | PostgreSQL port |
| DB_NAME | your_game_slug | Database name: your game slug, with underscores |
| DB_USER | postgres | Database user |
| DB_PASSWORD | (your own) | Database password. Never commit this. |
| HUB_API_KEY | (your own key) | Key the Library Game Hub sends to read results. The library gives the real one at deployment. |
| JWT_SECRET | (your own secret) | Secret used to sign authentication tokens |
| JWT_EXPIRES_IN | 1h | JWT expiration |
| BCRYPT_ROUNDS | 10 | Password hashing cost |
| CORS_ORIGINS | (allowed origins) | Allowed cross-origin request origins |

Never commit `.env`, passwords, JWT secrets, or the live Hub API key.

## Endpoints

Base URL: `http://localhost:3001/api/v1`

### Hub Contract v1.2

| Method | Path | Purpose | Who may call |
|---|---|---|---|
| GET | `/health` | Check API and database status | Anyone |
| GET | `/game-info` | Get game information | Anyone |
| GET | `/results` | Get finished game results | Library Game Hub (requires `X-Hub-Key`) |

### Authentication and Accounts

| Method | Path | Purpose | Who may call |
|---|---|---|---|
| POST | `/auth/register` | Register an account | Anyone |
| POST | `/auth/login` | Log in and receive a JWT | Anyone |
| GET | `/auth/me` | Get the authenticated user's account | Authenticated user |
| GET | `/users` | List user accounts | Admin |
| PATCH | `/users/:id/role` | Change a user's role | Admin |

Protected endpoints use JWT Bearer authentication.

### Module 1 - Question Sets

| Method | Path | Purpose | Who may call |
|---|---|---|---|
| POST | `/question-sets` | Create a question set | Host |
| GET | `/question-sets` | List question sets | Host |
| GET | `/question-sets/:id` | View a question set | Owning host |
| PATCH | `/question-sets/:id` | Update a question set | Owning host |
| DELETE | `/question-sets/:id` | Delete a question set | Owning host |

### Module 2 - Sessions and Players

| Method | Path | Purpose | Who may call |
|---|---|---|---|
| POST | `/sessions` | Create a game session | Host |
| GET | `/sessions/:code` | View a game session | Anyone with the session code |
| PATCH | `/sessions/:code` | Change session status | Session host |
| POST | `/sessions/:code/players` | Join a game session | Player |
| GET | `/sessions/:code/players` | List session players | Anyone with the session code |
| GET | `/sessions/:code/question` | Get the current question | Anyone with the session code |
| POST | `/sessions/:code/answers` | Submit an answer | Player |
| GET | `/sessions/:code/leaderboard` | Get the session leaderboard | Anyone with the session code |

## What "completed" means in my game

A player is considered completed when they have submitted an answer to every question in the question set assigned to the game session, regardless of whether their answers are correct or incorrect.

The number of distinct questions answered by the player must equal the total number of questions in that session's question set. This completion rule is used by both the session leaderboard and the results endpoint.

Players who have not answered every question are marked as incomplete and do not receive a rank or appear on the podium.

## Tables

The results endpoint uses the following database tables:

- `sessions`: Provides the game join code, status, start time, end time, and assigned question set.
- `players`: Provides the player's nickname, session membership, player ID, and final score.
- `users`: Provides each player's school ID.
- `questions`: Provides the total number of questions in the session's assigned question set.
- `answers`: Provides the player's submitted answers, used to determine whether the player completed the game.

## Database scripts

| Command | What it does |
|---|---|
| `npm run db:migrate` | Runs migrations that have not run yet |
| `npm run db:migrate:status` | Lists every migration as up or down |
| `npm run db:seed` | Loads the seed data |
| `npm run db:check` | Counts the rows in every table |
| `npm run db:reset` | Empties the database, rebuilds every table and reloads the seed data |
| `npm run check` | Runs the same automatic check that GitHub runs after every push |

**Warning:** `npm run db:reset` is destructive. Do not run it against the live production database.

## How to run the tests

Run the complete test suite:

```bash
npm test
```

Run tests with coverage:

```bash
npm run test:coverage
```

The tests use a separate test database (`grand_heist_test`). The Jest global setup rebuilds this database before running tests. The main development database is not affected.

Current test coverage: 74.43% lines.

## Deploying to Render

The Grand Heist API is deployed on [Render](https://render.com/) using the repository's `render.yaml` Blueprint.

### Deployment configuration

The Render Blueprint uses the following environment variables:

- `HUB_API_KEY`: A long, randomly generated key used by the Library Game Hub.
- `CORS_ORIGINS`: Allowed origins for cross-origin requests.
- `ADMIN_SCHOOL_ID`: School ID of the initial administrator.
- `ADMIN_PASSWORD`: Initial administrator password.

Configure the required secret values in Render when creating or updating the Blueprint. Do not commit these values to the repository.

### Verify deployment

Open the live health endpoint:

https://grand-heist-api-chrstne-gersalia.onrender.com/api/v1/health

A successful response should show:

- API status: `ok`
- Database status: `up`

The interactive API documentation is available at:

https://grand-heist-api-chrstne-gersalia.onrender.com/api/v1/docs/

Check the Render dashboard for the database expiration date and availability, especially when using a free database plan.

### Wake the service

Render free web services may sleep after periods of inactivity. Open the health endpoint to wake the service. The first request may take longer while the service starts.

## Repository

Source code and project history:

https://github.com/chrstne-gersalia/grand-heist-api

## Project Portfolio

### Documentation
- [Development Journey](docs/development-journey.md)
- [Technical Specification](docs/technical-spec.md)
- [Data Dictionary](docs/data-dictionary.md)
- [API Reference](docs/api-reference.md)
- [User Guide](docs/user-guide.md)
- [SE2 Handoff](docs/se2-handoff.md)

### System Diagrams
- [Use Case Diagram](docs/diagrams/use-case.png)
- [Class Diagram](docs/diagrams/class.png)
- [Sequence Diagram](docs/diagrams/sequence.png)
- [Activity Diagram](docs/diagrams/activity.png)
- [Entity Relationship Diagram](docs/diagrams/erd.png)
- [Architecture Diagram](docs/diagrams/architecture.png)