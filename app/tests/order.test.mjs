import test from 'node:test';
import assert from 'node:assert/strict';
import {captureTime, groupTime, orderEvents} from '../order.mjs';

const row = (id, at, day, time) => ({id, at, day, time});
const old = row('a','2020-02-28T10:00:00Z','2020-02-28','10:00');
const root = row('b','2020-02-29T10:00:00Z','2020-02-29','10:00');
const append = row('c','2020-02-29T11:00:00.100Z','2020-02-29','11:00');
const equal = row('d','2020-02-29T11:00:00.100Z','2020-02-29','11:00');
const before = row('e','2020-02-29T11:00:00Z','2020-02-29','11:00');
test('search sorts by instant, then ID, even with mixed ISO fractional precision', () => {
  assert.deepEqual(orderEvents([equal, root, old, before, append], true), [append,equal,before,root,old]);
  assert.equal(captureTime(root,true),'2020-02-29 10:00');
  assert.equal(groupTime([append,root],true),'2020-02-29 10:00 – 11:00');
});
test('single-day ordering and labels remain chronological', () => {
  assert.deepEqual(orderEvents([append,root], false),[root,append]);
  assert.deepEqual(orderEvents([append,before], false),[before,append]);
  assert.equal(captureTime(root,false),'10:00');
  assert.equal(groupTime([root,append],false),'10:00 – 11:00');
  assert.equal(groupTime([append,equal],false),'11:00');
});
