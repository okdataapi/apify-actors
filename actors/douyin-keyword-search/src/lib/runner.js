// Shared run loop for the okdata Actors. Each Actor describes its sections (what to read and
// which okdata endpoint answers it) in src/actor.js; this file does the rest: key choice,
// paging, de-duplication, pay-per-event charging, the free-plan limit, the keyword comparison
// and the run summary.
import { createOkdataClient, OkdataError } from './okdata.js';
import { InputError } from './links.js';
import { KEYWORD_COMPARISON_KEY, KeywordMatches, hasKeywordSearch, isKeywordSection } from './keywords.js';

export const FREE_PLAN_MAX_RESULTS = 20;
export const FREE_PLAN_MAX_CALLS = 3;
export const APIFY_SHARE = 0.8;
const MAX_PAGES_PER_ENTRY = 500;
// Per-result mode: inputs that return nothing still cost okdata a call. Stop after this much
// spent in a row without a single result (a list of dead links, a typo in every ID).
const MAX_SPEND_WITHOUT_RESULTS_USD = 0.25;
// The rows of a search with several keywords wait until every keyword is searched, so each row lists
// all the keywords that found it. Past this many waiting rows they are saved early, to bound memory.
const MAX_WAITING_ROWS = 20_000;
const STATUS_EVERY_MS = 5000;
const DATASET_ITEM_EVENT = 'apify-default-dataset-item';

export const siteUrl = (def) => `https://okdata.online/?src=apify-${def.name}`;
export const TRIAL_CREDIT = 'new okdata accounts get $0.20 of trial credit';
/** Errors that mean the free samples on our key are spent for now (its daily or monthly cap, or the balance). */
const FREE_SAMPLES_SPENT = new Set(['key_budget_exceeded', 'insufficient_balance']);
const BILLING_LABEL = { 'your-key': 'your okdata key', 'per-result': 'per result on Apify', 'free-sample': 'free sample' };

/**
 * Turn a pasted link into the ID an endpoint needs, with one cheap okdata lookup.
 * Used by section plans: `await lookupId(ctx, '/v1/douyin/get/video', { url }, 'Douyin video')`.
 */
export async function lookupId(ctx, path, params, what) {
    const page = await ctx.lookup(path, { ...params, view: 'brief' });
    const id = page?.items?.[0]?.id;
    if (!id) throw new InputError(`Could not find the ${what} for: ${Object.values(params).join(' ').slice(0, 80)}`);
    return id;
}

/** Trim, de-duplicate and drop empty lines from a list input (an array or a multi-line string). */
export function cleanEntries(value) {
    const list = Array.isArray(value) ? value : (typeof value === 'string' ? value.split('\n') : []);
    const seen = new Set();
    const out = [];
    for (const raw of list) {
        const entry = String(raw ?? '').trim();
        if (!entry || seen.has(entry)) continue;
        seen.add(entry);
        out.push(entry);
    }
    return out;
}

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const usd = (n) => `$${(Math.round(n * 10000) / 10000).toFixed(4)}`;

/** The key that identifies an item within a run, so the same item is pushed (and charged) once. */
export function itemKey(kind, entry, item) {
    if (item?.id != null && item.id !== '') return `${kind}:${item.id}`;
    if (item?.video_id != null) return `${kind}:${item.video_id}`;
    if (item?.rank != null) return `${kind}:${entry}#${item.rank}:${item.name ?? ''}`;
    return null;
}

/** Sections that have something to do, with their cleaned entries, in definition order. */
export function plannedSections(def, input) {
    const out = [];
    for (const section of def.sections) {
        if (section.enabled && !section.enabled(input)) continue;
        const entries = section.fixedEntries ? section.fixedEntries(input) : cleanEntries(input[section.field]);
        if (entries.length) out.push({ section, entries });
    }
    return out;
}

export function noKeyMessage(def) {
    return 'No okdata API key, so nothing was fetched. Paste your okdata API key into the "okdata API key (optional)" field '
        + `(get one at ${siteUrl(def)} ; ${TRIAL_CREDIT}) and run again.`;
}

