import assert from 'node:assert/strict';
const local = {};
globalThis.chrome = { storage: { local: {
  get: async key => ({ [key]: local[key] }),
  set: async values => Object.assign(local, structuredClone(values)),
} } };
let calls = [];
globalThis.fetch = async url => {
  calls.push(url);
  return { ok: true, json: async () => calls.length === 1
    ? { rates: { LKR: 0 } }
    : { rates: { LKR: 300, INR: 80 }, time_last_update_unix: 1700000000 } };
};
const { getRates } = await import('../src/lib/fx.js');
const result = await getRates();
assert.equal(calls.length, 2);
assert.equal(result.rate, 300);
assert.equal(result.stale, false);
assert.equal(result.asOf, '2023-11-14T22:13:20.000Z');
assert.equal(local.fxCache.rate, 300);
console.log('FX fallback checks passed.');
