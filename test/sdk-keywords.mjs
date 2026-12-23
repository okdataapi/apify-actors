// Offline check of a search with two keywords on the real Apify SDK: rows wait for the second
// keyword, then are saved once each with every keyword that found them, charged one event per
// stored row within the maximum charge, and the KEYWORD_COMPARISON record is written.
// ACTOR_TEST_PAY_PER_EVENT prices every event at $1; okdata is a fake client, nothing is spent.
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'okdata-sdk-kw-'));
mkdirSync(join(dir, 'key_value_stores', 'default'), { recursive: true });
writeFileSync(join(dir, 'key_value_stores', 'default', 'INPUT.json'), JSON.stringify({ searchQueries: ['k1', 'k2'], max: 3 }));
Object.assign(process.env, {
    CRAWLEE_STORAGE_DIR: dir,
    APIFY_LOCAL_STORAGE_DIR: dir,
    CRAWLEE_PURGE_ON_START: '0',
    ACTOR_TEST_PAY_PER_EVENT: 'true',
    ACTOR_USE_CHARGING_LOG_DATASET: 'true',
    ACTOR_MAX_TOTAL_CHARGE_USD: '4',
    APIFY_USER_IS_PAYING: '1',
});
delete process.env.APIFY_IS_AT_HOME;

const { Actor } = await import('apify');
const { runActor } = await import('../shared/runner.js');
const { fakeClientFactory } = await import('./fakes.mjs');

const def = {
    name: 'sdk-keywords',
    sections: [{
        key: 'search', title: 'Search', field: 'searchQueries', maxField: 'max', kind: 'video', event: 'search-video',
        path: '/v1/demo', callPrice: 0.5, pageSize: 3, plan: (entry) => ({ params: { query: entry } }),
    }],
};
// k1 finds a, b, c; k2 finds c first, then d and e. Five videos, c found by both.
const answers = { k1: ['a', 'b', 'c'], k2: ['c', 'd', 'e'] };
const createClient = fakeClientFactory((path, params) => ({ items: answers[params.query].map((id) => ({ id })) }));
const env = { ...process.env, OKDATA_API_KEY: 'okd_fake_key_for_sdk_check' };
const quiet = { warning: () => {}, error: () => {}, info: () => {} };
const noExit = { ...Actor, exit: async (m) => { noExit.message = m; await Actor.exit(m, { exit: false }); } };
Object.setPrototypeOf(noExit, Actor);

await runActor(def, { Actor: noExit, log: quiet, env, createClient });

const read = (name) => readdirSync(join(dir, 'datasets', name)).filter((f) => f.endsWith('.json') && !f.startsWith('__'))
    .sort().map((f) => JSON.parse(readFileSync(join(dir, 'datasets', name, f), 'utf8')));
const rows = read('default');
const log = read('charging_log');
const charged = log.filter((r) => r.eventName === 'search-video').reduce((n, r) => n + r.chargedCount, 0);
const recordPath = join(dir, 'key_value_stores', 'default', 'KEYWORD_COMPARISON.json');
assert.ok(existsSync(recordPath), 'KEYWORD_COMPARISON record saved');
const comparison = JSON.parse(readFileSync(recordPath, 'utf8')).comparisons[0];
console.log(`rows=${rows.map((r) => r.id).join(',')} charged=${charged} message="${noExit.message}"`);

// Both keywords were searched before anything was saved, so c carries both, best rank first.
assert.equal(createClient.calls.length, 2);
assert.deepEqual(rows.slice(0, 2).map((r) => r.id), ['a', 'c']);
assert.deepEqual(rows.find((r) => r.id === 'c').matched_keywords, [{ keyword: 'k1', rank: 3 }, { keyword: 'k2', rank: 1 }]);
// $4 at $1 a row: four of the five videos are stored, each charged once; the duplicate is never charged.
assert.ok(rows.length <= 4 && rows.length >= 3, 'rows stay within the maximum charge');
assert.equal(charged, rows.length, 'one search-video event per stored row');
assert.equal(new Set(rows.map((r) => r.id)).size, rows.length, 'no row twice');
assert.equal(comparison.uniqueResults, 5);
assert.deepEqual(comparison.pairs[0], { keywordA: 'k1', keywordB: 'k2', inBoth: 1, shareOfA: 0.333, shareOfB: 0.333, jaccard: 0.2 });
assert.equal(comparison.savedToDataset, rows.length);
assert.match(noExit.message, /maximum cost per run/);
rmSync(dir, { recursive: true, force: true });
console.log('sdk keyword check passed');
