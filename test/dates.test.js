const test = require('node:test');
const assert = require('node:assert/strict');
const dates = require('../lib/dates');

test('date keys use year, month, and day for both supported input formats', () => {
  assert.equal(dates.normalizeDateKey(' 5/1/2022 '), '2022-01-05');
  assert.equal(dates.normalizeDateKey('2022-01-05'), '2022-01-05');
});

test('date keys accept leap days only in leap years', () => {
  assert.equal(dates.normalizeDateKey('29/02/2024'), '2024-02-29');
  assert.equal(dates.normalizeDateKey('2022-02-29'), '');
});

test('fiscal year changes on April 1 for stored and date-picker values', () => {
  assert.equal(dates.getFiscalYear('31/03/2022'), 'FY21-22');
  assert.equal(dates.getFiscalYear('2022-04-01'), 'FY22-23');
});
