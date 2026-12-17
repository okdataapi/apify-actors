import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runActor, FREE_PLAN_MAX_RESULTS, itemKey, cleanEntries, lookupId } from '../shared/runner.js';
import { OkdataError } from '../shared/okdata.js';
import { fakeActor, fakeClientFactory, quietLog, items } from './fakes.mjs';

const KEY = 'okd_test_1234567890';
const def = {
    name: 'demo-actor',
    sections: [{
        key: 'search',
        title: 'Search keywords',
        field: 'q',
        maxField: 'max',
        kind: 'note',
        event: 'search-note',
        path: '/v1/demo/search',
        callPrice: 0.02,
        pageSize: 10,
        plan: (entry) => ({ params: { query: entry } }),
    }],
};

test('cleanEntries trims, drops empties and duplicates', () => {
    assert.deepEqual(cleanEntries([' a ', '', 'a', 'b']), ['a', 'b']);
    assert.deepEqual(cleanEntries('x\n\ny'), ['x', 'y']);
    assert.deepEqual(cleanEntries(undefined), []);
});

test('itemKey prefers id, then video_id, then rank', () => {
    assert.equal(itemKey('note', 'q', { id: '1' }), 'note:1');
    assert.equal(itemKey('t', 'q', { video_id: 'v' }), 't:v');
    assert.equal(itemKey('trend', 'US', { rank: 3, name: 'x' }), 'trend:US#3:x');
    assert.equal(itemKey('k', 'q', {}), null);
});

test('no key at all: exits cleanly with the missing-key message and makes no call', async () => {
    const Actor = fakeActor({ input: { q: ['coffee'] } });
    const createClient = fakeClientFactory({});
    await runActor(def, { Actor, log: quietLog, env: {}, createClient });
    assert.match(Actor.state.exit, /No okdata API key/);
    assert.match(Actor.state.exit, /\$0\.20 of trial credit/);
    assert.equal(createClient.calls.length, 0);
    assert.equal(Actor.state.failed, null);
});

test('own key: pages until the max, keeps the last page whole, charges nothing', async () => {
    const Actor = fakeActor({ input: { q: ['coffee'], max: 15, okdataApiKey: KEY } });
    const createClient = fakeClientFactory({
        '/v1/demo/search': [
            { items: items(10, 'a'), nextCursor: 'c1', amount: 0.02 },
            { items: items(10, 'b'), nextCursor: 'c2', amount: 0.02 },
            { items: items(10, 'c'), nextCursor: null, amount: 0.02 },
        ],
    });
    await runActor(def, { Actor, log: quietLog, env: { OKDATA_API_KEY: 'okd_ours_should_not_be_used' }, createClient });
    assert.equal(Actor.state.pushed.length, 20);
    assert.deepEqual(Actor.state.charged, {});
    assert.equal(createClient.calls.length, 2);
    assert.equal(createClient.calls[1].params.cursor, 'c1');
    assert.match(Actor.state.exit, /Billed to your okdata key: \$0\.0400/);
    assert.equal(Actor.state.pushed[0].kind, 'note');
    assert.equal(Actor.state.pushed[0].input, 'coffee');
});

test('a malformed own key fails before any call', async () => {
    const Actor = fakeActor({ input: { q: ['coffee'], okdataApiKey: 'not-a-key' } });
    const createClient = fakeClientFactory({});
    await runActor(def, { Actor, log: quietLog, env: {}, createClient });
    assert.match(Actor.state.failed, /does not look like an okdata API key/);
    assert.equal(createClient.calls.length, 0);
});

test('per-result mode refuses to run when the platform has no price for an event', async () => {
    const Actor = fakeActor({ input: { q: ['coffee'] }, atHome: true, prices: {} });
    const createClient = fakeClientFactory({});
    await runActor(def, { Actor, log: quietLog, env: { OKDATA_API_KEY: KEY, APIFY_USER_IS_PAYING: '1' }, createClient });
    assert.match(Actor.state.exit, /Per-result billing is not switched on/);
    assert.equal(createClient.calls.length, 0);
});

test('per-result mode refuses to run when the Actor is not pay-per-event', async () => {
    const Actor = fakeActor({ input: { q: ['coffee'] }, atHome: true, isPayPerEvent: false, prices: { 'search-note': 0.003 } });
    const createClient = fakeClientFactory({});
    await runActor(def, { Actor, log: quietLog, env: { OKDATA_API_KEY: KEY, APIFY_USER_IS_PAYING: '1' }, createClient });
    assert.match(Actor.state.exit, /Per-result billing is not switched on/);
    assert.equal(createClient.calls.length, 0);
});