const SHARED_BY_KEYWORDS = 'With several keywords, the keywords share it evenly, so each is searched as deep as the others. ';

/** A run on our key without per-event prices is a free sample; this says it stopped at the sample's limit. */
export function freeSampleNote(def, { sharedByKeywords = false } = {}) {
    return `This was a free sample, which stops at ${FREE_PLAN_MAX_RESULTS} results (fewer for details and transcripts). `
        + (sharedByKeywords ? SHARED_BY_KEYWORDS : '')
        + 'This limit is set by the developer of this Actor, not by Apify. '
        + `To get everything you asked for, use your own okdata API key (${siteUrl(def)} ; ${TRIAL_CREDIT}).`;
}

export function freeSampleSpentMessage(def) {
    return 'The free samples are used up for now, so nothing more was fetched. '
        + `Use your own okdata API key (${siteUrl(def)} ; ${TRIAL_CREDIT}), or try again later.`;
}

export function freePlanNote({ sharedByKeywords = false } = {}) {
    return `Apify free plan: this run stopped at the free-plan limit (${FREE_PLAN_MAX_RESULTS} results per run, fewer for details and transcripts). `
        + (sharedByKeywords ? SHARED_BY_KEYWORDS : '')
        + 'This limit is set by the developer of this Actor, not by Apify. '
        + 'Upgrade to a paid Apify plan, or use your own okdata API key, to get everything you asked for.';
}

/** Thrown when the free-plan request limit is used up; ends the run quietly. */
class FreePlanStop extends Error {}

export function fatalMessage(err, mode, def) {
    if (mode !== 'your-key') {
        return 'The data service is unavailable right now, so the run stopped early. '
            + `Try again later, or use your own okdata API key (${siteUrl(def)} ).`;
    }
    const byCode = {
        unauthorized: `Your okdata API key was refused. Check it, or create one at ${siteUrl(def)} .`,
        insufficient_balance: `Your okdata balance is too low for the next call. Top up at ${siteUrl(def)} and run again.`,
        key_budget_exceeded: 'Your okdata key reached the spending limit set on it. Raise the limit in the okdata console or use another key.',
        key_scope_denied: 'Your okdata key may not read this data. Widen its scope in the okdata console or use another key.',
        account_suspended: 'The okdata account of this key is suspended. Write to hello@okdata.online.',
    };
    return byCode[err.code] ?? `okdata stopped the run: ${err.message}`;
}

function chooseMode(input, env) {
    const userKey = String(input.okdataApiKey ?? '').trim();
    const ownKey = String(env.OKDATA_API_KEY ?? '').trim();
    if (userKey) return { mode: 'your-key', apiKey: userKey };
    if (ownKey) return { mode: 'per-result', apiKey: ownKey };
    return { mode: null, apiKey: null };
}

/** Per-result billing, when the Actor is priced per event and every event this run may charge has a price.
 *  Otherwise null, and a run on our key is a free sample. */
function setUpCharging(Actor, work, warn) {
    const manager = Actor.getChargingManager();
    const pricing = manager.getPricingInfo();
    // No per-event prices at all is the expected setup until the Actor is monetized: nothing to warn about.
    if (!pricing.isPayPerEvent) return null;
    const atHome = Actor.isAtHome();
    const events = new Set(work.flatMap(({ section }) => section.events ?? [section.event]));
    const missing = atHome ? [...events].filter((name) => !(pricing.perEventPrices?.[name] > 0)) : [];
    if (missing.length) {
        warn(`Pay-per-event pricing is missing for: ${missing.join(', ')}.`);
        return null;
    }
    if (atHome && pricing.perEventPrices?.[DATASET_ITEM_EVENT] > 0) {
        warn(`The ${DATASET_ITEM_EVENT} event has a price; remove it so rows are not charged twice.`);
    }
    return { manager, pricing, atHome };
}

