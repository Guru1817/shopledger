# ShopLedger

A small Node.js and Express POS demo for wholesale and retail billing, inventory, customer Khata balances, and GST invoices. The demo repository ships with synthetic ledger data.

## Run locally

1. Install dependencies with `npm install`.
2. Start the app with `npm start` and open http://localhost:3000. Set `PORT` to use another port.
3. Run the test suite with `node --test`.

Admin export is disabled by default in the demo repository. Set `ADMIN_KEY` in the environment to enable it.

## Three tickets completed in the workshop

### 1. GST invoice totals match checkout

Checkout and printable invoices use the same pricing calculation. The coupon is allocated across line items before GST is calculated at each item's HSN rate. The tests cover mixed GST rates, orders without coupons, and the SAVE10 discount and cap. This fix is already in the GitHub base branch. Run `node --test test/invoice.test.js`.

### 2. Order history dates and Khata settlements

Order history sorts newest first by calendar date and includes both endpoints of a date range. It keeps the existing day-first display and accepts the date picker's year-first input. Khata settlement amounts from the browser are converted to numbers before updating the ledger. Invalid, non-finite, zero, and negative payments are rejected without changing the balance.

This fix and its regression tests are in the workshop copy and are pending publication to GitHub. In the workshop, run `node --test test/orders-ledger.test.js`.

### 3. Last-unit sales and cancellation restocking

Checkout can sell exactly the remaining sellable stock, calculated as physical stock minus wholesale reservations with a minimum of zero. Quantities on repeated lines for the same product are added before the check, so an order cannot exceed the sellable quantity. Cancelling an order restores physical stock once and preserves wholesale reservations.

This branch includes the inventory fix and its in-memory regression tests. Run `node --test test/inventory.test.js`. See the [architecture diagram](docs/architecture.svg) for the checkout and cancellation paths.
