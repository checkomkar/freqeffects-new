import assert from 'node:assert/strict';
import test from 'node:test';
import { checkReview, ratingOf } from './reviews.ts';

const good = { name: ' Asha  Rao ', city: 'Pune', product: 'a', source: 'WhatsApp', stars: '', words: 'Quiet cable.\r\n\r\n\r\n\r\nLove it! ', said_on: '2022-12-14', agreed: 'yes' };
const check = (x: object = {}) => checkReview(new Map(Object.entries({ ...good, ...x })), ['a'], new Date('2026-12-25T12:00:00Z'));

test('a review keeps the customer’s words and never invents a rating', () => {
  assert.deepEqual(check(), { name: 'Asha Rao', city: 'Pune', product: 'a', source: 'WhatsApp', stars: null, words: 'Quiet cable.\n\nLove it!', said_on: '2022-12-14' });
  assert.equal((check({ stars: '4' }) as { stars: number }).stars, 4);
});
test('a review needs permission, a name, words and a real past date', () => {
  for (const x of [{ agreed: null }, { name: ' ' }, { words: '' }, { words: 'x'.repeat(1501) }, { product: 'b' }, { source: 'Me' }, { stars: '6' }, { stars: '0' }, { said_on: '2022-02-31' }, { said_on: '2027-01-02' }, { said_on: '' }])
    assert.ok('error' in check(x), JSON.stringify(x).slice(0, 60));
});
test('the average only counts ratings that were given', () => {
  assert.equal(ratingOf([{ stars: null }]), null);
  assert.deepEqual(ratingOf([{ stars: 5 }, { stars: null }, { stars: 4 }, { stars: 4 }]), { average: 4.3, count: 3 });
});