/**
 * @param {object} def Actor definition (src/actor.js)
 * @param {object} deps
 * @param {object} deps.Actor the Apify SDK Actor class (or a test double)
 * @param {object} [deps.log]
 * @param {object} [deps.env]
 * @param {Function} [deps.createClient]
 */
export async function runActor(def, { Actor, log = console, env = process.env, createClient = createOkdataClient }) {
    const warn = (msg) => (log.warning ? log.warning(msg) : log.warn?.(msg));
    await Actor.init();
    const input = (await Actor.getInput()) ?? {};

    const { mode, apiKey } = chooseMode(input, env);
    if (!mode) {
        warn(noKeyMessage(def));
        await Actor.exit(noKeyMessage(def), { exitCode: 0 });
        return;
    }
    if (mode === 'your-key' && !/^okd_[\w-]{8,}$/.test(apiKey)) {
        await Actor.fail(`That does not look like an okdata API key (keys start with okd_). Copy it again from ${siteUrl(def)} .`);
        return;
    }

    const work = plannedSections(def, input);
    if (!work.length) {
        const fields = def.sections.map((s) => s.title).filter(Boolean);
        await Actor.exit(`Nothing to do: fill in at least one of: ${[...new Set(fields)].join(', ')}.`, { exitCode: 0 });
        return;
    }

    const charging = mode === 'per-result' ? setUpCharging(Actor, work, warn) : null;
    // Without per-event prices, a run on our key is a free sample: the free-plan limits apply to every user.
    const billing = mode === 'per-result' && !charging ? 'free-sample' : mode;
    const isFreePlan = billing === 'free-sample' || (billing === 'per-result' && env.APIFY_USER_IS_PAYING !== '1');
    const client = createClient({ apiKey, userAgent: `okdata-apify/${def.name}` });
    const run = new Run({ def, Actor, input, client, charging, isFreePlan, warn });

    let fatal = null;
    try {
        await run.all(work);
    } catch (err) {
        fatal = asFatal(err, apiKey, log);
    }
    try {
        // Rows of a keyword search that were still waiting for the other keywords when the run stopped.
        await run.flush();
    } catch (err) {
        fatal = fatal ?? asFatal(err, apiKey, log);
    }
    await run.finish(billing, fatal, log);
}

/** Anything unexpected still ends with a summary and a clear status, never a bare crash. */
function asFatal(err, apiKey, log) {
    if (err instanceof OkdataError) return err;
    const detail = String(err?.stack ?? err).split(apiKey).join('okd_***');
    log.error?.(`Unexpected error: ${detail}`);
    return new OkdataError('Unexpected error', { code: 'internal', fatal: true });
}

/** Consecutive waiting rows with the same event and section, as rows ready to save with all their keywords. */
function readyGroups(waiting) {
    const groups = [];
    for (const w of waiting) {
        const row = { ...w.row, matched_keywords: w.matches.matchesOf(w.key) };
        const last = groups[groups.length - 1];
        if (last && last.event === w.event && last.sectionKey === w.sectionKey) last.rows.push(row);
        else groups.push({ event: w.event, sectionKey: w.sectionKey, rows: [row] });
    }
    return groups;
}

class Run {
    constructor({ def, Actor, input, client, charging, isFreePlan, warn }) {
        Object.assign(this, { def, Actor, input, client, charging, isFreePlan, warn });
        this.freeResultsLeft = isFreePlan ? FREE_PLAN_MAX_RESULTS : Infinity;
        this.freeCallsLeft = isFreePlan ? FREE_PLAN_MAX_CALLS : Infinity;
        this.stopped = null;
        this.results = 0;
        this.bySection = {};
        this.failed = [];
        this.seen = new Set();
        this.duplicates = 0;
        this.accepted = 0; // rows taken for the dataset: saved, or waiting for the other keywords
        this.waiting = [];
        this.waitingByEvent = new Map();
        this.keywordSearches = [];
        this.freeCut = false; // a keyword got less than asked because the free limits were shared out
        this.savedEarly = false;
        this.spentAtLastResult = 0;
        this.lastStatusAt = 0;
        this.ctx = { input, lookup: (path, params) => this.call(path, params) };
    }

