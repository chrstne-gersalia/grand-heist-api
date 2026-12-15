# Development journey: Grand Heist API

Student: Christine G. Gersalia · Section: 3-2 · Group: 8

One entry per milestone, written the week you did it. Newest at the bottom.

## M1 · Accounts, passwords and tokens
- Dates worked: November 22 - December 2, 2026 · Time spent: 8hrs
- Goal: Allow users to create accounts, log in, and access the API based on their roles.
- What I built: Registration and login using `POST /auth/register` and `POST /auth/login`; password hashing with bcrypt; JWT authentication; `GET /auth/me`; and admin user management using `GET /users` and `PATCH /users/:id/role`.
- Evidence: GitHub repository: https://github.com/chrstne-gersalia/grand-heist-api · Commits: `1e146ab`
- Problem I hit: Some requests failed because of invalid or expired tokens. There was also an error when changing a user's role.
- How I solved it: I checked the authentication middleware and role update logic, fixed the role update error, and tested the requests again in Postman.
- Decision I made and why: Registration always creates a PLAYER account. Only an ADMIN can manage user roles. This prevents users from giving themselves higher access.
- Changes to my design set: Added account authentication, password storage, and user role details to the API and database design.
- What I would explain to a classmate: A password should never be stored as plain text. The API stores a hashed password and uses a token to check who is making a request.

## M2 · The question bank
- Dates worked: December 3, 2026 · Time spent: 6hrs
- Goal: Allow hosts to create and manage the questions used in a game.
- What I built: Question set and question management, including creating question sets, adding questions, editing questions, and managing cover images. Added the question bank endpoints under `/question-sets`.
- Evidence: GitHub repository: https://github.com/chrstne-gersalia/grand-heist-api · Commit: `b42a856`
- Problem I hit: The question bank needed to work with the host account and the database rules.
- How I solved it: I used the host role for question set management and checked the endpoints using the API tests and Postman.
- Decision I made and why: Only HOST users can manage question sets. This keeps game content under the control of authorized users.
- Changes to my design set: Added question bank tables and question set management endpoints to the project documentation.
- What I would explain to a classmate: A question set is a collection of questions that a host prepares before starting a game.

## M3 · Gameplay
- Dates worked: December 3, 2026 · Time spent: 5hrs
- Goal: Make the game playable from joining a session until the game ends.
- What I built: Session creation, player joining, current question, answer submission, question timing, score updates, leaderboard, and game results. Added the full game flow in the `Play a whole game` Postman folder.
- Evidence: GitHub repository: https://github.com/chrstne-gersalia/grand-heist-api · Branch: `feature/gameplay` · Commits: `5e0cee9`
- Problem I hit: The game needed to prevent players from answering the same question twice or moving to the next question before everyone had answered.
- How I solved it: I added checks in the gameplay logic and tested duplicate answers, question progression, game ending, leaderboard, and results.
- Decision I made and why: A player can answer each question only once, and the host cannot move forward until all joined players have answered. This keeps the game fair, but it means the host may need to wait for slower players.
- Changes to my design set: Added gameplay and session endpoints, answer records, player scores, and leaderboard information.
- What I would explain to a classmate: The backend must check the game status and the player's answer before accepting an answer.

## M4 · Automated tests and server preparation
- Dates worked: December 4, 2026 · Time spent: 6hrs
- Goal: Check that the API works correctly and prepare it for server deployment.
- What I built: Jest unit tests, Supertest API tests, database test setup, coverage checking, CORS configuration, Helmet security headers, and server preparation.
- Evidence: GitHub repository: https://github.com/chrstne-gersalia/grand-heist-api · Test files: 9 Jest test files.
- Problem I hit: Tests must use a separate test database so they do not erase the main development data.
- How I solved it: I kept the test database separate from the main `grand_heist` database and used the test setup for automated checks.
- Decision I made and why: Automated tests use a separate database. This protects the main game data, but requires the test database to be configured correctly.
- Changes to my design set: Added test coverage information and server security settings to the project documentation.
- What I would explain to a classmate: Unit tests check smaller parts of the code, while API tests check whether the endpoints work through HTTP.

