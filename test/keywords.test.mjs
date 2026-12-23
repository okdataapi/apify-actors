import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KeywordMatches, hasKeywordSearch, isKeywordSection } from '../shared/keywords.js';

const tracker = (keywords, found) => {
    const matches = new KeywordMatches(keywords);
    for (const [keyword, keys] of Object.entries(found)) for (const key of keys) matches.add(keyword, key);
    return matches;
};

test('add gives each keyword its own ranks and tells new items from ones an earlier keyword found', () => {
    const m = new KeywordMatches(['a', 'b']);
    assert.deepEqual(m.add('a', 'x'), { key: 'x', rank: 1, isNew: true });
    assert.deepEqual(m.add('a', 'y'), { key: 'y', rank: 2, isNew: true });
    assert.deepEqual(m.add('b', 'y'), { key: 'y', rank: 1, isNew: false });
    assert.deepEqual(m.matchesOf('y'), [{ keyword: 'a', rank: 2 }, { keyword: 'b', rank: 1 }]);
});

test('add returns null for a repeat within one keyword, which keeps its first rank', () => {
    const m = new KeywordMatches(['a']);
    m.add('a', 'x');
    assert.equal(m.add('a', 'x'), null);
    assert.deepEqual(m.add('a', 'y'), { key: 'y', rank: 2, isNew: true });
});

test('items without an ID count as their own result', () => {
    const m = new KeywordMatches(['a', 'b']);
    const first = m.add('a', null);
    const second = m.add('b', null);
    assert.ok(first.isNew && second.isNew);
    assert.notEqual(first.key, second.key);
});

test('matchesOf returns copies, so a saved row never changes afterwards', () => {
    const m = tracker(['a', 'b'], { a: ['x'] });
    const saved = m.matchesOf('x');
    m.add('b', 'x');
    assert.deepEqual(saved, [{ keyword: 'a', rank: 1 }]);
    assert.equal(m.matchesOf('x').length, 2);
});

test('compare counts results per keyword, results only one keyword found, and every pair', () => {
    const m = tracker(['露营装备', '户外装备', '帐篷'], {
        露营装备: ['v1', 'v2', 'v3', 'v4'],
        户外装备: ['v3', 'v4', 'v5'],
        帐篷: ['v1', 'v6'],
    });
    const c = m.compare();
    assert.deepEqual(c.keywords, ['露营装备', '户外装备', '帐篷']);
    assert.equal(c.uniqueResults, 6);
    assert.equal(c.foundByMoreThanOneKeyword, 3);
    assert.deepEqual(c.byKeyword.map(({ keyword, found, onlyThisKeyword, alsoFoundByOtherKeywords }) => [keyword, found, onlyThisKeyword, alsoFoundByOtherKeywords]), [
        ['露营装备', 4, 1, 3],
        ['户外装备', 3, 1, 2],
        ['帐篷', 2, 1, 1],
    ]);
    assert.deepEqual(c.pairs[0], { keywordA: '露营装备', keywordB: '户外装备', inBoth: 2, shareOfA: 0.5, shareOfB: 0.667, jaccard: 0.4 });
    assert.deepEqual(c.pairs.map((p) => [p.keywordA, p.keywordB, p.inBoth]), [['露营装备', '户外装备', 2], ['露营装备', '帐篷', 1], ['户外装备', '帐篷', 0]]);
});

test('a keyword starts as not searched; its status is what the run last set', () => {
    const m = tracker(['a', 'b'], { a: ['x'] });
    m.setStatus('a', 'complete');
    assert.deepEqual(m.compare().byKeyword.map((k) => k.status), ['complete', 'not_searched']);
});

test('one keyword: nothing to pair, and an empty keyword has zero shares, not NaN', () => {
    const one = tracker(['a'], { a: ['x', 'y'] }).compare();
    assert.deepEqual(one.pairs, []);
    assert.equal(one.byKeyword[0].onlyThisKeyword, 2);
    const empty = tracker(['a', 'b'], { a: ['x'] }).compare();
    assert.deepEqual(empty.pairs[0], { keywordA: 'a', keywordB: 'b', inBoth: 0, shareOfA: 0, shareOfB: 0, jaccard: 0 });
});

test('sortKey orders by the best rank under any keyword, then by the keyword given first', () => {
    const m = tracker(['a', 'b'], { a: ['x', 'y', 'z'], b: ['z', 'w'] });
    assert.deepEqual(m.sortKey('x'), [1, 0]);
    assert.deepEqual(m.sortKey('z'), [1, 1]);
    assert.deepEqual(m.sortKey('w'), [2, 1]);
    assert.deepEqual(m.sortKey('y'), [2, 0]);
});

test('keyword sections are the searchQueries lists read page by page', () => {
    assert.ok(isKeywordSection({ field: 'searchQueries' }));
    assert.ok(!isKeywordSection({ field: 'searchQueries', single: true }));
    assert.ok(!isKeywordSection({ field: 'profileUrls' }));
    assert.ok(!isKeywordSection({ fixedEntries: () => ['all'], field: 'searchQueries' }));
    assert.ok(hasKeywordSearch({ sections: [{ field: 'profileUrls' }, { field: 'searchQueries' }] }));
    assert.ok(!hasKeywordSearch({ sections: [{ field: 'videoUrls' }] }));
});