    async call(path, params) {
        if (this.freeCallsLeft <= 0) {
            this.stopped = this.stopped ?? 'free-plan';
            throw new FreePlanStop();
        }
        this.freeCallsLeft -= 1;
        return this.client.call(path, params);
    }

    async status(message) {
        const now = Date.now();
        if (now - this.lastStatusAt < STATUS_EVERY_MS) return;
        this.lastStatusAt = now;
        await this.Actor.setStatusMessage?.(message);
    }

    /** Whether the user's maximum charge still covers what the next call costs us. */
    budgetAllows(plan) {
        if (!this.charging) return true;
        const { manager, pricing, atHome } = this.charging;
        const priceOf = (event) => (atHome ? pricing.perEventPrices[event] : 1);
        const price = priceOf(plan.event);
        // Rows waiting for the other keywords are charged when they are saved: count them as spent.
        let waitingUsd = 0;
        for (const [event, count] of this.waitingByEvent) waitingUsd += count * priceOf(event);
        const remaining = manager.calculateMaxEventChargeCountWithinLimit(plan.event) - Math.ceil(waitingUsd / price - 1e-9);
        if (remaining <= 0) return false;
        const breakEven = Math.ceil((plan.callPrice ?? 0) / (APIFY_SHARE * price));
        const expected = plan.single ? 1 : (plan.pageSize ?? breakEven);
        return remaining >= Math.max(1, Math.min(breakEven, expected));
    }

    async push(rows, plan, sectionKey) {
        const batch = rows.slice(0, Math.max(0, this.freeResultsLeft));
        if (!batch.length) return 0;
        let pushed = batch.length;
        if (this.charging) {
            // pushData with an event name charges one event per row and only stores the rows
            // the run's maximum charge still covers (Actor.charge under the hood).
            const result = await this.Actor.pushData(batch, plan.event);
            pushed = Math.min(batch.length, result?.chargedCount ?? batch.length);
            if (result?.eventChargeLimitReached) this.stopped = this.stopped ?? 'max-charge';
        } else {
            await this.Actor.pushData(batch);
        }
        this.results += pushed;
        this.bySection[sectionKey] = (this.bySection[sectionKey] ?? 0) + pushed;
        this.freeResultsLeft -= pushed;
        if (this.freeResultsLeft <= 0) this.stopped = this.stopped ?? 'free-plan';
        return pushed;
    }

    fail(section, entry, err) {
        this.failed.push({ section: section.key, input: entry, code: err.code ?? err.name, message: err.message });
        this.warn(`${section.key} "${entry}": ${err.message}`);
    }

    async makePlan(section, entry) {
        const base = {
            kind: section.kind,
            event: section.event,
            path: section.path,
            callPrice: section.callPrice,
            pageSize: section.pageSize,
            single: Boolean(section.single),
            platform: section.platform,
            view: section.view ?? this.def.defaultView ?? 'standard',
        };
        const extra = (await section.plan(entry, this.input, this.ctx)) ?? {};
        return { ...base, ...extra, params: { ...(extra.params ?? {}) } };
    }

    makeRow(item, page, plan, entry, section, labeled = false) {
        const row = {
            kind: plan.kind,
            input: entry,
            ...(labeled ? { matched_keywords: null } : {}),
            ...(plan.platform ? { platform: plan.platform } : {}),
            ...item,
            fetched_at: page.fetchedAt,
        };
        return section.mapRow ? section.mapRow(row, plan) : row;
    }

    toRows(page, plan, entry, section) {
        const rows = [];
        for (const item of page.items) {
            // Within one section an item is returned (and charged) once, even when two entries find it.
            const key = itemKey(`${section.key}:${plan.kind}`, entry, item);
            if (key && this.seen.has(key)) {
                this.duplicates += 1;
                continue;
            }
            if (key) this.seen.add(key);
            rows.push(this.makeRow(item, page, plan, entry, section));
        }
        return rows;
    }

