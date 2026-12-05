# Repository Guidelines

## Project Structure

This is a small Node.js and Express application. `server.js` wires middleware and routes; `routes/` contains API endpoints for products, orders, customers, and reports; `lib/` holds business logic such as pricing, inventory, tax, ledger, and JSON storage. The browser interface lives in `public/` (`index.html`, `css/`, and `js/`). `data/db.json` is the local data store, and `docs/architecture.svg` is the architecture diagram. Automated tests live in `test/`.

## Build, Run, and Test

- `npm install` installs the dependencies in `package.json`.
- `npm start` starts the server on port 3000 by default; set `PORT` to use another port.
- `npm test` runs the suite with Node.js's built-in test runner (`node --test`).

## Coding Style

Follow the existing JavaScript style: CommonJS `require`/`module.exports`, two-space indentation, semicolons, single-quoted strings, and straightforward callback/function patterns. Use descriptive lower camel case for variables and functions; keep route modules named for their resource (for example, `routes/orders.js`) and shared business logic in focused files under `lib/`. No formatter or linter is configured, so keep changes consistent with nearby code and avoid unrelated reformatting.

## Testing Guidelines

Use `node:test` and `node:assert/strict` in `test/*.test.js`. Keep test data independent of `data/db.json`. For behavior changes, manually exercise the relevant API or UI flow against a local instance and record what you checked in the pull request.

## Commits and Pull Requests

The available Git history has only an `Initial commit`, so there is no established commit-message convention. Use a short, imperative summary such as `Fix order discount calculation`. Pull requests should explain the user-visible change, note affected API/data behavior, include steps used to verify it, and add screenshots for UI changes. Link a related issue when one exists.

## Data and Configuration

The application reads and writes local JSON data in `data/db.json`; preserve existing records and avoid committing temporary or real customer data. `config.js` contains shop, tax, and inventory settings. Keep credentials and deployment-specific secrets out of source control; use environment configuration for sensitive values.
