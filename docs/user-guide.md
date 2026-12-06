# User guide: Grand Heist API

How each kind of user works with the API. Base URL: https://grand-heist-api-chrstne-gersalia.onrender.com/api/v1. Every endpoint can be tried in Swagger UI at `/docs/`.

## Players

1. Create an account using `POST /auth/register`. Provide your school ID, name, and password. New accounts are assigned the PLAYER role.
2. Log in using `POST /auth/login`. Copy the token from the response and send it in the `Authorization: Bearer <token>` header when using protected endpoints.
3. Join a game using `POST /sessions/:code/players`. Enter the six-digit session code and your chosen nickname. A new player receives `201 Created`. If your account already joined that session, you can rejoin and receive `200 OK` with `rejoined: true`. New players cannot join after the host starts the game.
4. When the host starts the game, get the current question using `GET /sessions/:code/question`. Submit your answer using `POST /sessions/:code/answers`. Correct answers can earn points based on the time taken. Each player can answer a question only once.
5. Check the leaderboard using `GET /sessions/:code/leaderboard`. It shows player scores and whether each player has completed all questions.

A player counts as having completed a game after answering all questions in that session. Correct and wrong answers both count as answered questions. Players who have not answered every question are not marked as completed.

## Hosts

1. Prepare the game content by creating a question set using `POST /question-sets`. Add questions using `POST /question-sets/:id/questions`. You can also update or remove questions and upload a cover image. Only the host who owns the question set can manage it.
2. Start a game using `POST /sessions` with the question set ID. The API creates a six-digit session code. Share this code with the players while the session is waiting.
3. Start the game by updating the session using `PATCH /sessions/:code` and setting its status to `playing`. Players can now answer the current question. Move to the next question by updating `current_position`. All players must answer the current question before you can advance. End the game by setting the status to `ended`.

## Admins

Admins can view registered accounts using `GET /users` and change account roles using `PATCH /users/:id/role`. Only ADMIN accounts can access these endpoints. An admin cannot change their own role.

On a new server, the first admin account is created using the `ADMIN_SCHOOL_ID` and `ADMIN_PASSWORD` environment variables. Keep these values private and configure them in the server environment.

## The Library Game Hub

The Library Game Hub can retrieve finished games using `GET /results` with the `X-Hub-Key` header. The key must match the server's configured Hub key.

Use `?since=` to request results from a date and time onward. The value must be a valid date/time.

Each game result includes its session code, end time, players, and podium. Player records include school ID, nickname, score, and completion status. Incomplete players are not included in the completed-player results.

## When something goes wrong

The API returns errors in a standard format with an error code and message. Some errors you may encounter are:

- `VALIDATION_FAILED` - One or more inputs are missing or invalid.
- `INVALID_CREDENTIALS` - The school ID or password is incorrect.
- `INVALID_TOKEN` - The login token is invalid or expired.
- `UNAUTHORIZED` - You need to log in first.
- `FORBIDDEN` - Your account does not have permission to perform the action.
- `NOT_FOUND` - The requested resource does not exist.
- `SESSION_NOT_FOUND` - The session code does not exist.
- `SESSION_NOT_JOINABLE` - The game has already started, so new players cannot join.
- `SESSION_ENDED` - The game has already ended.
- `SESSION_FULL` - The session has reached its player limit.
- `SESSION_NOT_RUNNING` - The session must be playing before you can view or answer the current question.
- `NO_CURRENT_QUESTION` - There is no active question.
- `NOT_CURRENT_QUESTION` - The submitted question is not the active question.
- `ALREADY_ANSWERED` - You have already answered that question.
- `INVALID_CHOICE` - The selected answer does not belong to the question.
- `INVALID_SESSION_STATUS_TRANSITION` - The requested session status change is not allowed.
- `QUESTION_NOT_COMPLETED` - All players must answer the current question before the host can advance.
- `INVALID_SINCE` - The date/time value in the Hub results request is invalid.
- `CONFLICT` - The request conflicts with the current state of the resource.

Check the error code and message first. Make sure you are using the correct account role, session code, token, and request data.