    /** A keyword-search page: every item gets this keyword's rank; only items no keyword returned before become rows. */
    keywordRows(page, plan, entry, section, matches) {
        const rows = [];
        let found = 0;
        for (const item of page.items) {
            const hit = matches.add(entry, itemKey(`${section.key}:${plan.kind}`, entry, item));
            if (hit) found += 1;
            if (!hit?.isNew) {
                // Returned by this keyword on an earlier page, or found by an earlier keyword: one row, more labels.
                this.duplicates += 1;
                continue;
            }
            rows.push({ key: hit.key, row: this.makeRow(item, page, plan, entry, section, true) });
        }
        return { rows, found };
    }

    async takePage(page, plan, entry, section) {
        const rows = this.toRows(page, plan, entry, section);
        const pushed = await this.push(rows, plan, section.key);
        this.accepted += pushed;
        return { rows: pushed, found: rows.length };
    }

    async takeKeywordPage(page, plan, entry, section, search) {
        const { rows, found } = this.keywordRows(page, plan, entry, section, search.matches);
        for (const { key, row } of rows) this.waiting.push({ key, row, event: plan.event, sectionKey: section.key, matches: search.matches });
        this.waitingByEvent.set(plan.event, (this.waitingByEvent.get(plan.event) ?? 0) + rows.length);
        this.accepted += rows.length;
        if (search.matches.size === 1) {
            await this.flush(); // nothing else can label these rows
        } else if (this.waiting.length >= MAX_WAITING_ROWS) {
            this.warn(`More than ${MAX_WAITING_ROWS} results are waiting for the other keywords, so they are saved now; their matched_keywords list only the keywords searched so far.`);
            this.savedEarly = true;
            await this.flush();
        }
        return { rows: rows.length, found };
    }

    /** Saves the rows waiting for the other keywords: best rank first, each with every keyword that found it. */
    async flush() {
        if (!this.waiting.length) return;
        const waiting = this.waiting
            .map((w, i) => ({ w, i, at: w.matches.sortKey(w.key) }))
            .sort((a, b) => a.at[0] - b.at[0] || a.at[1] - b.at[1] || a.i - b.i)
            .map(({ w }) => w);
        this.waiting = [];
        this.waitingByEvent = new Map();
        for (const group of readyGroups(waiting)) {
            // Pushing on a spent budget would charge one row past it; stop instead.
            if (this.charging && this.charging.manager.calculateMaxEventChargeCountWithinLimit(group.event) <= 0) break;
            await this.push(group.rows, { event: group.event }, group.sectionKey);
        }
    }

    maxPerEntry(section, plan = section) {
        return plan.single ? 1 : Math.max(1, Number(this.input[section.maxField] ?? section.defaultMax ?? 20));
    }

    async entry(section, entry, search = null) {
        // Check the budget before anything is spent on this entry, link lookups included.
        if (section.event && !this.budgetAllows({ event: section.event, callPrice: section.callPrice, pageSize: section.pageSize, single: section.single })) {
            this.stopped = 'max-charge';
            return;
        }
        let plan;
        try {
            plan = await this.makePlan(section, entry);
        } catch (err) {
            if (err instanceof FreePlanStop) return;
            if (!(err instanceof InputError || err instanceof OkdataError) || err.fatal) throw err;
            this.fail(section, entry, err);
            search?.matches.setStatus(entry, 'failed');
            return;
        }
        if (this.stopped) return;
        const duplicatesBefore = this.duplicates;
        let read;
        try {
            read = await this.readPages(section, entry, plan, search);
        } catch (err) {
            search?.matches.setStatus(entry, 'failed');
            throw err;
        }
        if (search) search.matches.setStatus(entry, read.failed ? 'failed' : read.done ? 'complete' : read.calls ? 'partial' : 'not_searched');
        // A keyword counts what it found, also results an earlier keyword found; other entries count their new rows.
        if ((search ? read.found : read.got) === 0 && !this.stopped && !read.failed) {
            const allSeen = this.duplicates > duplicatesBefore;
            this.failed.push({
                section: section.key,
                input: entry,
                code: allSeen ? 'duplicate' : 'empty',
                message: allSeen ? 'Every result of this entry was already returned for an earlier entry.' : 'The platform returned no results for this entry.',
            });
        }
    }

