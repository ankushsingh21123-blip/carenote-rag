import test from 'node:test';
import assert from 'node:assert/strict';
import ask from '../api/ask.js';
import log from '../api/log.js';

function mockRes() {
  const r = { code: 0, body: null };
  r.status = (c) => { r.code = c; return r; };
  r.json = (b) => { r.body = b; return r; };
  return r;
}

test('GET /api/ask is rejected', async () => {
  const res = mockRes();
  await ask({ method: 'GET' }, res);
  assert.equal(res.code, 405);
});
test('POST /api/ask answers and /api/log reports it', async () => {
  const res = mockRes();
  await ask({ method: 'POST', body: { question: 'How long do blood reports take?' } }, res);
  assert.equal(res.code, 200);
  assert.match(res.body.answer, /24 hours/);
  const l = mockRes();
  await log({ method: 'GET' }, l);
  assert.equal(l.code, 200);
  assert.ok(l.body.stats.total >= 1);
});
test('POST with bad body returns 400', async () => {
  const res = mockRes();
  await ask({ method: 'POST', body: '{"question":"a"}' }, res);
  assert.equal(res.code, 400);
});
