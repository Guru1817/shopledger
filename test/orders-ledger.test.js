const test = require('node:test');
const assert = require('node:assert/strict');

const dates = require('../lib/dates');
const ledger = require('../lib/ledger');
const orders = require('../lib/orders');

const orderDb = {
  orders: [
    { id: 1, date: '15/03/2022' },
    { id: 2, date: '30/01/2022' },
    { id: 3, date: '28/12/2021' }
  ]
};

function createLedgerDb() {
  return {
    customers: [{
      id: 1,
      name: 'Meera',
      openingBalance: 200,
      totalBilled: 2232.01,
      totalSettled: 1200,
      balance: 1232.01
    }],
    nextSettlementId: 501,
    settlements: []
  };
}

function orderIds(filters) {
  return orders.list(orderDb, filters).map((order) => order.id);
}

test('CORRECT BEHAVIOUR: order history sorts newest calendar date first', () => {
  assert.deepEqual(orderIds(), [1, 2, 3]);
  assert.deepEqual(orderDb.orders.map((order) => order.id), [1, 2, 3]);
});

test('CORRECT BEHAVIOUR: date-picker bounds are inclusive calendar dates', () => {
  assert.deepEqual(orderIds({ from: '2022-01-30' }), [1, 2]);
  assert.deepEqual(orderIds({ to: '2022-01-30' }), [2, 3]);
  assert.deepEqual(orderIds({ from: '2022-01-30', to: '2022-03-15' }), [1, 2]);
});

test('CURRENT BEHAVIOUR: normalizeDateKey returns day-first text', () => {
  assert.equal(dates.normalizeDateKey(' 2022-03-15 '), '15/03/2022');
  assert.equal(dates.normalizeDateKey(' 30/01/2022 '), '30/01/2022');
  assert.equal(dates.normalizeDateKey(''), '');
});

test('CURRENT BEHAVIOUR: a numeric settlement records 500 and leaves a balance of 732.01', () => {
  const db = createLedgerDb();
  const result = ledger.recordSettlement(db, 1, 500, 'cash', 'Counter payment');

  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, 1700);
  assert.equal(db.customers[0].balance, 732.01);
  assert.deepEqual(db.settlements, [{
    id: 501,
    customerId: 1,
    customerName: 'Meera',
    date: result.settlement.date,
    amount: 500,
    mode: 'cash',
    note: 'Counter payment'
  }]);
  assert.match(result.settlement.date, /^\d{2}\/\d{2}\/\d{4}$/);
  assert.equal(db.nextSettlementId, 502);
});

test('CORRECT BEHAVIOUR: a string settlement adds to the customer total numerically', () => {
  const db = createLedgerDb();
  const result = ledger.recordSettlement(db, 1, '500');

  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, 1700);
  assert.equal(db.customers[0].balance, 732.01);
  assert.equal(db.settlements[0].amount, 500);
});

test('CURRENT BEHAVIOUR: zero and negative settlement amounts are rejected without changes', () => {
  for (const amount of [0, -500]) {
    const db = createLedgerDb();

    assert.deepEqual(ledger.recordSettlement(db, 1, amount), {
      ok: false,
      error: 'Settlement amount must be greater than zero'
    });
    assert.deepEqual(db, createLedgerDb());
  }
});

test('CORRECT BEHAVIOUR: non-numeric and non-finite settlement amounts are rejected without changes', () => {
  for (const amount of ['invalid', ' ', NaN, Infinity, 'Infinity', true, [500]]) {
    const db = createLedgerDb();

    assert.deepEqual(ledger.recordSettlement(db, 1, amount), {
      ok: false,
      error: 'Settlement amount must be greater than zero'
    });
    assert.deepEqual(db, createLedgerDb());
  }
});

test('CORRECT BEHAVIOUR: order history uses calendar dates and settlements use numeric amounts', () => {
  const db = createLedgerDb();
  const settlement = ledger.recordSettlement(db, 1, '500');
  const invalid = ledger.recordSettlement(db, 1, 'invalid');

  assert.deepEqual({
    newestFirst: orderIds(),
    withinRange: orderIds({ from: '2022-01-30', to: '2022-03-15' }),
    settlementAccepted: settlement.ok,
    totalSettled: db.customers[0].totalSettled,
    balance: db.customers[0].balance,
    invalidAccepted: invalid.ok,
    recordedAmounts: db.settlements.map((entry) => entry.amount)
  }, {
    newestFirst: [1, 2, 3],
    withinRange: [1, 2],
    settlementAccepted: true,
    totalSettled: 1700,
    balance: 732.01,
    invalidAccepted: false,
    recordedAmounts: [500]
  });
});
