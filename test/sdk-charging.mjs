// End-to-end check of per-result charging with the real Apify SDK, locally and offline:
// ACTOR_TEST_PAY_PER_EVENT prices every event at $1, and the charging log dataset records
// each charge. okdata is replaced by a fake client, so nothing is called or spent.
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'okdata-sdk-'));
mkdirSync(join(dir, 'key_value_stores', 'default'), { recursive: true });
writeFileSync(join(dir, 'key_value_stores', 'default', 'INPUT.json'), JSON.stringify({ q: ['coffee'], max: 25 }));
Object.assign(process.env, {
    CRAWLEE_STORAGE_DIR: dir,
    APIFY_LOCAL_STORAGE_DIR: dir,
    CRAWLEE_PURGE_ON_START: '0',
    ACTOR_TEST_PAY_PER_EVENT: 'true',
    ACTOR_USE_CHARGING_LOG_DATASET: 'true',
    ACTOR_MAX_TOTAL_CHARGE_USD: '30',
    APIFY_USER_IS_PAYING: '1',
});
delete process.env.APIFY_IS_AT_HOME;

const { Actor } = await import('apify');
const { runActor } = await import('../shared/runner.js');
const { fakeClientFactory } = await import('./fakes.mjs');

const def = {
    name: 'sdk-check',
    sections: [{
        key: 'search', title: 'Search', field: 'q', maxField: 'max', kind: 'note', event: 'search-note',
        path: '/v1/demo', callPrice: 0.5, pageSize: 10, plan: (entry) => ({ params: { query: entry } }),
    }],
};
const page = (p) => ({ items: Array.from({ length: 10 }, (_, i) => ({ id: `${p}-${i}` })), nextCursor: `${p}+` });
const createClient = fakeClientFactory((path, params, calls) => page(calls.length));
const env = { ...process.env, OKDATA_API_KEY: 'okd_fake_key_for_sdk_check' };
const quiet = { warning: () => {}, error: () => {}, info: () => {} };
const noExit = { ...Actor, exit: async (m) => { noExit.message = m; await Actor.exit(m, { exit: false }); } };
Object.setPrototypeOf(noExit, Actor);

await runActor(def, { Actor: noExit, log: quiet, env, createClient });

const read = (name) => readdirSync(join(dir, 'datasets', name)).filter((f) => f.endsWith('.json') && !f.startsWith('__'))
    .map((f) => JSON.parse(readFileSync(join(dir, 'datasets', name, f), 'utf8')));
const rows = read('default');
const log = read('charging_log');
const charged = log.filter((r) => r.eventName === 'search-note').reduce((n, r) => n + r.chargedCount, 0);
console.log(`rows=${rows.length} charged search-note=${charged} message="${noExit.message}"`);
// $30 budget at $1 per event locally = 30 rows at most; the budget stops the run.
assert.ok(rows.length > 0 && rows.length <= 30, 'rows stay within the maximum charge');
assert.equal(charged, rows.length, 'one search-note event per stored row');
assert.match(noExit.message, /maximum cost per run/);
rmSync(dir, { recursive: true, force: true });
console.log('sdk charging check passed');
