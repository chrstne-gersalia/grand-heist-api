# Technical specification: Grand Heist API

Version 1.0.0, SE1 final build. Developer: Christine G. Gersalia (chrstne-gersalia), BSCS 3-2. Group: Team 8 (3-2).

## 1. Purpose and scope

Grand Heist is a strategic, push-your-luck trivia heist game designed for the SorSU Bulan Campus Library Game Hub. Players answer questions, earn coins, and compete through game sessions. Hosts create and manage question sets and sessions, while administrators manage user accounts and roles. The Library Game Hub reads the game's information and completed game results through dedicated API endpoints.

SE1 covers the backend REST API, including authentication, authorization, question sets, sessions, players, gameplay, results, database management, and integration with the Library Game Hub. SE2 will add the frontend interface that players, hosts, and administrators can use to interact with the system.

## 2. Architecture

![Architecture](diagrams/architecture.png)

A request enters the Express application and passes through security headers, CORS handling, request logging, and JSON parsing. It is then directed to the appropriate API route. Depending on the route, authentication middleware identifies the current user, role middleware checks permissions, and validation middleware checks the request data. The controller receives the validated request and calls the service, which handles application rules and coordinates with repositories. Repositories access the database through Sequelize models. The response returns through the controller, while errors are handled by the centralized error handler.

| Layer | Folder | Responsibility | Never |
|---|---|---|---|
| Routes | `src/routes` | Defines API endpoints, HTTP methods, middleware, and controller handlers. | Contain database queries or game rules. |
| Validators | `src/validators` | Checks request parameters, query strings, and body fields before controllers run. | Access the database or implement game rules. |
| Controllers | `src/controllers` | Receives requests, calls services, and sends HTTP responses. | Contain complex business logic or direct database queries. |
| Services | `src/services` | Implements application rules, coordinates operations, and handles business decisions. | Handle HTTP response formatting or define database schemas. |
| Repositories | `src/repositories` | Performs database operations and retrieves records using Sequelize. | Handle HTTP requests or decide authorization rules. |
| Models | `src/models` | Defines database tables, fields, relationships, and model-level configuration. | Handle HTTP requests or contain controller logic. |

## 3. Data

The database contains 19 tables. The generated [data dictionary](data-dictionary.md) documents the database tables, columns, data types, and constraints.

![ERD](diagrams/erd.png)

The database enforces data integrity through UNIQUE constraints, CHECK constraints, and foreign keys. These constraints prevent duplicate records, restrict values where applicable, and maintain valid relationships between related records.

Known database constraint errors are translated into application-level responses through `src/errors/constraint-map.js`. For example, `uq_player_nickname` becomes `NICKNAME_TAKEN`, `users_school_id_key` becomes `SCHOOL_ID_TAKEN`, `users_email_key` becomes `EMAIL_TAKEN`, `users_username_key` becomes `USERNAME_TAKEN`, and `sessions_set_id_fkey` becomes `QUESTION_SET_IN_USE`. Other unlisted constraint conflicts return `CONFLICT`.

## 4. Security

| Concern | Decision |
|---|---|
| Passwords | Passwords are hashed using bcryptjs with a configurable number of rounds. Plain-text passwords are not returned by account responses. |
| Login and tokens | Users authenticate through the login endpoint. Successful login returns a signed JWT using HS256. Protected requests use the `Authorization: Bearer <token>` header. Tokens are verified and the current account is retrieved from the database. |
| Roles | The system supports PLAYER, HOST, and ADMIN roles. Role-based middleware protects restricted endpoints. Registration always creates a PLAYER account, and only authorized administrators can manage account roles. |
| Input | Express Validator checks request data. Invalid requests are rejected with `400 VALIDATION_FAILED` before reaching the controller. |
| Your game's trust boundary | The server determines account identity, permissions, game state, player completion, scores, and results. Clients cannot establish their own roles or submit trusted game results simply by changing request data. The server also determines player completion based on the number of distinct questions answered compared with the total questions in the assigned question set. Incorrect answers still count as answered questions, while incomplete players are excluded from final rankings. |
| Browsers (CORS) | CORS allows requests from configured origins in `CORS_ORIGINS`. Helmet provides HTTP security headers. |
| The Hub | The Library Game Hub uses the `X-Hub-Key` header to access protected results. The key is stored in the server environment as `HUB_API_KEY` and compared using a timing-safe comparison. |

## 5. Quality

The Jest test suite is organized into 9 test files: 5 API/HTTP test files and 4 unit test files. The project uses Jest and Supertest to test application behavior and HTTP endpoints. The reported line coverage is 74.43%.

The Week 12 Postman collection contains 44 requests covering question sets, sessions and players, authentication, account management, and role-based access. All requests passed in the recorded Postman run.

The project also provides `npm run check` for automated project checks. It runs `scripts/ci-check.js` and performs the configured checks for the selected week. The check must be run against the designated test database, not the main development or production database.

## 6. Deployment

The API is deployed on Render as a Node.js web service, with a PostgreSQL database hosted in the Singapore region. The deployment configuration is defined in `render.yaml`. The build command is `npm ci`, and the start command is `npm run start:render`, which runs database migrations, creates the configured administrator account, and starts the server.

Live API: https://grand-heist-api-chrstne-gersalia.onrender.com/api/v1

API documentation: https://grand-heist-api-chrstne-gersalia.onrender.com/api/v1/docs/

Health check: https://grand-heist-api-chrstne-gersalia.onrender.com/api/v1/health

The deployment uses Render's free plan. The web service may sleep after inactivity, so the first request after a period of inactivity may take longer. Database availability and free-plan limits depend on Render's current policies. Sensitive environment variables, including database credentials, JWT secrets, and the Hub API key, are configured through the Render dashboard and are not committed to the repository.

## 7. Decisions and their reasons

| Decision | Reason | Alternative not taken |
|---|---|---|
| Use Node.js and Express for the backend API. | JavaScript provides a consistent language for the backend and supports the REST API structure required by the project. The accepted cost is managing asynchronous operations and middleware carefully. | Using a different backend framework or programming language. |
| Use PostgreSQL with Sequelize ORM. | PostgreSQL provides relational constraints and reliable data relationships, while Sequelize simplifies database access and migrations. The accepted cost is maintaining migrations and ORM model definitions. | Using a non-relational database or writing all database queries manually. |
| Use bcryptjs and JWT authentication. | Password hashing protects stored passwords, while JWT supports authenticated API requests without maintaining server-side login sessions. The accepted cost is managing token expiration, signing secrets, and account changes during token validity. | Storing plain-text passwords or using unauthenticated user-identification headers. |
| Use a layered architecture with routes, validators, controllers, services, repositories, and models. | Separating responsibilities makes the code easier to test, maintain, and extend. The accepted cost is having more files and coordinating changes across layers. | Putting all application logic in route handlers or controllers. |
| Use centralized validation and error handling. | Consistent validation and error responses make the API easier to maintain and its behavior more predictable. The accepted cost is maintaining shared middleware and mapping database errors to API responses. | Handling validation and errors separately in every route. |