    /** Reads an entry page by page. done: it reached the number asked for or the last result. */
    async readPages(section, entry, firstPlan, search) {
        let plan = firstPlan;
        const max = this.maxPerEntry(section, plan);
        let cursor = null;
        let got = 0;
        let found = 0;
        let calls = 0;
        for (let pages = 0; pages < MAX_PAGES_PER_ENTRY && !this.stopped; pages += 1) {
            if (search && calls >= search.callsPerKeyword) {
                this.freeCut = true;
                return { got, found, calls, done: false };
            }
            if (!this.budgetAllows(plan)) {
                this.stopped = 'max-charge';
                return { got, found, calls, done: false };
            }
            let page;
            try {
                calls += 1;
                page = await this.call(plan.path, { ...plan.params, view: plan.view, ...(cursor ? { cursor } : {}) });
            } catch (err) {
                if (err instanceof FreePlanStop) return { got, found, calls: calls - 1, done: false };
                if (!(err instanceof OkdataError) || err.fatal) throw err;
                if (plan.fallback && err.code === 'not_found' && got === 0) {
                    // e.g. a Bilibili video without subtitles: try speech recognition instead.
                    plan = { ...plan, ...plan.fallback, fallback: null };
                    continue;
                }
                this.fail(section, entry, err);
                return { got, found, calls, done: false, failed: true };
            }
            const taken = search ? await this.takeKeywordPage(page, plan, entry, section, search) : await this.takePage(page, plan, entry, section);
            got += taken.rows;
            found += taken.found;
            const count = search ? found : got;
            if (taken.found) await this.status(`${section.title ?? section.key}: ${plural(count, 'result')} for "${entry.slice(0, 40)}"`);
            const noProgress = taken.found === 0 || page.nextCursor === cursor;
            if (plan.single || count >= max || !page.nextCursor || noProgress) return { got, found, calls, done: true };
            cursor = page.nextCursor;
        }
        return { got, found, calls, done: !this.stopped };
    }

    startKeywordSearch(section, entries) {
        // On the free limits the keywords share the calls left evenly, so each is searched as deep as the others.
        const callsPerKeyword = this.isFreePlan && entries.length > 1
            ? Math.max(1, Math.floor(this.freeCallsLeft / entries.length))
            : Infinity;
        const search = { section, max: this.maxPerEntry(section), callsPerKeyword, matches: new KeywordMatches(entries) };
        this.keywordSearches.push(search);
        return search;
    }

    async all(work) {
        for (const { section, entries } of work) {
            if (this.stopped) return;
            const search = isKeywordSection(section) ? this.startKeywordSearch(section, entries) : null;
            for (const entry of entries) {
                if (this.stopped) break;
                const before = this.accepted;
                await this.entry(section, entry, search);
                this.checkSpendWithoutResults(this.accepted > before);
            }
            await this.flush();
        }
    }

    /** Per-result mode only: a run of inputs that return nothing is stopped before it costs much. */
    checkSpendWithoutResults(gotResults) {
        if (!this.charging) return;
        const spent = this.client.stats.spentUsd;
        if (gotResults) {
            this.spentAtLastResult = spent;
            return;
        }
        if (spent - this.spentAtLastResult >= MAX_SPEND_WITHOUT_RESULTS_USD) this.stopped = this.stopped ?? 'no-results';
    }

