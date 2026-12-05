# Repository Guidelines

## Project Structure & Module Organization

This repository is a small Node.js/Express POS app. `server.js` serves `public/` and mounts API routers. Route handlers live in `routes/`; business logic lives in `lib/` (pricing, GST, inventory, orders, Khata ledger, reports, invoices, and JSON storage). Runtime records are in `data/db.json`. Browser assets are `public/index.html`, `public/js/app.js`, and `public/css/style.css`. There is no separate test directory or build pipeline.

## Build, Test, and Development Commands

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs `node server.js` and serves the app on port 3000 by default; set `PORT` to override it.
- `npm test` is currently a placeholder that exits with an error. Do not treat it as a passing test suite.

## Coding Style & Naming Conventions

Follow the existing JavaScript style: two-space indentation, semicolons, single-quoted strings, CommonJS `require`, and named exports through `module.exports` or `exports`. Use lower-case filenames such as `pricing.js`; keep route files grouped by domain (for example, `orders.js`). There is no configured formatter or linter, so keep changes consistent with nearby code.

## Testing Guidelines

No test framework or coverage requirement is configured. For behavior changes, add focused tests if introducing a test framework is in scope; otherwise document the manual checks performed. Never use production or personal ledger data for experiments. Make a backup before any manual change to `data/db.json`.

## Commit & Pull Request Guidelines

Use a short, imperative commit subject, such as `Validate order quantities`. Pull requests should explain the behavior change, note affected routes or stored data, include manual verification steps, and add screenshots for visible UI changes. Call out any migration or configuration steps.

## Security & Configuration

Shop settings, tax slabs, coupons, and an admin key are currently in `config.js`. Do not add real credentials or customer data to source control. Validate request values at route boundaries and preserve the stored JSON structure when updating the file store.
