import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildReadme } from '../scripts/readme.mjs';
import { accountOf, datasetSchema, inputSchema, outputSchema, PER_RESULT_PRICING, PUBLIC_ACTORS, ROW_FIELDS } from '../scripts/schemas.mjs';

const ACTORS = join(dirname(fileURLToPath(import.meta.url)), '..', 'actors');

const demoDef = (zh) => ({
    name: 'demo-scraper',
    title: 'Demo Scraper',
    platformName: 'Demo',
    views: ['posts'],
    events: {
        'search-post': { title: 'Post', description: 'One post.', priceUsd: 0.001 },
        'post-comment': { title: 'Comment', description: 'One comment.', priceUsd: 0.0015 },
    },
    input: { searchQueries: { title: 'Search keywords', type: 'array', description: 'Keywords.' } },
    sections: [{ key: 'search', field: 'searchQueries', event: 'search-post' }],
    readme: {
        intro: 'Intro in English.',
        uses: ['A use.'],
        returns: { search: 'Posts' },
        exampleInput: { searchQueries: ['a'] },
        ...(zh ? { zh } : {}),
    },
});

const zh = { intro: '中文开头一段。', events: { 'search-post': '关键词搜到的帖子', 'post-comment': '评论' } };

test('with per-result pricing, a Chinese section with every event price follows the intro', () => {
    const md = buildReadme(demoDef(zh), [], [], { perResult: true });
    const at = (s) => md.indexOf(s);
    assert.ok(at('## 中文说明') > at('Intro in English.'));
    assert.ok(at('## 中文说明') < at('## What you can do with it'));
    assert.ok(md.includes('中文开头一段。'));
    assert.ok(md.includes('- 关键词搜到的帖子：$0.001\n- 评论：$0.0015'));
    assert.ok(md.includes('https://okdata.online/?src=apify-demo-scraper'));
});

test('no Chinese section without readme.zh', () => {
    assert.ok(!buildReadme(demoDef(), [], []).includes('中文说明'));
});

test('a Chinese section must name every event', () => {
    const partial = { ...zh, events: { 'search-post': '关键词搜到的帖子' } };
    assert.throws(() => buildReadme(demoDef(partial), [], []), /missing: post-comment/);
});

test('a Chinese section refuses event names the Actor does not have', () => {
    const extra = { ...zh, events: { ...zh.events, 'old-event': '旧的' } };
    assert.throws(() => buildReadme(demoDef(extra), [], []), /unknown: old-event/);
});

test('the first five Actors to publish carry a Chinese section that builds', async () => {
    const names = readdirSync(ACTORS).filter((n) => existsSync(join(ACTORS, n, 'src', 'actor.js')));
    const defs = await Promise.all(names.map(async (n) => (await import(pathToFileURL(join(ACTORS, n, 'src', 'actor.js')).href)).default));
    const withZh = defs.filter((d) => d.readme.zh).map((d) => d.name).sort();
    for (const name of PUBLIC_ACTORS) {
        assert.ok(withZh.includes(name), `${name} has no readme.zh`);
    }
    for (const def of defs.filter((d) => d.readme.zh)) {
        const md = buildReadme(def, [], defs);
        assert.ok(md.includes('## 中文说明'), def.name);
        assert.ok(md.includes('okdata 社媒数据 API'), `${def.name}: the Chinese intro names the brand`);
    }
});

test('without per-result pricing the README offers a free sample and an own key, and shows no event prices', () => {
    const md = buildReadme(demoDef(zh), [], [], { perResult: false });
    assert.ok(md.includes('## Pricing'));
    assert.match(md, /free sample/i);
    assert.match(md, /at most 20 results/);
    assert.doesNotMatch(md, /priced per result|per result on Apify|Maximum cost per run/);
    assert.ok(!md.includes('$0.001') && !md.includes('$0.0015'), 'event prices are not shown');
    assert.ok(md.includes('不填 key 也能免费试用'));
    assert.ok(!md.includes('按条计费'));
    assert.match(md, /new okdata accounts get \$0\.20 of trial credit/);
    assert.ok(md.includes('新账户第一次登录送 $0.20 试用额度'));
});

test('without per-result pricing the input form offers a free sample, not per-result billing', () => {
    const text = JSON.stringify(inputSchema(demoDef(zh), { perResult: false }));
    assert.match(text, /free sample/i);
    assert.doesNotMatch(text, /per result on Apify|Pricing tab|per-result charge/);
});

test('README and input form follow PER_RESULT_PRICING unless told otherwise', () => {
    const def = demoDef(zh);
    assert.equal(buildReadme(def, [], []), buildReadme(def, [], [], { perResult: PER_RESULT_PRICING }));
    assert.deepEqual(inputSchema(def), inputSchema(def, { perResult: PER_RESULT_PRICING }));
});

