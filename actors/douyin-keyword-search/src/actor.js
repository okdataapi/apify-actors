// What this Actor reads and how each input maps to an okdata endpoint.
// The shared run loop (lib/runner.js) does paging, charging, the free-plan limit and the keyword comparison.
import { opt } from './lib/links.js';

export default {
    name: 'douyin-keyword-search',
    account: 'okdataapi',
    order: 19,
    title: 'Douyin 抖音 Keyword Search – Multi-Keyword, Deduped, No Login',
    description: 'Search several Douyin (抖音) keywords in one run. Each video once, with every keyword that found it and its rank, plus how much the keywords overlap. No login, no cookies.',
    seoTitle: 'Douyin Keyword Search – Multi-Keyword, Deduped (抖音)',
    seoDescription: 'Search several Douyin (抖音) keywords in one run. Each video once, with every keyword that found it and its rank, plus a keyword overlap report. No login.',
    platformName: 'Douyin (抖音)',
    categories: ['SOCIAL_MEDIA', 'VIDEOS', 'MARKETING'],
    views: ['posts'],
    events: {
        'search-video': { title: 'Video from a keyword search', description: 'One video found for your keywords; a video several keywords found counts once.', priceUsd: 0.0045 },
    },
    input: {
        searchQueries: {
            title: 'Search keywords',
            type: 'array',
            editor: 'stringList',
            description: 'Two or more keywords, one per line, as you would type them into the Douyin search box. Each video comes back once, with every keyword that found it and its rank there.',
            prefill: ['露营装备', '户外装备'],
        },
        sort: {
            title: 'Sort search results',
            type: 'string',
            editor: 'select',
            enum: ['relevance', 'latest', 'most_liked'],
            enumTitles: ['Most relevant', 'Newest first', 'Most liked'],
            default: 'relevance',
            description: 'Order of the search results, for every keyword.',
        },
        publishedWithin: {
            title: 'Published within',
            type: 'string',
            editor: 'select',
            enum: ['any', 'day', 'week', 'half_year'],
            enumTitles: ['Any time', 'Last day', 'Last week', 'Last 6 months'],
            default: 'any',
            description: 'Only videos published in this period.',
        },
        duration: {
            title: 'Video length',
            type: 'string',
            editor: 'select',
            enum: ['any', 'under_1_min', '1_to_5_min', 'over_5_min'],
            enumTitles: ['Any length', 'Under 1 minute', '1 to 5 minutes', 'Over 5 minutes'],
            default: 'any',
            description: 'Only videos of this length.',
        },
        maxVideosPerQuery: {
            title: 'Max videos per keyword',
            type: 'integer',
            default: 20,
            minimum: 1,
            maximum: 1000,
            description: 'How deep each keyword is searched: its first results up to this number, counting videos an earlier keyword also found, so every keyword is compared at the same depth. Results come in pages of about 7 and the last page is kept whole.',
        },
    },
    sections: [
        {
            key: 'search',
            title: 'Search keywords',
            field: 'searchQueries',
            maxField: 'maxVideosPerQuery',
            kind: 'video',
            event: 'search-video',
            path: '/v1/douyin/search/videos',
            callPrice: 0.022,
            pageSize: 7,
            example: '露营装备',
            plan: (entry, input) => ({ params: { query: entry, sort: opt(input.sort), published_within: opt(input.publishedWithin), duration: opt(input.duration) } }),
        },
    ],
    readme: {
        intro: 'Find out which Douyin (抖音, the Chinese TikTok) keywords reach the same videos and which bring in videos no other keyword finds, before you pick keywords for content, search or ads. Give two or more keywords: each video comes back once, with every keyword that found it and its rank under each, and the run saves a comparison of how many videos each keyword found, how many only it found and how much each pair overlaps. In a test run on December 23, 2026, 露营装备 (camping gear) and 户外装备 (outdoor gear) shared just 1 of their first 7 videos. No Douyin account, no cookies, no browser.',
        zh: {
            intro: '选抖音关键词之前，先看看几个词搜到的是不是同一批视频：可以用 okdata 社媒数据 API 的这个抖音关键词搜索 Actor，一次填多个关键词，同一条视频只出现一次，还能看出哪个词带来的独有视频更多。12 月 23 日实测，「露营装备」和「户外装备」各搜前 7 条，只有 1 条是同一个视频：两个看着差不多的词，搜到的几乎是两批视频。不用登录抖音，不用 Cookie；排序、发布时间和视频时长的筛选跟抖音搜索一样。',
            events: { 'search-video': '关键词搜到的视频（几个词都搜到的同一条视频只算一次）' },
        },
        uses: [
            'Choose keywords for Douyin content, search and ads: see which keywords reach the same videos and which reach videos no other keyword finds.',
            'Build one list of videos for a topic from many related keywords, each video once, without matching separate searches by hand.',
            'Track how the overlap between keywords changes, with a daily or weekly schedule.',
            'Send the videos and the keyword comparison to an AI agent, a spreadsheet or a dashboard.',
        ],
        returns: {
            search: 'Each video once: text, likes, comments, shares, saves, hashtags, author, time, and every keyword that found it with its rank',
        },
        howTo: 'two or more keywords, one per line, as you would type them into the Douyin search box',
        exampleInput: { searchQueries: ['露营装备', '户外装备'], sort: 'relevance', maxVideosPerQuery: 21 },
        costExample: 'two keywords, 21 videos each, 6 of them found by both: 36 videos × $0.0045 = $0.162.',
        faq: [
            ['How is this different from searching each keyword on its own?', 'Separate searches return a video once per keyword, and you match them up yourself. Here each video is one row with every keyword that found it and its rank under each, and the run counts the overlap for you.'],
            ['Why do I get fewer rows than keywords × max videos per keyword?', 'A video several keywords found is one row. The difference is the overlap between your keywords, which `KEYWORD_COMPARISON` shows per keyword and per pair.'],
            ['Can I compare more than two keywords?', 'Yes. Every keyword gets its own counts, and every pair of keywords its own overlap.'],
            ['Why does a keyword return fewer videos than I asked for?', 'Douyin shows a limited number of results per keyword and filter. Try other keywords, another sort order or a time filter.'],
        ],
    },
};
