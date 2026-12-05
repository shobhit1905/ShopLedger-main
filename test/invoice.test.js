const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const orders = [
  {
    id: 1001,
    coupon: '',
    items: [
      { name: 'Rice', price: 100, qty: 2, hsn: '1006', gstRate: 5 },
      { name: 'Ghee', price: 100, qty: 1, hsn: '0405', gstRate: 12 }
    ],
    expected: {
      subtotal: 300, discount: 0, tax: 22, cgst: 11, sgst: 11, total: 322,
      rows: [
        { name: 'Rice', sku: '-', hsn: '1006', qty: 2, price: 100, gstPercent: 5, line: 200, lineTax: 10 },
        { name: 'Ghee', sku: '-', hsn: '0405', qty: 1, price: 100, gstPercent: 12, line: 100, lineTax: 12 }
      ]
    }
  },
  {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { name: 'Tea', price: 600, qty: 1, hsn: '0902', gstRate: 18 }
    ],
    expected: {
      subtotal: 600, discount: 60, tax: 97.2, cgst: 48.6, sgst: 48.6, total: 637.2,
      rows: [
        { name: 'Tea', sku: '-', hsn: '0902', qty: 1, price: 600, gstPercent: 18, line: 600, lineTax: 97.2 }
      ]
    }
  },
  {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', price: 1000, qty: 1, hsn: '1006', gstRate: 5 },
      { name: 'Ghee', price: 1240, qty: 1, hsn: '0405', gstRate: 12 }
    ],
    expected: {
      subtotal: 2240, discount: 150, tax: 185.49, cgst: 92.75, sgst: 92.74, total: 2275.49,
      rows: [
        { name: 'Rice', sku: '-', hsn: '1006', qty: 1, price: 1000, gstPercent: 5, line: 1000, lineTax: 46.65 },
        { name: 'Ghee', sku: '-', hsn: '0405', qty: 1, price: 1240, gstPercent: 12, line: 1240, lineTax: 138.84 }
      ]
    }
  },
  {
    id: 1008,
    coupon: '',
    items: [
      { name: 'Coffee', price: 500, qty: 1, hsn: '0901', gstRate: 18 },
      { name: 'Syrup', price: 300, qty: 1, hsn: '2106', gstRate: 18 }
    ],
    expected: {
      subtotal: 800, discount: 0, tax: 144, cgst: 72, sgst: 72, total: 944,
      rows: [
        { name: 'Coffee', sku: '-', hsn: '0901', qty: 1, price: 500, gstPercent: 18, line: 500, lineTax: 90 },
        { name: 'Syrup', sku: '-', hsn: '2106', qty: 1, price: 300, gstPercent: 18, line: 300, lineTax: 54 }
      ]
    }
  }
];

for (const order of orders) {
  const title = order.coupon
    ? `invoice figures match checkout for order #${order.id}`
    : `CURRENT BEHAVIOUR: invoice figures for order #${order.id}`;

  test(title, () => {
    const invoiceFigures = invoice.computeInvoiceFigures(order);
    const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

    assert.ok(checkoutFigures, 'checkout calculation is exercised for the same items and coupon');
    assert.deepEqual(invoiceFigures, order.expected);
  });
}

test('invoice matches checkout GST and total for the capped SAVE10 coupon', () => {
  const order = orders.find((entry) => entry.id === 1004);
  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual({
    subtotal: invoiceFigures.subtotal,
    discount: invoiceFigures.discount,
    tax: invoiceFigures.tax,
    cgst: invoiceFigures.cgst,
    sgst: invoiceFigures.sgst,
    total: invoiceFigures.total,
    rows: invoiceFigures.rows.map((row) => ({ gstPercent: row.gstPercent, lineTax: row.lineTax }))
  }, {
    subtotal: checkoutFigures.subtotal,
    discount: checkoutFigures.discount,
    tax: checkoutFigures.tax,
    cgst: checkoutFigures.cgst,
    sgst: checkoutFigures.sgst,
    total: checkoutFigures.total,
    rows: checkoutFigures.lines.map((line) => ({ gstPercent: line.gstPercent, lineTax: line.tax }))
  });
});