test('per-result mode charges one event per row for paying users', async () => {
    const Actor = fakeActor({ input: { q: ['coffee'], max: 20 }, atHome: true, prices: { 'search-note': 0.003 } });
    const createClient = fakeClientFactory({
        '/v1/demo/search': [{ items: items(10, 'a'), nextCursor: 'c1' }, { items: items(10, 'b'), nextCursor: 'c2' }],
    });
    await runActor(def, { Actor, log: quietLog, env: { OKDATA_API_KEY: KEY, APIFY_USER_IS_PAYING: '1' }, createClient });
    assert.equal(Actor.state.charged['search-note'], 20);
    assert.equal(Actor.state.pushed.length, 20);
    assert.doesNotMatch(Actor.state.exit, /Billed to your okdata key/);
});

test('free plan: stops at the result limit and says the developer set it', async () => {
    const Actor = fakeActor({ input: { q: ['coffee', 'tea'], max: 100 }, atHome: true, prices: { 'search-note': 0.003 } });
    const createClient = fakeClientFactory(() => ({ items: items(10, `p${Math.random()}`), nextCursor: 'more' }));
    await runActor(def, { Actor, log: quietLog, env: { OKDATA_API_KEY: KEY }, createClient });
    assert.equal(Actor.state.pushed.length, FREE_PLAN_MAX_RESULTS);
    assert.match(Actor.state.exit, /set by the developer of this Actor, not by Apify/);
    assert.ok(createClient.calls.length <= 3);
});

test('free plan: empty answers cannot make more than 3 calls', async () => {
    const Actor = fakeActor({ input: { q: ['a', 'b', 'c', 'd', 'e'] }, atHome: true, prices: { 'search-note': 0.003 } });
    const createClient = fakeClientFactory(() => ({ items: [], nextCursor: null }));
    await runActor(def, { Actor, log: quietLog, env: { OKDATA_API_KEY: KEY }, createClient });
    assert.equal(createClient.calls.length, 3);
    assert.match(Actor.state.exit, /free-plan limit/);
});

test('max charge: no call is made when the budget cannot pay back the call', async () => {
    // 0.02 per call / (0.8 * 0.003) = 9 rows needed; budget allows 5 rows.
    const Actor = fakeActor({ input: { q: ['coffee'] }, atHome: true, prices: { 'search-note': 0.003 }, maxCharge: 0.015 });
    const createClient = fakeClientFactory({});
    await runActor(def, { Actor, log: quietLog, env: { OKDATA_API_KEY: KEY, APIFY_USER_IS_PAYING: '1' }, createClient });
    assert.equal(createClient.calls.length, 0);
    assert.match(Actor.state.exit, /maximum cost per run/);
});

test('duplicates across pages are pushed once', async () => {
    const Actor = fakeActor({ input: { q: ['coffee'], max: 100, okdataApiKey: KEY } });
    const createClient = fakeClientFactory({
        '/v1/demo/search': [{ items: [{ id: '1' }, { id: '2' }], nextCursor: 'c' }, { items: [{ id: '2' }, { id: '3' }], nextCursor: null }],
    });
    await runActor(def, { Actor, log: quietLog, env: {}, createClient });
    assert.deepEqual(Actor.state.pushed.map((r) => r.id), ['1', '2', '3']);
});

test('an entry that fails is recorded and the run goes on', async () => {
    const Actor = fakeActor({ input: { q: ['bad', 'good'], okdataApiKey: KEY } });
    const createClient = fakeClientFactory((path, params) => (params.query === 'bad'
        ? new OkdataError('Not found', { code: 'not_found', status: 404 })
        : { items: items(3) }));
    await runActor(def, { Actor, log: quietLog, env: {}, createClient });
    assert.equal(Actor.state.pushed.length, 3);
    assert.equal(Actor.state.values.OUTPUT.failedEntries.length, 1);
    assert.equal(Actor.state.values.OUTPUT.failedEntries[0].code, 'not_found');
    assert.match(Actor.state.exit, /1 entry returned nothing/);
});

