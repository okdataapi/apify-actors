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

const collect = () => {
    const warnings = [];
    return { warnings, log: { ...quietLog, warning: (m) => warnings.push(m) } };
};

test('without pay-per-event pricing, a run on our key is a free sample, for paying users too', async () => {
    const Actor = fakeActor({ input: { q: ['coffee', 'tea'], max: 100 }, atHome: true, isPayPerEvent: false });
    const { warnings, log } = collect();
    const createClient = fakeClientFactory(() => ({ items: items(10, `p${Math.random()}`), nextCursor: 'more' }));
    await runActor(def, { Actor, log, env: { OKDATA_API_KEY: KEY, APIFY_USER_IS_PAYING: '1' }, createClient });
    assert.equal(Actor.state.pushed.length, FREE_PLAN_MAX_RESULTS);
    assert.deepEqual(Actor.state.charged, {});
    assert.ok(createClient.calls.length <= 3);
    assert.match(Actor.state.exit, /free sample/i);
    assert.match(Actor.state.exit, /your own okdata API key/);
    assert.match(Actor.state.exit, /\$0\.20 of trial credit/);
    assert.equal(Actor.state.values.OUTPUT.billing, 'free sample');
    assert.deepEqual(warnings, []);
    assert.equal(Actor.state.failed, null);
});

test('a free sample that ends below the limit says nothing about limits', async () => {
    const Actor = fakeActor({ input: { q: ['coffee'] }, atHome: true, isPayPerEvent: false });
    const createClient = fakeClientFactory({ '/v1/demo/search': [{ items: items(5, 'a') }] });
    await runActor(def, { Actor, log: quietLog, env: { OKDATA_API_KEY: KEY }, createClient });
    assert.equal(Actor.state.pushed.length, 5);
    assert.equal(Actor.state.exit, 'Done: 5 results.');
});

test('a missing event price also makes a run on our key a free sample, and tells us', async () => {
    const Actor = fakeActor({ input: { q: ['coffee'] }, atHome: true, prices: {} });
    const { warnings, log } = collect();
    const createClient = fakeClientFactory({ '/v1/demo/search': [{ items: items(5, 'a') }] });
    await runActor(def, { Actor, log, env: { OKDATA_API_KEY: KEY, APIFY_USER_IS_PAYING: '1' }, createClient });
    assert.equal(Actor.state.pushed.length, 5);
    assert.deepEqual(Actor.state.charged, {});
    assert.equal(Actor.state.values.OUTPUT.billing, 'free sample');
    assert.match(warnings.join('\n'), /Pay-per-event pricing is missing for: search-note/);
});

test('free sample: once its budget is spent, runs end cleanly and point to an own key', async () => {
    for (const code of ['key_budget_exceeded', 'insufficient_balance']) {
        const Actor = fakeActor({ input: { q: ['a'] }, atHome: true, isPayPerEvent: false });
        const createClient = fakeClientFactory(() => new OkdataError('spent', { code, status: 402, fatal: true }));
        await runActor(def, { Actor, log: quietLog, env: { OKDATA_API_KEY: KEY }, createClient });
        assert.equal(Actor.state.failed, null, code);
        assert.match(Actor.state.exit, /free samples are used up/i, code);
        assert.match(Actor.state.exit, /your own okdata API key/, code);
        assert.doesNotMatch(Actor.state.exit, /budget|balance/i, code);
    }
});

