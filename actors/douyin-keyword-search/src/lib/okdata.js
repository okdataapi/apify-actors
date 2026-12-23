// Small client for the okdata API (https://okdata.online). One call returns one page.
// Only HTTP 429 and 5xx answers are retried, and a retry reuses the Idempotency-Key of
// the call it repeats, so one logical call never runs twice under two keys.
import { randomUUID } from 'node:crypto';

export const OKDATA_BASE_URL = 'https://api.okdata.online';

const MAX_ATTEMPTS = 4;
const BACKOFF_SECONDS = [2, 5, 10];
const LONGEST_WAIT_SECONDS = 60;
const CALL_TIMEOUT_MS = 150_000;

// Codes after which no further call can succeed in this run.
const FATAL_CODES = new Set([
    'unauthorized',
    'insufficient_balance',
    'key_budget_exceeded',
    'account_suspended',
    'key_scope_denied',
    'unknown_endpoint',
    'cost_cap_exceeded',
    'uncharged_cost_limit',
]);

export class OkdataError extends Error {
    constructor(message, { status = null, code = 'network_error', charged = false, amount = 0, fatal = false, retryable = false, requestId = null } = {}) {
        super(message);
        this.name = 'OkdataError';
        this.status = status;
        this.code = code;
        this.charged = charged;
        this.amount = amount;
        this.fatal = fatal;
        this.retryable = retryable;
        this.requestId = requestId;
    }
}

const defaultSleep = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

const toAmount = (value) => {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : 0;
};

const roundUsd = (n) => Math.round(n * 1e6) / 1e6;

export function buildUrl(path, params = {}, baseUrl = OKDATA_BASE_URL) {
    const url = new URL(path, baseUrl);
    for (const [name, value] of Object.entries(params)) {
        if (value === undefined || value === null || value === '') continue;
        url.searchParams.set(name, Array.isArray(value) ? value.join(',') : String(value));
    }
    return url;
}

async function readBody(res) {
    const text = await res.text();
    try {
        return text ? JSON.parse(text) : {};
    } catch {
        return { code: 'bad_response', message: text.slice(0, 200) };
    }
}

/**
 * @param {object} options
 * @param {string} options.apiKey okdata API key (okd_…). Never logged.
 * @param {string} [options.userAgent]
 * @param {Function} [options.fetchImpl]
 * @param {Function} [options.sleep]
 * @param {string} [options.baseUrl]
 */
export function createOkdataClient({ apiKey, userAgent = 'okdata-apify-actor', fetchImpl = globalThis.fetch, sleep = defaultSleep, baseUrl = OKDATA_BASE_URL }) {
    const stats = { calls: 0, spentUsd: 0 };

    const addSpend = (amount) => {
        stats.spentUsd = roundUsd(stats.spentUsd + toAmount(amount));
    };

    async function call(path, params = {}) {
        const url = buildUrl(path, params, baseUrl);
        const idempotencyKey = randomUUID();
        for (let attempt = 1; ; attempt += 1) {
            let res;
            let body;
            try {
                res = await fetchImpl(url, {
                    headers: {
                        Authorization: `Bearer ${apiKey}`,
                        'Idempotency-Key': idempotencyKey,
                        Accept: 'application/json',
                        'User-Agent': userAgent,
                    },
                    signal: AbortSignal.timeout(CALL_TIMEOUT_MS),
                });
                stats.calls += 1;
                // Reading the body can fail too (timeout or a dropped connection mid-answer).
                body = await readBody(res);
            } catch (err) {
                throw new OkdataError(`Could not reach okdata (${err?.name ?? 'error'}).`, { code: 'network_error' });
            }

            if (res.ok && body.code === 'ok') {
                addSpend(body.meta?.billing?.amount);
                const data = body.data ?? {};
                const items = Array.isArray(data.items) ? data.items : (data.item ? [data.item] : []);
                return {
                    items,
                    nextCursor: body.page?.next_cursor ?? null,
                    hasMore: Boolean(body.page?.has_more ?? body.page?.next_cursor),
                    amount: toAmount(body.meta?.billing?.amount),
                    fetchedAt: body.meta?.fetched_at ?? new Date().toISOString(),
                    unavailable: body.meta?.unavailable ?? null,
                    requestId: body.request_id ?? null,
                };
            }

            const code = body.code ?? `http_${res.status}`;
            const amount = toAmount(body.amount ?? body.meta?.billing?.amount);
            addSpend(amount);
            const retryable = res.status === 429 || res.status >= 500;
            const waitSeconds = Number(body.retry_after_seconds ?? BACKOFF_SECONDS[attempt - 1] ?? 10);
            if (retryable && attempt < MAX_ATTEMPTS && waitSeconds <= LONGEST_WAIT_SECONDS) {
                await sleep(Math.max(1, waitSeconds) * 1000);
                continue;
            }
            const detail = Array.isArray(body.problems) && body.problems.length ? `: ${body.problems.join('; ')}` : '';
            throw new OkdataError(`${body.message ?? `okdata answered HTTP ${res.status}`}${detail}`, {
                status: res.status,
                code,
                charged: body.charged === true,
                amount,
                fatal: FATAL_CODES.has(code),
                retryable,
                requestId: body.request_id ?? null,
            });
        }
    }

    return { call, stats };
}