test('a fatal error on your own key fails the run with a clear reason', async () => {
    const Actor = fakeActor({ input: { q: ['a'], okdataApiKey: KEY } });
    const createClient = fakeClientFactory(() => new OkdataError('balance', { code: 'insufficient_balance', status: 402, fatal: true }));
    await runActor(def, { Actor, log: quietLog, env: {}, createClient });
    assert.match(Actor.state.failed, /okdata balance is too low/);
});

test('a fatal error on our key does not reveal its cause', async () => {
    const Actor = fakeActor({ input: { q: ['a'] }, atHome: true, prices: { 'search-note': 0.003 } });
    const createClient = fakeClientFactory(() => new OkdataError('balance', { code: 'insufficient_balance', status: 402, fatal: true }));
    await runActor(def, { Actor, log: quietLog, env: { OKDATA_API_KEY: KEY, APIFY_USER_IS_PAYING: '1' }, createClient });
    assert.match(Actor.state.failed, /service is unavailable/);
    assert.doesNotMatch(Actor.state.failed, /balance/);
});

test('fallback runs once when the first endpoint has nothing', async () => {
    const fbDef = {
        name: 'fb',
        sections: [{
            key: 't', title: 'Videos', field: 'v', kind: 'transcript', events: ['subs', 'asr'], single: true,
            plan: () => ({ path: '/v1/subs', event: 'subs', callPrice: 0.005, params: { id: 'BV1' }, fallback: { path: '/v1/asr', event: 'asr', callPrice: 0.065 } }),
        }],
    };
    const Actor = fakeActor({ input: { v: ['BV1'], okdataApiKey: KEY } });
    const createClient = fakeClientFactory((path) => (path === '/v1/subs'
        ? new OkdataError('none', { code: 'not_found', status: 404 })
        : { items: [{ video_id: 'BV1', text: 'hello' }] }));
    await runActor(fbDef, { Actor, log: quietLog, env: {}, createClient });
    assert.deepEqual(createClient.calls.map((c) => c.path), ['/v1/subs', '/v1/asr']);
    assert.equal(Actor.state.pushed.length, 1);
});

test('nothing to do: tells which fields to fill', async () => {
    const Actor = fakeActor({ input: { okdataApiKey: KEY } });
    await runActor(def, { Actor, log: quietLog, env: {}, createClient: fakeClientFactory({}) });
    assert.match(Actor.state.exit, /Nothing to do: fill in at least one of: Search keywords/);
});

test('an entry with no results is listed in OUTPUT as empty', async () => {
    const Actor = fakeActor({ input: { q: ['nothing'], okdataApiKey: KEY } });
    const createClient = fakeClientFactory(() => ({ items: [] }));
    await runActor(def, { Actor, log: quietLog, env: {}, createClient });
    assert.equal(Actor.state.values.OUTPUT.failedEntries[0].code, 'empty');
});

test('paging stops when a page brings nothing new', async () => {
    // The same two items on every page with a moving cursor: without a guard this would page 500 times.
    const Actor = fakeActor({ input: { q: ['coffee'], max: 100, okdataApiKey: KEY } });
    const createClient = fakeClientFactory((path, params, calls) => ({ items: [{ id: '1' }, { id: '2' }], nextCursor: `c${calls.length}` }));
    await runActor(def, { Actor, log: quietLog, env: {}, createClient });
    assert.equal(createClient.calls.length, 2);
    assert.equal(Actor.state.pushed.length, 2);
});

test('paging stops when the cursor does not move', async () => {
    const Actor = fakeActor({ input: { q: ['coffee'], max: 100, okdataApiKey: KEY } });
    const createClient = fakeClientFactory((path, params, calls) => ({ items: items(2, `p${calls.length}`), nextCursor: 'same' }));
    await runActor(def, { Actor, log: quietLog, env: {}, createClient });
    assert.equal(createClient.calls.length, 2);
    assert.equal(Actor.state.pushed.length, 4);
});

test('max charge: no link lookup is made when the budget cannot pay back the call', async () => {
    // Same numbers as above (9 rows to break even, 5 allowed), on a section that looks up a link first.
    const lookupDef = {
        name: 'demo-actor',
        sections: [{
            ...def.sections[0],
            plan: async (entry, input, ctx) => ({ params: { id: await lookupId(ctx, '/v1/demo/lookup', { url: entry }, 'thing') } }),
        }],
    };
    const Actor = fakeActor({ input: { q: ['https://example.com/x'] }, atHome: true, prices: { 'search-note': 0.003 }, maxCharge: 0.015 });
    const createClient = fakeClientFactory({});
    await runActor(lookupDef, { Actor, log: quietLog, env: { OKDATA_API_KEY: KEY, APIFY_USER_IS_PAYING: '1' }, createClient });
    assert.equal(createClient.calls.length, 0);
    assert.match(Actor.state.exit, /maximum cost per run/);
});

