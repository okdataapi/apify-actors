// Generates .actor/actor.json, input, dataset and output schemas from an Actor definition.
import { FREE_PLAN_MAX_CALLS, FREE_PLAN_MAX_RESULTS, siteUrl, TRIAL_CREDIT } from '../shared/runner.js';
import { hasKeywordSearch, KEYWORD_COMPARISON_KEY } from '../shared/keywords.js';

/** Whether the Actors are priced per result on Apify. That needs per-event prices, which need Apify monetization
 *  (an owner step). Until then a run without the user's own key is a free sample on our capped key: shared/runner.js
 *  decides at run time from the Actor's pricing, and this makes the README and the input form say the same.
 *  Flip it once the prices are set, then rebuild and push. */
export const PER_RESULT_PRICING = false;

/** The Actors listed in the Apify Store; the others stay private, so READMEs link only these. */
// Public on Apify; each README's 'More okdata Actors' links to the others. douyin-keyword-search went public on 12-23,
// douyin-scraper, wechat-official-account-articles, kuaishou-scraper and douyin-hot-search on 12-24 (all four in the organization okdataapi).
export const PUBLIC_ACTORS = [
    'xiaohongshu-scraper', 'bilibili-scraper', 'weibo-scraper', 'wechat-channels-scraper', 'china-social-media-scraper',
    'douyin-keyword-search', 'douyin-scraper', 'wechat-official-account-articles', 'kuaishou-scraper', 'douyin-hot-search',
];

/** The Apify account an Actor lives in (its Store page and API path), unless its definition names another. */
export const DEFAULT_ACCOUNT = 'okdata';
export const accountOf = (def) => def.account ?? DEFAULT_ACCOUNT;

const nullable = (type, description) => ({ type: [type, 'null'], description });

const ACCOUNT_REF = {
    type: ['object', 'null'],
    description: 'Who posted it: id, username, name, avatar_url, followers, verified.',
};

/** One row shape for every okdata Actor; a field a row does not have is missing or null. */
export const ROW_FIELDS = {
    kind: { type: 'string', description: 'What the row is: note, video, post, article, comment, answer, trend or transcript.' },
    input: nullable('string', 'The entry of your input this row came from: the keyword, link, ID or board as you gave it.'),
    matched_keywords: nullable('array', 'For keyword searches: every keyword of your input that found this item, with its rank under each (1 is the first result). An item several keywords found is one row.'),
    platform: nullable('string', 'Platform of the row, on Actors that read several platforms.'),
    id: nullable('string', 'ID of the item on the platform.'),
    url: nullable('string', 'Link to the item.'),
    type: nullable('string', 'Content format, e.g. video, image, article.'),
    title: nullable('string', 'Title, where the platform has one.'),
    text: nullable('string', 'Caption, body, comment or transcript text.'),
    lang: nullable('string', 'Language code.'),
    published_at: nullable('string', 'When it was published, ISO 8601 in UTC.'),
    author: ACCOUNT_REF,
    metrics: nullable('object', 'Counts at fetch time: views, likes, comments, shares, favorites, reposts. A count the platform hides is null.'),
    images: nullable('array', 'Image URLs.'),
    hashtags: nullable('array', 'Hashtags or topics, without #.'),
    post_id: nullable('string', 'For comments: the post the comment is under.'),
    parent_id: nullable('string', 'For comments: the comment it replies to; null for top-level comments.'),
    likes: nullable('number', 'For comments: likes on the comment.'),
    replies: nullable('number', 'For comments: replies under it.'),
    ip_location: nullable('string', 'For comments: the region the platform shows next to it.'),
    rank: nullable('number', 'For trends: position on the board, 1 is the top.'),
    name: nullable('string', 'For trends: the topic, hashtag or search term.'),
    heat: nullable('number', 'For trends: the heat score the platform shows.'),
    video_id: nullable('string', 'For transcripts: ID of the video.'),
    segments: nullable('array', 'For transcripts: timed segments with start, end (seconds) and text.'),
    ext: nullable('object', 'Platform-specific extras.'),
    fetched_at: nullable('string', 'When the data was fetched, ISO 8601 in UTC.'),
};