test('free sample: any other service error fails the run without its cause', async () => {
    const Actor = fakeActor({ input: { q: ['a'] }, atHome: true, isPayPerEvent: false });
    const createClient = fakeClientFactory(() => new OkdataError('nope', { code: 'unauthorized', status: 401, fatal: true }));
    await runActor(def, { Actor, log: quietLog, env: { OKDATA_API_KEY: KEY }, createClient });
    assert.match(Actor.state.failed, /service is unavailable/);
    assert.doesNotMatch(Actor.state.failed, /unauthorized|refused/i);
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

// Searches with several keywords (sections reading searchQueries).
const kwSection = {
    key: 'search', title: 'Search keywords', field: 'searchQueries', maxField: 'max', kind: 'video',
    event: 'search-video', path: '/v1/demo/search', callPrice: 0.02, pageSize: 3,
    plan: (entry) => ({ params: { query: entry } }),
};
const kwDef = { name: 'demo-keywords', sections: [kwSection] };

/** Answers each keyword with its own pages of item IDs: { keyword: [['a', 'b'], ['c']] }. */
const byQuery = (pagesByQuery, extra = {}) => fakeClientFactory((path, params) => {
    const pages = pagesByQuery[params.query] ?? [];
    const i = params.cursor ? Number(params.cursor) : 0;
    const ids = pages[i] ?? [];
    return { items: ids.map((id) => ({ id })), nextCursor: i + 1 < pages.length ? String(i + 1) : null, ...extra };
});
const ids = (Actor) => Actor.state.pushed.map((r) => r.id);
const comparisonOf = (Actor, i = 0) => Actor.state.values.KEYWORD_COMPARISON.comparisons[i];
const callsFor = (createClient, query) => createClient.calls.filter((c) => c.params.query === query).length;

test('two keywords: a video both find is saved once and lists both keywords with its rank under each', async () => {
    const Actor = fakeActor({ input: { searchQueries: ['camping gear', 'outdoor gear'], max: 3, okdataApiKey: KEY } });
    const createClient = byQuery({ 'camping gear': [['a', 'b', 'c']], 'outdoor gear': [['d', 'b', 'e']] });
    await runActor(kwDef, { Actor, log: quietLog, env: {}, createClient });
    // Best rank first; at equal rank the keyword given first.
    assert.deepEqual(ids(Actor), ['a', 'd', 'b', 'c', 'e']);
    const b = Actor.state.pushed.find((r) => r.id === 'b');
    assert.equal(b.input, 'camping gear');
    assert.deepEqual(b.matched_keywords, [{ keyword: 'camping gear', rank: 2 }, { keyword: 'outdoor gear', rank: 2 }]);
    assert.deepEqual(Actor.state.pushed.find((r) => r.id === 'e').matched_keywords, [{ keyword: 'outdoor gear', rank: 3 }]);
    assert.deepEqual(Object.keys(b).slice(0, 3), ['kind', 'input', 'matched_keywords']);
    assert.deepEqual(Actor.state.values.OUTPUT.failedEntries, []);
    assert.match(Actor.state.exit, /1 result matched more than one keyword; the keyword comparison is in the KEYWORD_COMPARISON record/);
});

test('the run saves the keyword comparison: found, only this keyword, and the overlap of each pair', async () => {
    const Actor = fakeActor({ input: { searchQueries: ['camping gear', 'outdoor gear'], max: 3, okdataApiKey: KEY } });
    const createClient = byQuery({ 'camping gear': [['a', 'b', 'c']], 'outdoor gear': [['d', 'b', 'e']] });
    await runActor(kwDef, { Actor, log: quietLog, env: {}, createClient });
    const record = Actor.state.values.KEYWORD_COMPARISON;
    assert.equal(record.actor, 'demo-keywords');
    assert.equal(record.complete, true);
    const c = comparisonOf(Actor);
    assert.equal(c.section, 'search');
    assert.equal(c.resultsPerKeyword, 3);
    assert.equal(c.uniqueResults, 5);
    assert.equal(c.savedToDataset, 5);
    assert.equal(c.foundByMoreThanOneKeyword, 1);
    assert.deepEqual(c.byKeyword, [
        { keyword: 'camping gear', status: 'complete', found: 3, onlyThisKeyword: 2, alsoFoundByOtherKeywords: 1 },
        { keyword: 'outdoor gear', status: 'complete', found: 3, onlyThisKeyword: 2, alsoFoundByOtherKeywords: 1 },
    ]);
    assert.deepEqual(c.pairs, [{ keywordA: 'camping gear', keywordB: 'outdoor gear', inBoth: 1, shareOfA: 0.333, shareOfB: 0.333, jaccard: 0.2 }]);
});

test('every keyword is searched to the same depth, counting results an earlier keyword found', async () => {
    const Actor = fakeActor({ input: { searchQueries: ['k1', 'k2'], max: 6, okdataApiKey: KEY } });
    const createClient = byQuery({ k1: [['a', 'b', 'c'], ['d', 'e', 'f']], k2: [['a', 'b', 'c'], ['d', 'e', 'g'], ['h', 'i', 'j']] });
    await runActor(kwDef, { Actor, log: quietLog, env: {}, createClient });
    assert.equal(callsFor(createClient, 'k2'), 2);
    assert.deepEqual([...ids(Actor)].sort(), ['a', 'b', 'c', 'd', 'e', 'f', 'g']);
    assert.deepEqual(comparisonOf(Actor).byKeyword.map((k) => [k.found, k.onlyThisKeyword]), [[6, 1], [6, 1]]);
});

test('a keyword whose results an earlier keyword all found is not an empty entry', async () => {
    const Actor = fakeActor({ input: { searchQueries: ['k1', 'k2'], max: 3, okdataApiKey: KEY } });
    const createClient = byQuery({ k1: [['a', 'b', 'c']], k2: [['c', 'b', 'a']] });
    await runActor(kwDef, { Actor, log: quietLog, env: {}, createClient });
    assert.equal(Actor.state.pushed.length, 3);
    assert.deepEqual(Actor.state.values.OUTPUT.failedEntries, []);
    assert.deepEqual(comparisonOf(Actor).pairs[0].inBoth, 3);
    assert.deepEqual(Actor.state.pushed.find((r) => r.id === 'a').matched_keywords, [{ keyword: 'k1', rank: 1 }, { keyword: 'k2', rank: 3 }]);
});

test('a repeat on a later page of the same keyword keeps its first rank', async () => {
    const Actor = fakeActor({ input: { searchQueries: ['k1'], max: 5, okdataApiKey: KEY } });
    const createClient = byQuery({ k1: [['a', 'b', 'c'], ['c', 'd', 'e']] });
    await runActor(kwDef, { Actor, log: quietLog, env: {}, createClient });
    assert.deepEqual(ids(Actor), ['a', 'b', 'c', 'd', 'e']);
    assert.deepEqual(Actor.state.pushed.map((r) => r.matched_keywords[0].rank), [1, 2, 3, 4, 5]);
    assert.equal(comparisonOf(Actor).byKeyword[0].found, 5);
});

test('one keyword: rows are saved page by page, each with its keyword and rank', async () => {
    const Actor = fakeActor({ input: { searchQueries: ['k1'], max: 6, okdataApiKey: KEY } });
    const savedBeforeCall = [];
    const createClient = fakeClientFactory((path, params) => {
        savedBeforeCall.push(Actor.state.pushed.length);
        return params.cursor ? { items: items(3, 'b') } : { items: items(3, 'a'), nextCursor: 'c1' };
    });
    await runActor(kwDef, { Actor, log: quietLog, env: {}, createClient });
    assert.deepEqual(savedBeforeCall, [0, 3]);
    assert.deepEqual(Actor.state.pushed[4].matched_keywords, [{ keyword: 'k1', rank: 5 }]);
    assert.deepEqual(comparisonOf(Actor).pairs, []);
    assert.doesNotMatch(Actor.state.exit, /matched more than one keyword/);
});

test('per result: every saved row is charged once and a duplicate is never charged', async () => {
    const Actor = fakeActor({ input: { searchQueries: ['k1', 'k2'], max: 3 }, atHome: true, prices: { 'search-video': 0.01 } });
    const createClient = byQuery({ k1: [['a', 'b', 'c']], k2: [['b', 'c', 'd']] });
    await runActor(kwDef, { Actor, log: quietLog, env: { OKDATA_API_KEY: KEY, APIFY_USER_IS_PAYING: '1' }, createClient });
    assert.deepEqual([...ids(Actor)].sort(), ['a', 'b', 'c', 'd']);
    assert.equal(Actor.state.charged['search-video'], 4);
});

test('max cost: rows waiting for the other keywords count against the budget', async () => {
    // 5 rows of budget; a call needs 3 to pay back (0.02 / (0.8 * 0.01)). After k1, 3 rows wait: no call for k2.
    const Actor = fakeActor({ input: { searchQueries: ['k1', 'k2'], max: 3 }, atHome: true, prices: { 'search-video': 0.01 }, maxCharge: 0.05 });
    const createClient = byQuery({ k1: [['a', 'b', 'c']], k2: [['d', 'e', 'f']] });
    await runActor(kwDef, { Actor, log: quietLog, env: { OKDATA_API_KEY: KEY, APIFY_USER_IS_PAYING: '1' }, createClient });
    assert.equal(createClient.calls.length, 1);
    assert.equal(Actor.state.charged['search-video'], 3);
    assert.deepEqual(comparisonOf(Actor).byKeyword.map((k) => k.status), ['complete', 'not_searched']);
    assert.equal(Actor.state.values.KEYWORD_COMPARISON.complete, false);
    assert.match(Actor.state.exit, /maximum cost per run/);
});

test('max cost: rows past the budget are not saved, and nothing is pushed once it is spent', async () => {
    // 4 rows of budget, a page of 5: the call is allowed (3 pay it back) but only 4 rows fit.
    const def5 = { name: 'demo-keywords', sections: [{ ...kwSection, pageSize: 5 }] };
    const Actor = fakeActor({ input: { searchQueries: ['k1', 'k2'], max: 5 }, atHome: true, prices: { 'search-video': 0.01 }, maxCharge: 0.04 });
    const createClient = byQuery({ k1: [['a', 'b', 'c', 'd', 'e']], k2: [['f', 'g', 'h', 'i', 'j']] });
    await runActor(def5, { Actor, log: quietLog, env: { OKDATA_API_KEY: KEY, APIFY_USER_IS_PAYING: '1' }, createClient });
    assert.equal(createClient.calls.length, 1);
    assert.deepEqual(ids(Actor), ['a', 'b', 'c', 'd']);
    assert.equal(Actor.state.charged['search-video'], 4);
});

test('free sample: the keywords share the free calls evenly and the run keeps to 20 results', async () => {
    const Actor = fakeActor({ input: { searchQueries: ['k1', 'k2'], max: 100 }, atHome: true, isPayPerEvent: false });
    const page = (prefix, i) => Array.from({ length: 20 }, (_, n) => `${prefix}${i}-${n}`);
    const createClient = byQuery({ k1: [page('a', 0), page('a', 1)], k2: [page('b', 0), page('b', 1)] });
    await runActor(kwDef, { Actor, log: quietLog, env: { OKDATA_API_KEY: KEY }, createClient });
    assert.equal(callsFor(createClient, 'k1'), 1);
    assert.equal(callsFor(createClient, 'k2'), 1);
    assert.equal(Actor.state.pushed.length, FREE_PLAN_MAX_RESULTS);
    // Best rank first, so the sample holds the top results of both keywords.
    assert.equal(Actor.state.pushed.filter((r) => r.input === 'k1').length, 10);
    assert.equal(Actor.state.pushed.filter((r) => r.input === 'k2').length, 10);
    const c = comparisonOf(Actor);
    assert.deepEqual(c.byKeyword.map((k) => [k.found, k.status]), [[20, 'partial'], [20, 'partial']]);
    assert.equal(c.uniqueResults, 40);
    assert.equal(c.savedToDataset, 20);
    assert.equal(Actor.state.values.OUTPUT.stoppedBecause, 'free-plan');
    assert.match(Actor.state.exit, /free sample/i);
    assert.match(Actor.state.exit, /keywords share it/);
    assert.deepEqual(Actor.state.charged, {});
});

test('free sample with more keywords than free calls: the rest are listed as not searched', async () => {
    const Actor = fakeActor({ input: { searchQueries: ['k1', 'k2', 'k3', 'k4'], max: 3 }, atHome: true, isPayPerEvent: false });
    const createClient = byQuery({ k1: [['a']], k2: [['b']], k3: [['c']], k4: [['d']] });
    await runActor(kwDef, { Actor, log: quietLog, env: { OKDATA_API_KEY: KEY }, createClient });
    assert.equal(createClient.calls.length, 3);
    assert.deepEqual(ids(Actor).sort(), ['a', 'b', 'c']);
    assert.deepEqual(comparisonOf(Actor).byKeyword.map((k) => k.status), ['complete', 'complete', 'complete', 'not_searched']);
    assert.equal(Actor.state.values.OUTPUT.stoppedBecause, 'free-plan');
});

test('rows waiting for the other keywords are still saved when the run stops on an error', async () => {
    const Actor = fakeActor({ input: { searchQueries: ['k1', 'k2'], max: 3, okdataApiKey: KEY } });
    const createClient = fakeClientFactory((path, params) => (params.query === 'k1'
        ? { items: items(3, 'a') }
        : new OkdataError('balance', { code: 'insufficient_balance', status: 402, fatal: true })));
    await runActor(kwDef, { Actor, log: quietLog, env: {}, createClient });
    assert.equal(Actor.state.pushed.length, 3);
    assert.match(Actor.state.failed, /okdata balance is too low/);
    assert.deepEqual(comparisonOf(Actor).byKeyword.map((k) => k.status), ['complete', 'failed']);
    assert.equal(Actor.state.values.OUTPUT.results, 3);
});

test('the no-results guard counts rows that wait for the other keywords', async () => {
    const queries = ['k1', 'k2', 'k3', 'k4', 'k5'];
    const Actor = fakeActor({ input: { searchQueries: queries, max: 3 }, atHome: true, prices: { 'search-video': 0.01 } });
    const createClient = fakeClientFactory((path, params) => ({ items: items(3, params.query), amount: 0.1 }));
    await runActor(kwDef, { Actor, log: quietLog, env: { OKDATA_API_KEY: KEY, APIFY_USER_IS_PAYING: '1' }, createClient });
    assert.equal(createClient.calls.length, 5);
    assert.equal(Actor.state.pushed.length, 15);
    assert.equal(Actor.state.values.OUTPUT.stoppedBecause, null);
});

test('each platform of a multi-platform search has its own rows and its own comparison', async () => {
    const platformSection = (platform) => ({ ...kwSection, key: platform, platform, path: `/v1/${platform}/search`, event: `${platform}-video` });
    const multi = { name: 'demo-multi', sections: [platformSection('p1'), platformSection('p2')] };
    const Actor = fakeActor({ input: { searchQueries: ['k1', 'k2'], max: 3, okdataApiKey: KEY } });
    const createClient = fakeClientFactory((path, params) => ({ items: [{ id: 'same' }, { id: `${path}-${params.query}` }] }));
    await runActor(multi, { Actor, log: quietLog, env: {}, createClient });
    assert.equal(Actor.state.pushed.filter((r) => r.id === 'same').length, 2);
    const record = Actor.state.values.KEYWORD_COMPARISON;
    assert.deepEqual(record.comparisons.map((c) => [c.section, c.platform, c.uniqueResults, c.pairs[0].inBoth]), [['p1', 'p1', 3, 1], ['p2', 'p2', 3, 1]]);
});

test('a keyword Actor run without keywords still saves an empty comparison; other Actors save none', async () => {
    const withProfiles = { name: 'demo-keywords', sections: [kwSection, { ...def.sections[0], key: 'profile', field: 'profiles' }] };
    const Actor = fakeActor({ input: { profiles: ['someone'], okdataApiKey: KEY } });
    await runActor(withProfiles, { Actor, log: quietLog, env: {}, createClient: fakeClientFactory(() => ({ items: items(2) })) });
    assert.deepEqual(Actor.state.values.KEYWORD_COMPARISON.comparisons, []);
    assert.equal(Actor.state.pushed[0].matched_keywords, undefined);

    const plain = fakeActor({ input: { q: ['coffee'], okdataApiKey: KEY } });
    await runActor(def, { Actor: plain, log: quietLog, env: {}, createClient: fakeClientFactory(() => ({ items: items(2) })) });
    assert.equal(plain.state.values.KEYWORD_COMPARISON, undefined);
    assert.equal(plain.state.pushed[0].matched_keywords, undefined);
});
