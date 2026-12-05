const test = require('node:test');
const assert = require('node:assert/strict');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

function lineItem(product, qty) {
  return {
    id: product.id,
    sku: product.sku,
    name: product.name,
    hsn: product.hsn,
    price: product.price,
    qty: qty
  };
}

test('CORRECT BEHAVIOUR: accepts qty 1 when sellable stock is 1', () => {
  const product = { id: 1, stock: 1, reserved: 0 };
  assert.equal(inventory.check([product], [lineItem(product, 1)]).ok, true);
});

test('CURRENT BEHAVIOUR: rejects qty 2 when sellable stock is 1', () => {
  const product = { id: 1, stock: 1, reserved: 0 };
  assert.equal(inventory.check([product], [lineItem(product, 2)]).ok, false);
});

test('CURRENT BEHAVIOUR: accepts qty 0 when sellable stock is 1', () => {
  const product = { id: 1, stock: 1, reserved: 0 };
  assert.deepEqual(inventory.check([product], [lineItem(product, 0)]), { ok: true });
});

test('CORRECT BEHAVIOUR: stock 4 with 3 reserved allows exactly one unit', () => {
  const product = { id: 1, stock: 4, reserved: 3 };
  assert.equal(inventory.getSellableStock(product), 1);
  assert.equal(inventory.check([product], [lineItem(product, 1)]).ok, true);
  assert.equal(inventory.check([product], [lineItem(product, 2)]).ok, false);
});

test('CORRECT BEHAVIOUR: reserving and cancelling a pending order restores stock', () => {
  const product = { id: 1, sku: 'RICE', name: 'Rice', hsn: '1006', price: 100, stock: 6, reserved: 2 };
  const order = { id: 1001, status: 'pending', paymentMode: 'cash', items: [lineItem(product, 2)] };
  const db = { products: [product], orders: [order] };
  const beforeOrder = { stock: product.stock, reserved: product.reserved };

  assert.deepEqual(inventory.check(db.products, order.items), { ok: true });
  inventory.reserve(db.products, order.items);
  const afterReserve = { stock: product.stock, reserved: product.reserved };

  assert.equal(orders.cancel(db, order.id).ok, true);
  assert.equal(order.status, 'cancelled');
  const afterCancel = { stock: product.stock, reserved: product.reserved };

  assert.deepEqual({ beforeOrder, afterReserve, afterCancel }, {
    beforeOrder: { stock: 6, reserved: 2 },
    afterReserve: { stock: 4, reserved: 2 },
    afterCancel: { stock: 6, reserved: 2 }
  });
});

test('accepts combined order lines equal to sellable stock', () => {
  const product = { id: 1, name: 'Rice', stock: 5, reserved: 3 };
  const items = [lineItem(product, 1), lineItem(product, 1)];
  assert.deepEqual(inventory.check([product], items), { ok: true });
});

test('rejects combined order lines above sellable stock', () => {
  const product = { id: 1, name: 'Rice', stock: 5, reserved: 3 };
  const items = [lineItem(product, 1), lineItem(product, 1), lineItem(product, 1)];
  assert.equal(inventory.check([product], items).ok, false);
});

test('accepts an order for exactly one remaining sellable unit', () => {
  const product = { id: 1, name: 'Rice', stock: 4, reserved: 3 };
  assert.deepEqual(inventory.check([product], [lineItem(product, 1)]), { ok: true });
});

test('restores every order line once and preserves wholesale reservations', () => {
  const rice = { id: 1, sku: 'RICE', name: 'Rice', hsn: '1006', price: 100, stock: 6, reserved: 2 };
  const dal = { id: 2, sku: 'DAL', name: 'Dal', hsn: '0713', price: 120, stock: 4, reserved: 1 };
  const order = {
    id: 1001,
    status: 'pending',
    paymentMode: 'cash',
    items: [lineItem(rice, 1), lineItem(dal, 2), lineItem(rice, 1)]
  };
  const db = { products: [rice, dal], orders: [order] };

  inventory.reserve(db.products, order.items);
  assert.deepEqual([rice.stock, dal.stock], [4, 2]);

  assert.equal(orders.cancel(db, order.id).ok, true);
  assert.deepEqual([rice.stock, dal.stock], [6, 4]);
  assert.deepEqual([rice.reserved, dal.reserved], [2, 1]);

  assert.deepEqual(orders.cancel(db, order.id), { ok: false, error: 'Order #1001 is already cancelled' });
  assert.deepEqual([rice.stock, dal.stock], [6, 4]);
  assert.deepEqual([rice.reserved, dal.reserved], [2, 1]);
});
