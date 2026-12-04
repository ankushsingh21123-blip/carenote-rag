import test from 'node:test';
import assert from 'node:assert/strict';
import { tokenize, buildIndex, extractAnswer } from '../lib/rag.js';
import { DOCS } from '../lib/docs.js';

const index = buildIndex(DOCS);

test('tokenize drops stop words and plural s', () => {
  assert.deepEqual(tokenize('How do I reschedule my appointments?'), ['reschedule', 'appointment']);
});
test('fasting question ranks the fasting note first', () => {
  assert.equal(index.search('Do I need to fast before a blood test?')[0].doc.title, 'Fasting before blood tests');
});
test('refill question ranks the refill note first', () => {
  assert.equal(index.search('how do I request a medicine refill')[0].doc.title, 'Medication refill requests');
});
test('video visit question finds telehealth', () => {
  assert.equal(index.search('my video visit camera is not working')[0].doc.topic, 'telehealth');
});
test('gibberish returns nothing', () => {
  assert.deepEqual(index.search('zzqx wvvv'), []);
});
test('scores are sorted and within 0..1', () => {
  const r = index.search('blood report ready', 5);
  for (let i = 1; i < r.length; i++) assert.ok(r[i - 1].score >= r[i].score);
  r.forEach((x) => assert.ok(x.score > 0 && x.score <= 1.0001));
});
test('extractAnswer picks the sentence matching the question', () => {
  const hit = index.search('how long do culture tests take')[0];
  assert.match(extractAnswer('how long do culture tests take', hit), /three to five days/);
});
