// What this Actor reads and how each input maps to an okdata endpoint.
// The shared run loop (lib/runner.js) does paging, charging and the free-plan limit.
import { opt } from './lib/links.js';

const COUNTRIES = ['US', 'GB', 'CA', 'AU', 'DE', 'FR', 'IT', 'ES', 'JP', 'KR', 'TW', 'ID', 'MY', 'PH', 'SG', 'TH', 'VN', 'BR', 'MX', 'AR', 'CO', 'TR', 'SA', 'AE', 'EG', 'IL', 'ZA'];
const INDUSTRIES = ['apparel', 'appliances', 'apps', 'baby', 'beauty', 'business_services', 'education', 'finance', 'food', 'games', 'health', 'home_improvement', 'household', 'news_entertainment', 'pets', 'sports', 'tech', 'travel', 'vehicles'];
const titleCase = (s) => s.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

export default {
    name: 'tiktok-trending-hashtags',
    order: 16,
    title: 'TikTok Trending Hashtags Scraper – By Country & Industry',
    description: 'Get the hashtags rising on TikTok in 27 countries, from TikTok\'s own trend board: rank, views in the period, video count and interest curve. By country, period and industry.',
    seoTitle: 'TikTok Trending Hashtags Scraper by Country',
    seoDescription: 'Track TikTok trending hashtags in 27 countries over 7, 30 or 90 days, by industry, with rank, views and video counts. Export JSON, CSV or Excel.',
    platformName: 'TikTok trending hashtags',
    categories: ['SOCIAL_MEDIA', 'MARKETING', 'NEWS'],
    views: ['trends'],
    events: {
        hashtag: { title: 'Trending hashtag', description: 'One hashtag from a country\'s trend board.', priceUsd: 0.001 },
    },
    input: {
        countries: {
            title: 'Countries',
            type: 'array',
            editor: 'select',
            items: { type: 'string', enum: COUNTRIES },
            default: ['US'],
            prefill: ['US', 'GB'],
            description: 'Countries whose trend board to read (two-letter codes). Each country is about 50 hashtags.',
        },
        period: {
            title: 'Period',
            type: 'string',
            editor: 'select',
            enum: ['7d', '30d', '90d'],
            enumTitles: ['Last 7 days', 'Last 30 days', 'Last 90 days'],
            default: '7d',
            description: 'The period the ranking counts.',
        },
        industry: {
            title: 'Industry',
            type: 'string',
            editor: 'select',
            enum: ['any', ...INDUSTRIES],
            enumTitles: ['All industries', ...INDUSTRIES.map(titleCase)],
            default: 'any',
            description: 'One industry gives its top 3 hashtags; all industries gives the full board.',
        },
        maxHashtagsPerCountry: {
            title: 'Max hashtags per country',
            type: 'integer',
            default: 50,
            minimum: 1,
            maximum: 100,
            description: 'A board has about 50 hashtags.',
        },
    },
    sections: [{
        key: 'hashtags',
        title: 'Countries',
        fixedEntries: (input) => {
            const list = Array.isArray(input.countries) && input.countries.length ? input.countries : ['US'];
            return [...new Set(list.filter((c) => COUNTRIES.includes(c)))];
        },
        maxField: 'maxHashtagsPerCountry',
        defaultMax: 50,
        kind: 'trend',
        event: 'hashtag',
        path: '/v1/tiktok/trends/hashtags/list',
        callPrice: 0.0025,
        pageSize: 50,
        example: 'US',
        plan: (country, input) => ({ params: { country, period: opt(input.period), industry: opt(input.industry) } }),
    }],
    readme: {
        intro: 'Get the hashtags rising on TikTok right now, country by country, from TikTok\'s own trend board: rank, the hashtag, its views in the period, and in `ext` the video count and the day-by-day interest curve. Pick 7, 30 or 90 days and narrow to one industry.',
        uses: [
            'Spot rising hashtags early for content and ad campaigns, per market.',
            'Compare trends across the US, UK, Europe, Southeast Asia, Latin America and the Middle East.',
            'Track an industry\'s top hashtags (beauty, food, games…) week by week with Apify Schedules.',
        ],
        returns: { hashtags: 'Hashtags: rank, name, views in the period (heat), link, video count and interest curve in ext' },
        howTo: 'countries, a period and optionally an industry',
        exampleInput: { countries: ['US', 'GB'], period: '7d' },
        costExample: 'the full boards of 2 countries (about 100 hashtags): 100 × $0.001 = $0.10.',
    },
};
