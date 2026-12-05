const test = require('node:test');
const assert = require('node:assert/strict');
const ledger = require('../lib/ledger');

test('settlement adds a numeric payment to legacy totals stored as strings', () => {
  const customer = { id: 1, openingBalance: '450', totalBilled: '1982.01', totalSettled: '1200' };
  const db = { customers: [customer], nextSettlementId: 505 };

  assert.equal(ledger.listCustomers(db)[0].balance, 1232.01);
  const result = ledger.recordSettlement(db, 1, 10.25);

  assert.equal(result.ok, true);
  assert.equal(customer.totalSettled, 1210.25);
  assert.equal(customer.balance, 1221.76);
  assert.equal(db.settlements[0].amount, 10.25);
});

test('settlement defaults a missing total to zero and keeps paise precision', () => {
  const customer = { id: 1, openingBalance: 1, totalBilled: 0 };
  const db = { customers: [customer], nextSettlementId: 1 };

  assert.equal(ledger.recordSettlement(db, 1, '0.10').ok, true);
  assert.equal(ledger.recordSettlement(db, 1, 0.20).ok, true);
  assert.equal(customer.totalSettled, 0.30);
  assert.equal(customer.balance, 0.70);
});

test('invalid settlement amounts leave balances, entries, and IDs intact', () => {
  const db = { customers: [{ id: 1, totalSettled: 1200 }], settlements: [], nextSettlementId: 505 };
  const before = structuredClone(db);

  for (const amount of [undefined, '', 'abc', NaN, Infinity, '1e999', 0, -1, true, [500], 0.001]) {
    assert.equal(ledger.recordSettlement(db, 1, amount).ok, false, String(amount));
    assert.deepEqual(db, before);
  }
});

test('Khata charges and reversals use numeric balances for legacy accounts', () => {
  const customer = { id: 1, openingBalance: '450', totalBilled: '1982.01', totalSettled: '1200', creditLimit: 1250 };
  const db = { customers: [customer] };

  assert.equal(ledger.chargeOrderToKhata(db, 1, 10).ok, true);
  assert.equal(customer.totalBilled, 1992.01);
  assert.equal(customer.balance, 1242.01);
  assert.equal(ledger.chargeOrderToKhata(db, 1, 10).ok, false);
  ledger.reverseOrderDebit(db, 1, 10);
  assert.equal(customer.totalBilled, 1982.01);
  assert.equal(customer.balance, 1232.01);
});
