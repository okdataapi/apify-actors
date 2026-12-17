// What this Actor reads and how each input maps to an okdata endpoint.
// The shared run loop (lib/runner.js) does paging, charging and the free-plan limit.
import { cleanEntries } from './lib/runner.js';

const WORLDWIDE = 'worldwide';

export default {
    name: 'x-twitter-trends',
    order: 17,
    title: 'X (Twitter) Trends Scraper – Worldwide & by Country',
    description: 'Get the trending topics on X (Twitter) worldwide or for any country, with rank and post volume. No login, no X API key.',
    seoTitle: 'X (Twitter) Trends Scraper – Trending Topics',
    seoDescription: 'Get X (Twitter) trending topics worldwide or by country with rank and volume. No login, no X API key. Export JSON, CSV or Excel.',
    platformName: 'X trends',
    categories: ['SOCIAL_MEDIA', 'NEWS', 'MARKETING'],
    views: ['trends'],
    events: {
        trend: { title: 'Trending topic', description: 'One trending topic for a country or worldwide.', priceUsd: 0.001 },
    },
    input: {
        countries: {
            title: 'Countries',
            type: 'array',
            editor: 'stringList',
            description: 'Two-letter country codes (US, GB, JP, IN…), one per line, or "worldwide". Empty means worldwide.',
            prefill: ['worldwide', 'US'],
        },
        maxTrendsPerCountry: {
            title: 'Max trends per country',
            type: 'integer',
            default: 30,
            minimum: 1,
            maximum: 100,
            description: 'A list has about 30 trends.',
        },
    },
    sections: [{
        key: 'trends',
        title: 'Countries',
        fixedEntries: (input) => {
            const list = cleanEntries(input.countries).map((c) => (c.toLowerCase() === WORLDWIDE ? WORLDWIDE : c.toUpperCase()));
            const valid = list.filter((c) => c === WORLDWIDE || /^[A-Z]{2}$/.test(c));
            return valid.length ? [...new Set(valid)] : [WORLDWIDE];
        },
        maxField: 'maxTrendsPerCountry',
        defaultMax: 30,
        kind: 'trend',
        event: 'trend',
        path: '/v1/x/list/trends',
        callPrice: 0.012,
        pageSize: 30,
        example: 'US',
        plan: (country) => ({ params: country === WORLDWIDE ? {} : { country } }),
    }],
    readme: {
        intro: 'Get what is trending on X (Twitter) right now, worldwide or for any country: each topic with its rank and, where X shows it, the post volume. No X account and no X API key.',
        uses: [
            'Watch breaking topics in your markets and react early.',
            'Keep a history of trends with Apify Schedules (for example every hour).',
            'Compare what trends in the US, UK, Japan, India and elsewhere.',
        ],
        returns: { trends: 'Trends: rank, topic, volume (heat), link' },
        howTo: 'country codes or "worldwide", one per line',
        exampleInput: { countries: ['worldwide', 'US'] },
        costExample: 'worldwide and US lists (about 60 trends): 60 × $0.001 = $0.06.',
    },
};