const col = (label, format = 'text') => ({ label, format });

export const VIEWS = {
    posts: {
        title: 'Posts',
        description: 'Notes, videos, posts and articles.',
        fields: {
            input: col('Input'),
            title: col('Title'),
            text: col('Text'),
            'author.name': col('Author'),
            published_at: col('Published', 'date'),
            'metrics.views': col('Views', 'number'),
            'metrics.likes': col('Likes', 'number'),
            'metrics.comments': col('Comments', 'number'),
            'metrics.shares': col('Shares', 'number'),
            'metrics.favorites': col('Saves', 'number'),
            url: col('Link', 'link'),
        },
        flatten: ['author', 'metrics'],
    },
    comments: {
        title: 'Comments',
        description: 'Comments, with likes, replies and IP region.',
        fields: {
            input: col('Input'),
            text: col('Comment'),
            'author.name': col('Author'),
            published_at: col('Posted', 'date'),
            likes: col('Likes', 'number'),
            replies: col('Replies', 'number'),
            ip_location: col('IP region'),
            post_id: col('Post ID'),
        },
        flatten: ['author'],
    },
    trends: {
        title: 'Trends',
        description: 'Board entries with rank and heat.',
        fields: {
            input: col('Board'),
            rank: col('Rank', 'number'),
            name: col('Topic'),
            heat: col('Heat', 'number'),
            url: col('Link', 'link'),
            fetched_at: col('Fetched', 'date'),
        },
        flatten: [],
    },
    transcripts: {
        title: 'Transcripts',
        description: 'What is said in each video.',
        fields: {
            input: col('Input'),
            platform: col('Platform'),
            video_id: col('Video ID'),
            lang: col('Language'),
            text: col('Transcript'),
        },
        flatten: [],
    },
};

export function datasetSchema(def) {
    const keywords = hasKeywordSearch(def);
    const views = {};
    def.views.forEach((name, i) => {
        const view = VIEWS[name];
        const fields = keywords && name === 'posts'
            ? { input: view.fields.input, matched_keywords: col('Matched keywords', 'array'), ...view.fields }
            : view.fields;
        views[i === 0 ? 'overview' : name] = {
            title: i === 0 ? `Overview: ${view.title.toLowerCase()}` : view.title,
            description: view.description,
            transformation: { fields: Object.keys(fields), ...(view.flatten.length ? { flatten: view.flatten } : {}) },
            display: { component: 'table', properties: fields },
        };
    });
    return {
        actorSpecification: 1,
        title: `${def.platformName} results`,
        description: 'One row per result. Fields keep the same names on every okdata Actor.',
        fields: { $schema: 'http://json-schema.org/draft-07/schema#', type: 'object', additionalProperties: true, properties: ROW_FIELDS },
        views,
    };
}

export function outputSchema(def) {
    return {
        actorOutputSchemaVersion: 1,
        title: `${def.platformName} results`,
        description: 'The rows of the run, and a summary of the run.',
        properties: {
            results: { type: 'string', title: 'Results', description: 'All rows of the run.', template: '{{links.apiDefaultDatasetUrl}}/items' },
            summary: {
                type: 'string',
                title: 'Run summary',
                description: 'Results per input type, and the inputs that returned nothing with the reason.',
                template: '{{links.apiDefaultKeyValueStoreUrl}}/records/OUTPUT',
            },
            ...(hasKeywordSearch(def) ? {
                keywordComparison: {
                    type: 'string',
                    title: 'Keyword comparison',
                    description: 'Per keyword: results found and results no other keyword found. Per pair of keywords: results both found.',
                    template: `{{links.apiDefaultKeyValueStoreUrl}}/records/${KEYWORD_COMPARISON_KEY}`,
                },
            } : {}),
        },
    };
}

/** What a run without the user's own key returns while there is no per-result pricing. */
export function freeSampleSentence(def) {
    const single = def.readme.singleNoun ? ` (at most ${FREE_PLAN_MAX_CALLS} ${def.readme.singleNoun})` : '';
    return `Without an okdata API key, each run is a free sample of at most ${FREE_PLAN_MAX_RESULTS} results${single}.`;
}