test('the same item asked for in two sections is returned by each', async () => {
    const twoSections = {
        name: 'demo-actor',
        sections: [
            def.sections[0],
            { key: 'detail', title: 'Note links', field: 'links', kind: 'note', event: 'note-detail', path: '/v1/demo/get', callPrice: 0.02, single: true, plan: (entry) => ({ params: { id: entry } }) },
        ],
    };
    const Actor = fakeActor({ input: { q: ['coffee'], links: ['1'], okdataApiKey: KEY } });
    const createClient = fakeClientFactory({ '/v1/demo/search': [{ items: [{ id: '1' }] }], '/v1/demo/get': [{ items: [{ id: '1', text: 'full' }] }] });
    await runActor(twoSections, { Actor, log: quietLog, env: {}, createClient });
    assert.equal(Actor.state.pushed.length, 2);
    assert.equal(Actor.state.pushed[1].text, 'full');
    assert.deepEqual(Actor.state.values.OUTPUT.failedEntries, []);
});

test('an entry whose results were all returned for an earlier entry is listed as duplicate', async () => {
    const Actor = fakeActor({ input: { q: ['a', 'b'], okdataApiKey: KEY } });
    const createClient = fakeClientFactory(() => ({ items: [{ id: '1' }] }));
    await runActor(def, { Actor, log: quietLog, env: {}, createClient });
    assert.equal(Actor.state.pushed.length, 1);
    assert.equal(Actor.state.values.OUTPUT.failedEntries[0].code, 'duplicate');
});

test('an unexpected error still writes the summary, fails clearly and never logs the key', async () => {
    const broken = { name: 'demo-actor', sections: [{ ...def.sections[0], plan: () => { throw new TypeError(`broken near ${KEY}`); } }] };
    const errors = [];
    const log = { ...quietLog, error: (m) => errors.push(m) };
    const Actor = fakeActor({ input: { q: ['coffee'], okdataApiKey: KEY } });
    await runActor(broken, { Actor, log, env: {}, createClient: fakeClientFactory({}) });
    assert.equal(Actor.state.values.OUTPUT.stoppedBecause, 'error');
    assert.match(Actor.state.failed, /unexpected error/);
    assert.ok(errors.length > 0);
    assert.ok(errors.every((m) => !m.includes(KEY)));
});

test('per-result mode stops after a run of inputs that cost money and return nothing', async () => {
    const Actor = fakeActor({ input: { q: ['a', 'b', 'c', 'd', 'e', 'f'] }, atHome: true, prices: { 'search-note': 0.003 } });
    const createClient = fakeClientFactory(() => ({ items: [], amount: 0.1 }));
    await runActor(def, { Actor, log: quietLog, env: { OKDATA_API_KEY: KEY, APIFY_USER_IS_PAYING: '1' }, createClient });
    assert.equal(createClient.calls.length, 3);
    assert.equal(Actor.state.values.OUTPUT.stoppedBecause, 'no-results');
    assert.match(Actor.state.exit, /last inputs returned nothing/);
});

test('a result resets the no-results guard, and your own key is never stopped by it', async () => {
    const answers = (path, params) => (params.query === 'good' ? { items: items(10, params.query), amount: 0.1 } : { items: [], amount: 0.1 });
    const perResult = fakeActor({ input: { q: ['a', 'b', 'good', 'c', 'd'] }, atHome: true, prices: { 'search-note': 0.003 } });
    const createPerResult = fakeClientFactory(answers);
    await runActor(def, { Actor: perResult, log: quietLog, env: { OKDATA_API_KEY: KEY, APIFY_USER_IS_PAYING: '1' }, createClient: createPerResult });
    assert.equal(createPerResult.calls.length, 5);
    assert.equal(perResult.state.values.OUTPUT.stoppedBecause, null);

    const ownKey = fakeActor({ input: { q: ['a', 'b', 'c', 'd', 'e', 'f'], okdataApiKey: KEY } });
    const createOwnKey = fakeClientFactory(() => ({ items: [], amount: 0.1 }));
    await runActor(def, { Actor: ownKey, log: quietLog, env: {}, createClient: createOwnKey });
    assert.equal(createOwnKey.calls.length, 6);
});
