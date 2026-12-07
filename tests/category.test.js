'use strict';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../src/server');
const { createStore } = require('../src/store');

const FIXED_TODAY = new Date(2026, 10, 20);

function validBody(overrides = {}) {
  return {
    name: 'Netflix',
    cost: 199,
    cycle: 'monthly',
    renewalDate: '2026-12-01',
    ...overrides,
  };
}

describe('category validation integration', () => {
  let tempDir;
  let server;
  let baseUrl;
  let store;

  before(async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'subtracker-cat-'));
    store = createStore(path.join(tempDir, 'subscriptions.json'));
    const app = createApp({ store, today: () => FIXED_TODAY });
    server = await new Promise((resolve) => {
      const listening = app.listen(0, '127.0.0.1', () => resolve(listening));
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  async function send(method, url, body) {
    const options = { method, headers: {} };
    if (body !== undefined) {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    }
    const response = await fetch(`${baseUrl}${url}`, options);
    const json = await response.json().catch(() => null);
    return { status: response.status, body: json };
  }

  describe('POST with category validation', () => {
    it('returns 400 for each of the invalid category values', async () => {
      const invalids = ['Work', 'Health', 'entertainment', 'MUSIC', 'Other2'];
      for (const cat of invalids) {
        const response = await send('POST', '/api/subscriptions', validBody({ name: `Test-${cat}`, category: cat }));
        assert.strictEqual(response.status, 400, `expected 400 for category "${cat}"`);
        assert.strictEqual(response.body.error, 'Invalid category');
      }
    });

    it('returns 201 for every valid enum value', async () => {
      const valids = ['Entertainment', 'Music', 'Shopping', 'Productivity', 'Utilities', 'Other'];
      for (const cat of valids) {
        const response = await send('POST', '/api/subscriptions', validBody({ name: `Valid-${cat}`, category: cat }));
        assert.strictEqual(response.status, 201, `expected 201 for category "${cat}"`);
        assert.strictEqual(response.body.subscription.category, cat);
      }
    });

    it('stores no category field when the select is left blank', async () => {
      const response = await send('POST', '/api/subscriptions', validBody({ name: 'NoCategory', category: '' }));
      assert.strictEqual(response.status, 201);
      const stored = (await store.list()).find((item) => item.name === 'NoCategory');
      assert.ok(stored);
      assert.strictEqual('category' in stored, false);
    });
  });

  describe('GET /api/subscriptions category normalization', () => {
    it('returns category: null for a subscription without a category field', async () => {
      await send('POST', '/api/subscriptions', validBody({ name: 'NullCategoryItem' }));
      const response = await send('GET', '/api/subscriptions');
      const item = response.body.subscriptions.find((s) => s.name === 'NullCategoryItem');
      assert.ok(item, 'item not found');
      assert.strictEqual(item.category, null);
    });

    it('returns the stored category for a subscription with a valid category', async () => {
      await send('POST', '/api/subscriptions', validBody({ name: 'CatItem', category: 'Shopping' }));
      const response = await send('GET', '/api/subscriptions');
      const item = response.body.subscriptions.find((s) => s.name === 'CatItem');
      assert.ok(item, 'item not found');
      assert.strictEqual(item.category, 'Shopping');
    });
  });

  describe('store.update integration', () => {
    it('PUT updates all fields including category', async () => {
      const created = await send('POST', '/api/subscriptions', validBody({ name: 'OrigName' }));
      const id = created.body.subscription.id;

      const updated = await send('PUT', `/api/subscriptions/${id}`, validBody({ name: 'NewName', category: 'Productivity' }));
      assert.strictEqual(updated.status, 200);
      assert.strictEqual(updated.body.subscription.name, 'NewName');
      assert.strictEqual(updated.body.subscription.category, 'Productivity');
      assert.strictEqual(updated.body.subscription.id, id);
    });

    it('PUT strips category when blank (empty string in body), GET confirms category is null', async () => {
      const created = await send('POST', '/api/subscriptions', validBody({ name: 'WithCat', category: 'Music' }));
      const id = created.body.subscription.id;

      const updated = await send('PUT', `/api/subscriptions/${id}`, validBody({ name: 'WithCat', category: '' }));
      assert.strictEqual(updated.status, 200);

      const list = await send('GET', '/api/subscriptions');
      const item = list.body.subscriptions.find((s) => s.id === id);
      assert.ok(item, 'item not found after PUT');
      assert.strictEqual(item.category, null);
    });
  });
});

describe('category normalization with legacy stored data', () => {
  let tempDir;
  let server;
  let baseUrl;

  before(async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'subtracker-catlegacy-'));
    const filePath = path.join(tempDir, 'subscriptions.json');
    const legacyRecord = {
      id: 'legacy-1',
      name: 'Legacy',
      cost: 50,
      cycle: 'monthly',
      renewalDate: '2026-12-01',
      category: 'OldCategory',
    };
    fs.writeFileSync(filePath, JSON.stringify({ subscriptions: [legacyRecord] }));
    const app = createApp({ store: createStore(filePath), today: () => FIXED_TODAY });
    server = await new Promise((resolve) => {
      const listening = app.listen(0, '127.0.0.1', () => resolve(listening));
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('normalizes unrecognised stored category to null without crashing', async () => {
    const response = await fetch(`${baseUrl}/api/subscriptions`);
    assert.strictEqual(response.status, 200);
    const body = await response.json();
    const item = body.subscriptions.find((s) => s.name === 'Legacy');
    assert.ok(item, 'Legacy item not found');
    assert.strictEqual(item.category, null);
  });
});
