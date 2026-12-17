import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createOkdataClient, OkdataError, buildUrl } from '../shared/okdata.js';

const json = (status, body) => ({ ok: status < 400, status, text: async () => JSON.stringify(body) });
const noSleep = async () => {};

test('buildUrl drops empty params and joins arrays', () => {
    const url = buildUrl('/v1/x/y', { a: 'b', c: undefined, d: '', e: ['1', '2'] });
    assert.equal(url.toString(), 'https://api.okdata.online/v1/x/y?a=b&e=1%2C2');
});

test('a successful page returns items, cursor and the amount', async () => {
    const fetchImpl = async () => json(200, { code: 'ok', data: { items: [{ id: '1' }] }, page: { next_cursor: 'c', has_more: true }, meta: { billing: { amount: '0.045' }, fetched_at: 'T' } });
    const client = createOkdataClient({ apiKey: 'okd_x', fetchImpl, sleep: noSleep });
    const page = await client.call('/v1/a', { q: 1 });
    assert.equal(page.items.length, 1);
    assert.equal(page.nextCursor, 'c');
    assert.equal(client.stats.spentUsd, 0.045);
});

test('a single item answer becomes one item', async () => {
    const fetchImpl = async () => json(200, { code: 'ok', data: { item: { id: 'x' } }, meta: { billing: { amount: 0.0025 } } });
    const client = createOkdataClient({ apiKey: 'okd_x', fetchImpl, sleep: noSleep });
    assert.deepEqual((await client.call('/v1/a')).items, [{ id: 'x' }]);
});

test('429 and 5xx are retried with the same Idempotency-Key', async () => {
    const keys = [];
    let n = 0;
    const fetchImpl = async (url, init) => {
        keys.push(init.headers['Idempotency-Key']);
        n += 1;
        if (n === 1) return json(429, { code: 'rate_limited', retry_after_seconds: 1 });
        if (n === 2) return json(503, { code: 'busy' });
        return json(200, { code: 'ok', data: { items: [] }, meta: { billing: { amount: 0.01 } } });
    };
    const client = createOkdataClient({ apiKey: 'okd_x', fetchImpl, sleep: noSleep });
    await client.call('/v1/a');
    assert.equal(keys.length, 3);
    assert.equal(new Set(keys).size, 1);
});

test('each logical call gets its own Idempotency-Key', async () => {
    const keys = [];
    const fetchImpl = async (url, init) => {
        keys.push(init.headers['Idempotency-Key']);
        return json(200, { code: 'ok', data: { items: [] }, meta: { billing: { amount: 0 } } });
    };
    const client = createOkdataClient({ apiKey: 'okd_x', fetchImpl, sleep: noSleep });
    await client.call('/v1/a');
    await client.call('/v1/a');
    assert.notEqual(keys[0], keys[1]);
});

test('4xx is not retried; a charged not_found counts toward spend', async () => {
    let n = 0;
    const fetchImpl = async () => {
        n += 1;
        return json(404, { code: 'not_found', message: 'gone', charged: true, amount: '0.005' });
    };
    const client = createOkdataClient({ apiKey: 'okd_x', fetchImpl, sleep: noSleep });
    await assert.rejects(client.call('/v1/a'), (err) => err instanceof OkdataError && err.code === 'not_found' && !err.fatal);
    assert.equal(n, 1);
    assert.equal(client.stats.spentUsd, 0.005);
});

test('account-level errors are fatal', async () => {
    const fetchImpl = async () => json(402, { code: 'insufficient_balance', message: 'low' });
    const client = createOkdataClient({ apiKey: 'okd_x', fetchImpl, sleep: noSleep });
    await assert.rejects(client.call('/v1/a'), (err) => err.fatal === true && err.code === 'insufficient_balance');
});

test('the key is sent as a bearer token', async () => {
    let auth;
    const fetchImpl = async (url, init) => {
        auth = init.headers.Authorization;
        return json(200, { code: 'ok', data: { items: [] }, meta: {} });
    };
    await createOkdataClient({ apiKey: 'okd_secret', fetchImpl, sleep: noSleep }).call('/v1/a');
    assert.equal(auth, 'Bearer okd_secret');
});

test('an answer whose body cannot be read becomes a network_error', async () => {
    const fetchImpl = async () => ({ ok: true, status: 200, text: async () => { throw Object.assign(new Error('timed out'), { name: 'TimeoutError' }); } });
    const client = createOkdataClient({ apiKey: 'okd_x', fetchImpl, sleep: noSleep });
    await assert.rejects(client.call('/v1/a'), (err) => err instanceof OkdataError && err.code === 'network_error');
});