    keywordComparison() {
        const comparisons = this.keywordSearches.map(({ section, max, matches }) => {
            const { keywords, uniqueResults, foundByMoreThanOneKeyword, byKeyword, pairs } = matches.compare();
            return {
                section: section.key,
                ...(section.platform ? { platform: section.platform } : {}),
                keywords,
                resultsPerKeyword: max,
                uniqueResults,
                foundByMoreThanOneKeyword,
                savedToDataset: this.bySection[section.key] ?? 0,
                byKeyword,
                pairs,
            };
        });
        const complete = !this.savedEarly && comparisons.every((c) => c.byKeyword.every((k) => k.status === 'complete'));
        return {
            actor: this.def.name,
            complete,
            comparisons,
            ...(comparisons.length ? {} : { note: 'This run searched no keywords.' }),
            finishedAt: new Date().toISOString(),
        };
    }

    async finish(mode, fatal, log) {
        const { Actor, def } = this;
        const samplesSpent = Boolean(fatal) && mode === 'free-sample' && FREE_SAMPLES_SPENT.has(fatal.code);
        const cutByFreeLimit = this.stopped === 'free-plan' || this.freeCut;
        const summary = {
            actor: def.name,
            billing: BILLING_LABEL[mode],
            results: this.results,
            resultsBySection: this.bySection,
            okdataSpendUsd: mode === 'your-key' ? this.client.stats.spentUsd : undefined,
            stoppedBecause: fatal ? (samplesSpent ? 'free-samples-used-up' : fatal.code === 'internal' ? 'error' : 'service') : (this.stopped ?? (this.freeCut ? 'free-plan' : null)),
            freePlanLimit: this.isFreePlan ? { results: FREE_PLAN_MAX_RESULTS, lookups: FREE_PLAN_MAX_CALLS } : undefined,
            failedEntries: this.failed,
            finishedAt: new Date().toISOString(),
        };
        if (hasKeywordSearch(def)) await Actor.setValue?.(KEYWORD_COMPARISON_KEY, this.keywordComparison());
        await Actor.setValue?.('OUTPUT', summary);

        const parts = [`Done: ${plural(this.results, 'result')}.`];
        if (mode === 'your-key') parts.push(`Billed to your okdata key: ${usd(this.client.stats.spentUsd)}.`);
        const compared = this.keywordSearches.filter((s) => s.matches.size > 1);
        if (compared.length) {
            const shared = compared.reduce((n, s) => n + s.matches.sharedCount(), 0);
            parts.push(`${plural(shared, 'result')} matched more than one keyword; the keyword comparison is in the ${KEYWORD_COMPARISON_KEY} record.`);
        }
        if (this.failed.length) parts.push(`${plural(this.failed.length, 'entry', 'entries')} returned nothing; see the log and the OUTPUT record.`);
        if (this.stopped === 'max-charge') parts.push('Stopped at the maximum cost per run you set.');
        if (cutByFreeLimit) {
            const sharedByKeywords = compared.some((s) => s.callsPerKeyword !== Infinity);
            parts.push(mode === 'free-sample' ? freeSampleNote(def, { sharedByKeywords }) : freePlanNote({ sharedByKeywords }));
        }
        if (this.stopped === 'no-results') parts.push('Stopped early: the last inputs returned nothing. Check them (failedEntries in the OUTPUT record) and run again.');

        if (samplesSpent) {
            // Our key is spent for now, not the user's doing: the run ends cleanly with what it got.
            await Actor.exit(`${this.results ? `${parts[0]} ` : ''}${freeSampleSpentMessage(def)}`, { exitCode: 0 });
            return;
        }
        if (fatal) {
            const reason = fatal.code === 'internal'
                ? 'The run stopped on an unexpected error. Results already saved are kept; please try again, and tell us if it happens again.'
                : fatalMessage(fatal, mode, def);
            const ref = mode === 'your-key' ? fatal.code : 'service';
            log.error?.(`${reason} (${ref}${fatal.requestId ? `, request ${fatal.requestId}` : ''})`);
            await Actor.fail(`${reason} ${this.results ? parts[0] : ''}`.trim());
            return;
        }
        await Actor.exit(parts.join(' '), { exitCode: 0 });
    }
}
