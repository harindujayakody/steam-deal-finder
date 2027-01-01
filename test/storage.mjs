import assert from 'node:assert/strict';

const data = { sync: {}, local: {} };
const area = name => ({
  get: async key => ({ [key]: structuredClone(data[name][key]) }),
  set: async values => Object.assign(data[name], structuredClone(values)),
});
globalThis.chrome = { storage: { sync: area('sync'), local: area('local') } };
const { getSettings, setSettings } = await import('../src/lib/storage.js');

// A legacy key is migrated without losing unrelated settings.
data.sync.settings = { itad: { key: 'legacy' }, alerts: { enabled: false } };
assert.equal((await getSettings()).itad.key, 'legacy');
assert.equal(data.local.itadKey, 'legacy');
assert.equal(data.sync.settings.itad.key, '');
assert.equal(data.sync.settings.alerts.enabled, false);

// Explicitly clearing a key must win over a legacy synced value.
data.sync.settings.itad.key = 'old';
assert.equal((await setSettings({ itad: { key: '' } })).itad.key, '');
assert.equal((await getSettings()).itad.key, '');
assert.equal(data.local.itadKey, '');
assert.equal(data.sync.settings.itad.key, '');

data.sync.settings.itad.key = 'stale';
assert.equal((await getSettings()).itad.key, '');
assert.equal(data.sync.settings.itad.key, '');
console.log('Storage migration checks passed.');
