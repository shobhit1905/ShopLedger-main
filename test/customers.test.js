const test = require('node:test');
const assert = require('node:assert/strict');
const customers = require('../routes/customers');
const store = require('../lib/store');

function requestCustomerRoute(method, url, body) {
  return new Promise((resolve, reject) => {
    const response = {
      statusCode: 200,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        resolve({ status: this.statusCode, body: data });
      }
    };
    customers({ method, url, body }, response, error => {
      reject(error || new Error('Unmatched route ' + method + ' ' + url));
    });
  });
}

test('the customer settlement route saves and reloads the correct Khata balance', async (t) => {
  let saved = {
    customers: [{ id: 1, name: 'Test Customer', openingBalance: 450, totalBilled: 1982.01, totalSettled: 1200 }],
    settlements: [],
    nextSettlementId: 505
  };
  t.mock.method(store, 'read', () => structuredClone(saved));
  const write = t.mock.method(store, 'write', db => { saved = structuredClone(db); });

  const result = await requestCustomerRoute('POST', '/customers/1/settle', { amount: '500.00' });
  assert.equal(result.status, 201);
  assert.equal(result.body.customer.totalSettled, 1700);
  assert.equal(result.body.customer.balance, 732.01);
  assert.equal(result.body.settlement.amount, 500);
  assert.equal(write.mock.callCount(), 1);
  assert.equal(saved.auditLog[0].action, 'KHATA_SETTLEMENT');
  assert.equal(saved.auditLog[0].details, 'Test Customer settled ₹500 via UPI');

  const reloaded = await requestCustomerRoute('GET', '/customers');
  assert.equal(reloaded.status, 200);
  assert.equal(reloaded.body.customers[0].totalSettled, 1700);
  assert.equal(reloaded.body.customers[0].balance, 732.01);
  assert.deepEqual(reloaded.body.settlements, [result.body.settlement]);

  const rejected = await requestCustomerRoute('POST', '/customers/1/settle', { amount: 'abc' });
  assert.equal(rejected.status, 400);
  assert.equal(write.mock.callCount(), 1);
});