## M5 · API documentation and deployment
- Dates worked: December 5, 2026 · Time spent: 5hrs
- Goal: Make the API easier to understand and available online.
- What I built: OpenAPI documentation, Swagger UI, generated API reference, data dictionary, and the deployed API on Render.
- Evidence: Production API: https://grand-heist-api-chrstne-gersalia.onrender.com/api/v1 · Swagger UI: https://grand-heist-api-chrstne-gersalia.onrender.com/api/v1/docs/
- Problem I hit: The API needed documentation that matched the actual routes and a production server that could connect to PostgreSQL.
- How I solved it: I used the OpenAPI file for the API contract, generated the API reference, and configured the production service and database on Render.
- Decision I made and why: I used Render's free service for deployment. It keeps hosting costs low, but the server may sleep when unused and the first request can be slow.
- Changes to my design set: Added the API reference, data dictionary, deployment details, and production API address.
- What I would explain to a classmate: Swagger lets developers view and try API endpoints without having to guess the request format.

## M6 · The SE1 portfolio and the release
- Dates worked: December 6, 2026 · Time spent: 7hrs
- Goal: Complete the SE1 project portfolio, update the documentation to match the implemented API, and prepare the project for its final release.
- What I built: Completed the technical specification, data dictionary, generated API reference, user guide, SE2 handoff, and development journey. Updated the CHANGELOG.md and README portfolio links. Created and updated six system diagrams: use case, class, sequence, activity, ERD, and architecture.
- Evidence: GitHub repository: https://github.com/chrstne-gersalia/grand-heist-api · Branch: `feature/portfolio` · Documentation: `docs/` · Diagrams: `docs/diagrams/`
- Problem I hit: Some documentation still contained template placeholders, and the diagrams and documentation needed to reflect the actual implementation instead of the original design.
- How I solved it: Reviewed the actual routes, database migrations, models, and project structure. Completed the documentation, updated the diagrams, checked for `[Your ...]`, `CHANGE_ME`, and `TODO` placeholders, and verified that all twelve linked documentation and diagram files exist.
- Decision I made and why: I kept the documentation in the provided template structure and generated the API reference and data dictionary using the project scripts. This keeps the documentation consistent with the code, although generated files must be regenerated when their source changes.
- Changes to my design set: Finalized the technical specification, data dictionary, API reference, user guide, SE2 handoff, development journey, changelog, README portfolio links, and six updated diagrams.
- What I would explain to a classmate: A final portfolio should document the system that was actually built. Its diagrams, database documentation, API reference, and user guide should agree with the implementation.

## M7 · The Test Report
- Dates worked: December 7–8, 2026 · Time spent: 4hrs
- Goal: Document and verify the completed Grand Heist API through manual testing, automated tests, and live deployment checks.
- What I built: Completed the CS 313 Test Report covering the API testing process, test results, defect log, GitHub Actions, and live Render API verification. Ran Jest and Supertest tests, Newman collection tests, and the project check. Recorded the test coverage and live API smoke test results.
- Evidence: Test report: CS313_BSCS 3-2_Gersalia_TestReport.pdf 
- Problem I hit: Some Newman requests failed because the Postman collection used an incorrect base URL and generated school IDs that did not follow the required format. Some protected requests also needed a valid login token before they could be tested.
- How I solved it: Updated the Postman requests to use the {{baseUrl}} variable, corrected the generated school ID format to YYYY-####, and ran the Log in folder before testing protected endpoints. Re-ran the collection and verified that all 82 tests passed.
- Decision I made and why: I used both automated and manual testing, along with a live Render smoke test. Automated tests help check the API consistently, while manual and live tests confirm that important features also work through actual requests.
- Changes to my design set: Added the completed test report, test results, defect log, coverage information, and deployment verification evidence to the project documentation.
- What I would explain to a classmate: A test report is not just a list of passed tests. It should also explain what was tested, what problems were found, how they were fixed, and what limitations remain.