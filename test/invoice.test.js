'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function compare(items, coupon) {
  return {
    invoice: invoice.computeInvoiceFigures({ items, coupon }),
    checkout: pricing.computeTotals(items, coupon)
  };
}

function line(id, name, sku, hsn, price, qty, gstRate) {
  return { id, name, sku, hsn, price, qty, gstRate };
}

test('FIXED BEHAVIOUR: mixed 5% and 12% no-coupon order matches checkout', function () {
  const items = [
    line(2, 'Demo Toor Dal 1kg', 'GRN-002', '0713', 165, 2, 5),
    line(6, 'Demo Butter 500g', 'DRY-001', '0405', 140, 2, 12)
  ];
  const { invoice: actual, checkout } = compare(items, '');

  assert.deepEqual(
    { subtotal: actual.subtotal, discount: actual.discount, tax: actual.tax, total: actual.total },
    { subtotal: 610, discount: 0, tax: 50.1, total: 660.1 }
  );
  assert.deepEqual(actual.rows.map((row) => [row.hsn, row.gstPercent, row.lineTax]), [
    ['0713', 5, 16.5],
    ['0405', 12, 33.6]
  ]);
  assert.deepEqual(
    { subtotal: checkout.subtotal, discount: checkout.discount, tax: checkout.tax, total: checkout.total },
    { subtotal: 610, discount: 0, tax: 50.1, total: 660.1 }
  );
});

test('FIXED BEHAVIOUR: SAVE10 on order 1002 discounts before tax', function () {
  const items = [
    line(1, 'Demo Rice 1kg', 'GRN-001', '1006', 640, 1, 5),
    line(4, 'Demo Cooking Oil 1L', 'OIL-001', '1512', 190, 2, 5)
  ];
  const { invoice: actual, checkout } = compare(items, 'SAVE10');

  assert.deepEqual(
    { subtotal: actual.subtotal, discount: actual.discount, tax: actual.tax, total: actual.total },
    { subtotal: 1020, discount: 102, tax: 45.9, total: 963.9 }
  );
  assert.deepEqual(
    { subtotal: checkout.subtotal, discount: checkout.discount, tax: checkout.tax, total: checkout.total },
    { subtotal: 1020, discount: 102, tax: 45.9, total: 963.9 }
  );
});

test('FIXED BEHAVIOUR: SAVE10 on order 1004 honors its ₹150 cap', function () {
  const items = [
    line(5, 'Demo Cooking Oil 5L', 'OIL-002', '1508', 1120, 2, 5)
  ];
  const { invoice: actual, checkout } = compare(items, 'SAVE10');

  assert.deepEqual(
    { subtotal: actual.subtotal, discount: actual.discount, tax: actual.tax, total: actual.total },
    { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 }
  );
  assert.deepEqual(
    { subtotal: checkout.subtotal, discount: checkout.discount, tax: checkout.tax, total: checkout.total },
    { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 }
  );
});

test('FIXED BEHAVIOUR: all-18% no-coupon order 1008 matches checkout', function () {
  const items = [
    line(8, 'Demo Tea 250g', 'BEV-001', '0902', 140, 1, 18),
    line(12, 'Demo Beverage 750ml', 'BEV-003', '2106', 180, 2, 18)
  ];
  const { invoice: actual, checkout } = compare(items, '');

  assert.deepEqual(
    { subtotal: actual.subtotal, discount: actual.discount, tax: actual.tax, total: actual.total },
    { subtotal: 500, discount: 0, tax: 90, total: 590 }
  );
  assert.deepEqual(
    { subtotal: checkout.subtotal, discount: checkout.discount, tax: checkout.tax, total: checkout.total },
    { subtotal: 500, discount: 0, tax: 90, total: 590 }
  );
});

function assertMatchesCheckout(items, coupon) {
  const actual = invoice.computeInvoiceFigures({ items, coupon });
  const expected = pricing.computeTotals(items, coupon);

  assert.deepEqual(
    {
      subtotal: actual.subtotal,
      discount: actual.discount,
      tax: actual.tax,
      cgst: actual.cgst,
      sgst: actual.sgst,
      total: actual.total
    },
    {
      subtotal: expected.subtotal,
      discount: expected.discount,
      tax: expected.tax,
      cgst: expected.cgst,
      sgst: expected.sgst,
      total: expected.total
    }
  );
  assert.deepEqual(
    actual.rows.map((row) => [row.hsn, row.gstPercent, row.line, row.lineTax]),
    expected.lines.map((row) => [row.hsn, row.gstPercent, row.gross, row.tax])
  );
}

test('CORRECT BEHAVIOUR: SAVE10 on order 1002 uses the 5% HSN slab before tax', function () {
  const items = [
    line(1, 'Demo Rice 1kg', 'GRN-001', '1006', 640, 1, 5),
    line(4, 'Demo Cooking Oil 1L', 'OIL-001', '1512', 190, 2, 5)
  ];

  assertMatchesCheckout(items, 'SAVE10');
});

test('CORRECT BEHAVIOUR: SAVE10 on order 1004 honors the ₹150 cap before tax', function () {
  const items = [
    line(5, 'Demo Cooking Oil 5L', 'OIL-002', '1508', 1120, 2, 5)
  ];

  assertMatchesCheckout(items, 'SAVE10');
});


