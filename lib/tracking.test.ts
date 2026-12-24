import assert from 'node:assert/strict';
import test from 'node:test';
import { checkUpdate, fromNotes, parseOrderNo, phone10, trackingUrl, type RazorpayOrder } from './tracking.ts';

test('order numbers and phones are read however buyers type them', () => {
  for (const s of ['FQ-1001', 'fq1001', ' FQ 1001 ', '1001']) assert.equal(parseOrderNo(s), 1001, s);
  for (const s of ['', 'FQ-', '12', 'AB-1001', '1001; drop', null, ['1001']]) assert.equal(parseOrderNo(s), null, String(s));
  for (const s of ['9000090000', '+91 90000 90000', '0 9000-090000', '919000090000']) assert.equal(phone10(s), '9000090000', s);
  for (const s of ['1234567890', '900009000', '', null, '9'.repeat(40)]) assert.equal(phone10(s), null, String(s));
});

const paid: RazorpayOrder = { id: 'order_1', amount: 60900, status: 'paid', receipt: 'fqfx_1', created_at: 1766600000, notes: { name: 'A', phone: '+91 9000090000', email: 'a@b.co', address: 'x\ny', city: 'Mumbai 400001', items_2: 'ble ₹510 | 2 x B', items_1: '1 x A ca', items_10: ' end' } };
test('an order is rebuilt from its Razorpay notes, and other payments are ignored', () => {
  assert.deepEqual(fromNotes(paid)!.items, ['1 x A cable ₹510', '2 x B end']);
  assert.equal(fromNotes({ ...paid, receipt: 'invoice_7' }), null);
  assert.equal(fromNotes({ ...paid, notes: [] }), null);
});

test('shipping needs a courier and a sensible tracking number', () => {
  assert.ok('error' in checkUpdate('shipped', '', ''));
  assert.ok('error' in checkUpdate('shipped', 'toString', 'EM103679179IN'));
  assert.ok('error' in checkUpdate('building', 'DTDC', '<b>hi</b>'));
  assert.ok('error' in checkUpdate('lost', 'DTDC', 'D123456'));
  assert.deepEqual(checkUpdate('shipped', 'India Post', ' em103679179 in '), { status: 'shipped', courier: 'India Post', tracking: 'EM103679179IN' });
  assert.equal(trackingUrl('Delhivery', 'A/1'), 'https://www.delhivery.com/track-v2/package/A%2F1');
  assert.equal(trackingUrl('Other courier', 'A1'), null);
});
