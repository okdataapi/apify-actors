import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildReadme } from '../scripts/readme.mjs';

const ACTORS = join(dirname(fileURLToPath(import.meta.url)), '..', 'actors');

const demoDef = (zh) => ({
    name: 'demo-scraper',
    title: 'Demo Scraper',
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

test('a Chinese section with every event price follows the intro when readme.zh is set', () => {
    const md = buildReadme(demoDef(zh), [], []);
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
    for (const name of ['bilibili-scraper', 'china-social-media-scraper', 'wechat-channels-scraper', 'weibo-scraper', 'xiaohongshu-scraper']) {
        assert.ok(withZh.includes(name), `${name} has no readme.zh`);
    }
    for (const def of defs.filter((d) => d.readme.zh)) {
        const md = buildReadme(def, [], defs);
        assert.ok(md.includes('## 中文说明'), def.name);
        assert.ok(md.includes('okdata 社媒数据 API'), `${def.name}: the Chinese intro names the brand`);
    }
});
