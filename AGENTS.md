# Repository Guidelines

## Project Structure & Module Organization

- `server.js` serves the browser UI, mounts the API routers under `/api`, and exposes the printable invoice route.
- `routes/` contains HTTP handlers for products, orders, customers, and reports. Keep business rules in `lib/`, including pricing, GST, inventory, Khata, and JSON storage.
- `public/` contains `index.html`, `js/app.js`, and `css/style.css`. Tests live in `test/`, and `docs/architecture.svg` maps the checkout flow.
- `config.js` defines shop settings, GST rates, and coupons. Runtime records live in `data/db.json`.

## Build, Test, and Development Commands

Run these commands from the repository root. The app serves browser assets directly and has no build step.

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs `node server.js`. Open `http://localhost:3000` or set `PORT` to use another port.
- `node --test` runs the tests under `test/`. Use `node --test test/invoice.test.js` for the invoice suite. The `npm test` script is a placeholder that exits with an error.

## Coding Style & Naming Conventions

Use two-space indentation, single quotes, semicolons, and CommonJS modules with `require` and `exports` or `module.exports`. Use lowercase filenames such as `routes/orders.js`. Follow nearby code for local conventions. The repository has no configured formatter or linter.

## Testing Guidelines

Use Node’s built-in `node:test` runner and `node:assert/strict`. Name test files `<module>.test.js` and describe the expected behavior in each test name. Keep fixtures synthetic and verify saved totals when changing pricing, invoicing, or ledger behavior. The project has no configured coverage threshold.

## Commit & Pull Request Guidelines

Use short, imperative commit subjects such as `Validate order quantities`. In pull requests, summarize the behavior change, link the relevant issue when available, and list the checks you ran. Include screenshots for visible UI changes and flag changes to routes, configuration, or stored data that require migration.

## Security & Configuration

Validate input at route boundaries and preserve compatibility with existing JSON records. Back up `data/db.json` before manual changes. Keep real credentials and customer data out of source control.
