const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');

const db = {
  orders: [
    { id: 1001, date: '28/12/2021', customer: 'Meera', status: 'completed' },
    { id: 1002, date: '05/01/2022', customer: 'Meera', status: 'pending' },
    { id: 1004, date: '30/01/2022', customer: 'Kalyani', status: 'completed' },
    { id: 1006, date: '18/02/2022', customer: 'Meera', status: 'completed' },
    { id: 1008, date: '15/03/2022', customer: 'Walk-in', status: 'completed' }
  ]
};

function listOrderIds(filters) {
  return orders.list(db, filters).map(order => order.id);
}

test('order history sorts newest first across months and years', () => {
  assert.deepEqual(listOrderIds(), [1008, 1006, 1004, 1002, 1001]);
  assert.deepEqual(db.orders.map(order => order.id), [1001, 1002, 1004, 1006, 1008]);
});

test('order history includes both date bounds and accepts both date formats', () => {
  assert.deepEqual(listOrderIds({ from: '2021-12-28', to: '2022-01-05' }), [1002, 1001]);
  assert.deepEqual(listOrderIds({ from: '30/01/2022', to: '2022-02-18' }), [1006, 1004]);
  assert.deepEqual(listOrderIds({ from: '2022-03-15', to: '15/03/2022' }), [1008]);
});

test('order history supports one-sided bounds and combines filters', () => {
  assert.deepEqual(listOrderIds({ from: '2022-02-18' }), [1008, 1006]);
  assert.deepEqual(listOrderIds({ to: '2022-01-05' }), [1002, 1001]);
  assert.deepEqual(listOrderIds({ from: '2022-01-01', status: 'completed', search: 'Meera' }), [1006]);
});

test('order history returns no matches for invalid or inverted date ranges', () => {
  assert.deepEqual(listOrderIds({ from: '2022-02-30' }), []);
  assert.deepEqual(listOrderIds({ from: '2022-03-15', to: '2022-01-01' }), []);
});

test('order history breaks same-day ties by descending order ID', () => {
  const sameDayDb = {
    orders: [
      { id: 1008, date: '15/03/2022' },
      { id: 1009, date: '2022-03-15' }
    ]
  };
  const filters = { from: '2022-03-15', to: '2022-03-15' };
  assert.deepEqual(orders.list(sameDayDb, filters).map(order => order.id), [1009, 1008]);
});
