// Searches with several keywords: which keywords found each item and at what rank, and how the
// keywords overlap. The run loop (runner.js) keeps one KeywordMatches per keyword-search section.

/** The key-value store record that holds the keyword comparison of a run. */
export const KEYWORD_COMPARISON_KEY = 'KEYWORD_COMPARISON';

/** A section that searches the keywords of `searchQueries`, page by page. */
export const isKeywordSection = (section) => section.field === 'searchQueries' && !section.single && !section.fixedEntries;

/** Whether an Actor searches by keyword, so its runs save a keyword comparison. */
export const hasKeywordSearch = (def) => def.sections.some(isKeywordSection);

const ratio = (part, whole) => (whole ? Math.round((part / whole) * 1000) / 1000 : 0);

export class KeywordMatches {
    /** @param {string[]} keywords the section's keywords, in the order they were given */
    constructor(keywords) {
        this.keywords = keywords;
        this.position = new Map(keywords.map((k, i) => [k, i]));
        this.found = new Map(keywords.map((k) => [k, []])); // keyword -> keys of the items it found, in rank order
        this.matches = new Map(); // item key -> [{ keyword, rank }], in the order the keywords were given
        this.status = new Map(keywords.map((k) => [k, 'not_searched']));
        this.unkeyed = 0;
    }

    get size() {
        return this.keywords.length;
    }

    /**
     * Records that `keyword` returned an item. `key` is null for an item without an ID, which then counts as its own result.
     * @returns {{ key: string, rank: number, isNew: boolean } | null} null when this keyword returned the item before
     */
    add(keyword, key) {
        const id = key ?? `unkeyed:${(this.unkeyed += 1)}`;
        const earlier = this.matches.get(id) ?? [];
        if (earlier.some((m) => m.keyword === keyword)) return null;
        const list = this.found.get(keyword);
        list.push(id);
        const rank = list.length;
        this.matches.set(id, [...earlier, { keyword, rank }]);
        return { key: id, rank, isNew: earlier.length === 0 };
    }

    /** Every keyword that found the item, with its rank under each (1 is the first result). */
    matchesOf(key) {
        return (this.matches.get(key) ?? []).map((m) => ({ ...m }));
    }

    /** Where the item goes in the dataset: its best rank under any keyword, then the position of that keyword. */
    sortKey(key) {
        let best = null;
        for (const m of this.matches.get(key) ?? []) if (!best || m.rank < best.rank) best = m;
        return best ? [best.rank, this.position.get(best.keyword)] : [Infinity, Infinity];
    }

    /** complete, partial (stopped before the depth asked for), failed or not_searched. */
    setStatus(keyword, status) {
        this.status.set(keyword, status);
    }

    /** How many items more than one keyword found. */
    sharedCount() {
        let n = 0;
        for (const list of this.matches.values()) if (list.length > 1) n += 1;
        return n;
    }

    /** Per keyword: results found and how many no other keyword found. Per pair of keywords: results both found. */
    compare() {
        const sets = this.keywords.map((k) => new Set(this.found.get(k)));
        const byKeyword = this.keywords.map((keyword, i) => {
            const onlyThisKeyword = [...sets[i]].filter((key) => this.matches.get(key).length === 1).length;
            return {
                keyword,
                status: this.status.get(keyword),
                found: sets[i].size,
                onlyThisKeyword,
                alsoFoundByOtherKeywords: sets[i].size - onlyThisKeyword,
            };
        });
        const pairs = [];
        for (let i = 0; i < sets.length; i += 1) {
            for (let j = i + 1; j < sets.length; j += 1) {
                const inBoth = [...sets[i]].filter((key) => sets[j].has(key)).length;
                pairs.push({
                    keywordA: this.keywords[i],
                    keywordB: this.keywords[j],
                    inBoth,
                    shareOfA: ratio(inBoth, sets[i].size),
                    shareOfB: ratio(inBoth, sets[j].size),
                    jaccard: ratio(inBoth, sets[i].size + sets[j].size - inBoth),
                });
            }
        }
        return { keywords: this.keywords, uniqueResults: this.matches.size, foundByMoreThanOneKeyword: this.sharedCount(), byKeyword, pairs };
    }
}