export function freePlanSentence(def) {
    const single = def.readme.singleNoun ? ` (at most ${FREE_PLAN_MAX_CALLS} ${def.readme.singleNoun})` : '';
    return `On the Apify free plan, a run returns at most ${FREE_PLAN_MAX_RESULTS} results${single}. This limit is set by the developer of this Actor, not by Apify.`;
}

export function inputSchema(def, { perResult = PER_RESULT_PRICING } = {}) {
    const keyField = perResult
        ? {
            description: 'Leave empty to pay per result on Apify. Or paste your own okdata API key (okd_…): the run is then billed to your okdata balance at okdata\'s per-call prices, '
                + `with no per-result charge on Apify and no free-plan limit; ${TRIAL_CREDIT}: ${siteUrl(def)}`,
            sectionDescription: 'Bill the run to your okdata balance instead of per result on Apify.',
        }
        : {
            description: `Leave empty for a free sample (at most ${FREE_PLAN_MAX_RESULTS} results per run). For more, paste your own okdata API key (okd_…): `
                + `the run is then billed to your okdata balance at okdata's per-call prices, with no result limit; ${TRIAL_CREDIT}: ${siteUrl(def)}`,
            sectionDescription: 'For more than the free sample: bill the run to your okdata balance.',
        };
    const properties = {
        ...def.input,
        okdataApiKey: {
            title: 'okdata API key (optional)',
            type: 'string',
            editor: 'textfield',
            isSecret: true,
            description: keyField.description,
            sectionCaption: 'Use your own okdata API key (optional)',
            sectionDescription: keyField.sectionDescription,
        },
    };
    return {
        title: `${def.platformName} input`,
        description: perResult
            ? 'Fill in one or more sections and click Start. Billing is per result on Apify (see the Pricing tab), or on your own okdata API key (last section). '
                + `${freePlanSentence(def)} Upgrade to any paid Apify plan, or use your own okdata API key, to lift it.`
            : `Fill in one or more sections and click Start. ${freeSampleSentence(def)} Paste your own okdata API key (last section) to get everything you ask for.`,
        type: 'object',
        schemaVersion: 1,
        properties,
    };
}

export function actorJson(def) {
    return {
        actorSpecification: 1,
        name: def.name,
        title: def.title,
        description: def.description,
        version: '1.0',
        buildTag: 'latest',
        input: './input_schema.json',
        dockerfile: '../Dockerfile',
        readme: '../README.md',
        output: './output_schema.json',
        storages: { dataset: './dataset_schema.json' },
        defaultMemoryMbytes: 256,
        minMemoryMbytes: 128,
        maxMemoryMbytes: 1024,
    };
}

/** Store settings for PUT /v2/acts/{id}: title, description, SEO title and description, Store categories.
 *  `apify push` sets title and description only when it creates an Actor, so later changes need this. */
export function storeSettings(def) {
    return {
        title: def.title,
        description: def.description,
        seoTitle: def.seoTitle,
        seoDescription: def.seoDescription,
        categories: def.categories ?? ['SOCIAL_MEDIA', 'DEVELOPER_TOOLS', 'AUTOMATION'],
    };
}

/** Body of PUT /v2/acts/{id}: pay-per-event prices. The default dataset item event is left out on purpose. */
export function pricingInfos(def) {
    const actorChargeEvents = {
        'apify-actor-start': {
            eventTitle: 'Actor start',
            eventDescription: 'Charged once when a run starts (per GB of memory).',
            eventPriceUsd: 0.00005,
            isOneTimeEvent: true,
        },
    };
    Object.entries(def.events).forEach(([name, ev], i) => {
        actorChargeEvents[name] = {
            eventTitle: ev.title,
            eventDescription: ev.description,
            eventPriceUsd: ev.priceUsd,
            ...(i === 0 ? { isPrimaryEvent: true } : {}),
        };
    });
    return [{ pricingModel: 'PAY_PER_EVENT', pricingPerEvent: { actorChargeEvents } }];
}