test('More okdata Actors links only the public ones, never itself', async () => {
    const names = readdirSync(ACTORS).filter((n) => existsSync(join(ACTORS, n, 'src', 'actor.js')));
    const defs = await Promise.all(names.map(async (n) => (await import(pathToFileURL(join(ACTORS, n, 'src', 'actor.js')).href)).default));
    const def = defs.find((d) => d.name === 'xiaohongshu-scraper');
    const md = buildReadme(def, [], defs);
    // Actors live under more than one account (okdata, and the organization okdataapi since 12-23).
    const accounts = [...new Set(defs.map(accountOf))].join('|');
    const linked = [...md.matchAll(new RegExp(`https://apify\\.com/(?:${accounts})/([a-z0-9-]+)`, 'g'))].map((m) => m[1]);
    assert.deepEqual([...new Set(linked)].sort(), PUBLIC_ACTORS.filter((n) => n !== def.name).sort());
});

test('the first screen says what the Actor returns and what it costs, before the Chinese section', () => {
    for (const perResult of [false, true]) {
        const md = buildReadme(demoDef(zh), [], [], { perResult });
        const at = (x) => md.indexOf(x);
        assert.ok(at('**Cost:**') > at('Intro in English.'), `cost line after the intro (perResult ${perResult})`);
        assert.ok(at('## What you get') > at('**Cost:**') && at('## What you get') < at('## 中文说明'), `what you get on the first screen (perResult ${perResult})`);
    }
    assert.match(buildReadme(demoDef(zh), [], [], { perResult: false }), /\*\*Cost:\*\* free to try\. Without an okdata API key, each run is a free sample of at most 20 results\./);
    assert.match(buildReadme(demoDef(zh), [], [], { perResult: true }), /\*\*Cost:\*\* priced per result, from \$0\.001 a row/);
});

// Keyword searches: the README, dataset view and output schema explain and link the keyword comparison.
const kwDef = () => ({
    ...demoDef(zh),
    input: {
        searchQueries: { title: 'Search keywords', type: 'array', description: 'Keywords.' },
        maxPerQuery: { title: 'Max posts per keyword', type: 'integer', description: 'How many.' },
    },
    sections: [{ key: 'search', field: 'searchQueries', maxField: 'maxPerQuery', kind: 'post', event: 'search-post' }],
});
const plainDef = () => ({ ...demoDef(zh), sections: [{ key: 'comments', field: 'postUrls', kind: 'comment', event: 'post-comment' }] });

test('a keyword search README explains matched_keywords and the KEYWORD_COMPARISON record', () => {
    const md = buildReadme(kwDef(), [], [], { perResult: false });
    const at = (s) => md.indexOf(s);
    assert.ok(at('## Several keywords in one run') > at('## What you get'));
    assert.ok(at('## Several keywords in one run') < at('## How to use'));
    assert.match(md, /each post comes back once, however many keywords found it/);
    assert.match(md, /\*\*Max posts per keyword\*\*/);
    assert.match(md, /is a free sample \(see Pricing\); the keywords share it evenly/);
    assert.ok(md.includes('免费试用时几个词平分额度'));
    assert.ok(md.includes('| `matched_keywords` |'));
    assert.ok(md.includes('`KEYWORD_COMPARISON`'));
    assert.ok(md.includes('`matched_keywords` 写明它被哪几个关键词搜到'));
    assert.ok(md.includes('KEYWORD_COMPARISON` 记录'));
});

test('a real keyword comparison, when given, is shown in the README', () => {
    const sample = { actor: 'demo-scraper', comparisons: [{ keywords: ['露营装备', '户外装备'], pairs: [{ inBoth: 3 }] }] };
    const md = buildReadme(kwDef(), [], [], { perResult: false, comparisonSample: sample });
    assert.ok(md.includes('A real comparison from a test run'));
    assert.ok(md.includes('"inBoth": 3'));
});

test('an Actor without keyword search says nothing about keyword comparisons', () => {
    const md = buildReadme(plainDef(), [], [], { perResult: false });
    assert.ok(!md.includes('Several keywords') && !md.includes('KEYWORD_COMPARISON') && !md.includes('matched_keywords'));
});

test('keyword Actors show matched keywords in the posts view and link the comparison in the output schema', () => {
    const ds = datasetSchema({ ...kwDef(), views: ['posts'] });
    assert.deepEqual(ds.views.overview.transformation.fields.slice(0, 2), ['input', 'matched_keywords']);
    assert.equal(ds.views.overview.display.properties.matched_keywords.format, 'array');
    assert.ok(ROW_FIELDS.matched_keywords);
    const out = outputSchema(kwDef());
    assert.equal(out.properties.keywordComparison.template, '{{links.apiDefaultKeyValueStoreUrl}}/records/KEYWORD_COMPARISON');

    assert.ok(!datasetSchema({ ...plainDef(), views: ['posts'] }).views.overview.transformation.fields.includes('matched_keywords'));
    assert.equal(outputSchema(plainDef()).properties.keywordComparison, undefined);
});
