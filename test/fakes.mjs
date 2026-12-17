// Test doubles for the Apify Actor class and the okdata client.
export function fakeActor({ input = {}, atHome = false, isPayPerEvent = true, prices = {}, maxCharge = Infinity } = {}) {
    const state = { pushed: [], charged: {}, exit: null, failed: null, status: [], values: {} };
    let total = 0;
    const priceOf = (event) => (atHome ? prices[event] : 1);
    const manager = {
        getPricingInfo: () => ({ isPayPerEvent, perEventPrices: prices, maxTotalChargeUsd: maxCharge }),
        calculateMaxEventChargeCountWithinLimit: (event) => {
            const price = priceOf(event);
            if (!price) return Infinity;
            return Math.max(0, Math.floor((maxCharge - total) / price + 1e-9));
        },
    };
    const Actor = {
        state,
        init: async () => {},
        getInput: async () => input,
        isAtHome: () => atHome,
        getChargingManager: () => manager,
        pushData: async (items, event) => {
            if (!event) {
                state.pushed.push(...items);
                return undefined;
            }
            const room = manager.calculateMaxEventChargeCountWithinLimit(event);
            const kept = items.slice(0, room);
            state.pushed.push(...kept);
            state.charged[event] = (state.charged[event] ?? 0) + kept.length;
            total += kept.length * priceOf(event);
            return { chargedCount: kept.length, eventChargeLimitReached: kept.length < items.length || room - kept.length <= 0 };
        },
        setStatusMessage: async (m) => { state.status.push(m); },
        setValue: async (k, v) => { state.values[k] = v; },
        exit: async (message) => { state.exit = message; },
        fail: async (message) => { state.failed = message; },
    };
    return Actor;
}

/** A client whose answers come from `pages`: { [path]: [page, page, …] } or a function(path, params). */
export function fakeClientFactory(pages) {
    const calls = [];
    const factory = ({ apiKey }) => {
        const stats = { calls: 0, spentUsd: 0 };
        return {
            stats,
            apiKey,
            call: async (path, params) => {
                calls.push({ path, params });
                stats.calls += 1;
                const answer = typeof pages === 'function' ? pages(path, params, calls) : pages[path]?.shift();
                if (answer instanceof Error) throw answer;
                if (!answer) return { items: [], nextCursor: null, amount: 0, fetchedAt: 't' };
                stats.spentUsd += answer.amount ?? 0;
                return { nextCursor: null, amount: 0, fetchedAt: 't', ...answer };
            },
        };
    };
    factory.calls = calls;
    return factory;
}

export const quietLog = { warning: () => {}, error: () => {}, info: () => {} };

export const items = (n, prefix = 'i') => Array.from({ length: n }, (_, i) => ({ id: `${prefix}${i}` }));
