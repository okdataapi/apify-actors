// What this Actor reads and how each input maps to an okdata endpoint.
// The shared run loop (lib/runner.js) does paging, charging and the free-plan limit.

const PLATFORMS = ['douyin', 'xiaohongshu', 'weibo', 'bilibili', 'kuaishou', 'wechat', 'zhihu'];
const chosen = (input) => (Array.isArray(input.platforms) && input.platforms.length ? input.platforms : PLATFORMS);
const newest = (input) => input.sort === 'latest';

const search = ({ platform, event, path, callPrice, pageSize, sort, extra = {} }) => ({
    key: platform,
    title: 'Search keywords',
    field: 'searchQueries',
    maxField: 'maxResultsPerPlatform',
    kind: 'post',
    platform,
    event,
    path,
    callPrice,
    pageSize,
    example: '露营',
    enabled: (input) => chosen(input).includes(platform),
    plan: (entry, input) => ({ params: { query: entry, sort: newest(input) ? 'latest' : sort, ...extra } }),
});

export default {
    name: 'china-social-media-scraper',
    order: 4,
    title: 'China Social Media Scraper – Douyin, RedNote, Weibo, WeChat',
    description: 'Search one keyword across Douyin 抖音, Xiaohongshu 小红书, Weibo 微博, Bilibili B站, Kuaishou 快手, WeChat 微信 and Zhihu 知乎 in one run. Same fields on every platform. No login.',
    seoTitle: 'China Social Media Scraper – Douyin, RedNote, Weibo',
    seoDescription: 'Search Douyin, Xiaohongshu (RedNote), Weibo, Bilibili, Kuaishou, WeChat and Zhihu by keyword in one run, with likes, comments and authors. No login.',
    platformName: 'China social media',
    categories: ['SOCIAL_MEDIA', 'MARKETING', 'AUTOMATION'],
    multiPlatform: true,
    views: ['posts'],
    events: {
        'douyin-video': { title: 'Douyin video', description: 'One Douyin video found for a keyword.', priceUsd: 0.0045 },
        'xiaohongshu-note': { title: 'Xiaohongshu note', description: 'One Xiaohongshu (RedNote) note found for a keyword.', priceUsd: 0.0045 },
        'weibo-post': { title: 'Weibo post', description: 'One Weibo post found for a keyword.', priceUsd: 0.001 },
        'bilibili-video': { title: 'Bilibili video', description: 'One Bilibili video found for a keyword.', priceUsd: 0.001 },
        'kuaishou-video': { title: 'Kuaishou video', description: 'One Kuaishou video found for a keyword.', priceUsd: 0.003 },
        'wechat-result': { title: 'WeChat result', description: 'One WeChat article or Channels video found for a keyword.', priceUsd: 0.002 },
        'zhihu-post': { title: 'Zhihu answer or article', description: 'One Zhihu answer or article found for a keyword.', priceUsd: 0.001 },
    },
    input: {
        searchQueries: {
            title: 'Search keywords',
            type: 'array',
            editor: 'stringList',
            description: 'Keywords, one per line, as people would type them in Chinese apps. Each keyword is searched on every platform you choose.',
            prefill: ['露营'],
        },
        platforms: {
            title: 'Platforms',
            type: 'array',
            editor: 'select',
            items: {
                type: 'string',
                enum: PLATFORMS,
                enumTitles: ['Douyin 抖音', 'Xiaohongshu 小红书 (RedNote)', 'Weibo 微博', 'Bilibili B站', 'Kuaishou 快手', 'WeChat 微信 (articles and Channels videos)', 'Zhihu 知乎'],
            },
            default: PLATFORMS,
            description: 'Where to search. Leave all selected to search everywhere.',
        },
        sort: {
            title: 'Sort',
            type: 'string',
            editor: 'select',
            enum: ['relevance', 'latest'],
            enumTitles: ['Most relevant', 'Newest first'],
            default: 'relevance',
            description: 'Most relevant (or hottest, on Weibo) first, or newest first, on every platform.',
        },
        maxResultsPerPlatform: {
            title: 'Max results per keyword and platform',
            type: 'integer',
            default: 20,
            minimum: 20,
            maximum: 500,
            description: 'At least 20. Results come in pages (7 to 20 depending on the platform) and the last page is kept whole, so a platform can return a few more than this number.',
        },
    },
    sections: [
        search({ platform: 'douyin', event: 'douyin-video', path: '/v1/douyin/search/videos', callPrice: 0.022, pageSize: 7, sort: 'relevance' }),
        search({ platform: 'xiaohongshu', event: 'xiaohongshu-note', path: '/v1/xiaohongshu/search/notes', callPrice: 0.045, pageSize: 20, sort: 'general' }),
        search({ platform: 'weibo', event: 'weibo-post', path: '/v1/weibo/search/posts', callPrice: 0.0025, pageSize: 10, sort: 'hot' }),
        search({ platform: 'bilibili', event: 'bilibili-video', path: '/v1/bilibili/search/videos', callPrice: 0.0025, pageSize: 20, sort: 'relevance' }),
        search({ platform: 'kuaishou', event: 'kuaishou-video', path: '/v1/kuaishou/search/videos', callPrice: 0.022, pageSize: 10, sort: 'relevance' }),
        search({ platform: 'wechat', event: 'wechat-result', path: '/v1/wechat/search/posts', callPrice: 0.022, pageSize: 20, sort: 'relevance' }),
        search({ platform: 'zhihu', event: 'zhihu-post', path: '/v1/zhihu/search/posts', callPrice: 0.0025, pageSize: 20, sort: 'relevance' }),
    ],
    readme: {
        intro: 'Search one keyword on Douyin 抖音, Xiaohongshu 小红书 (RedNote), Weibo 微博, Bilibili B站, Kuaishou 快手, WeChat 微信 and Zhihu 知乎 in a single run, and get every result in the same shape: text, link, likes, comments, shares, author and time, with a `platform` column. No logins, no cookies.',
        zh: {
            intro: '想让 AI agent 拿到国内社媒的实时数据，可以用 okdata 社媒数据 API 的这个多平台 Actor：一个关键词同时搜抖音、小红书、微博、B站、快手、微信和知乎，运行时现查，每个平台返回同一套字段（标题、正文、点赞、评论、作者、发布时间）。AI agent 可以通过 Apify 的 MCP 服务器（https://mcp.apify.com）把它当工具调用；okdata 自己也有 API 和 MCP 服务器，一个 key 能查的平台更多。',
            events: {
                'douyin-video': '抖音视频',
                'xiaohongshu-note': '小红书笔记',
                'weibo-post': '微博',
                'bilibili-video': 'B站视频',
                'kuaishou-video': '快手视频',
                'wechat-result': '微信文章或视频号作品',
                'zhihu-post': '知乎回答或文章',
            },
        },
        uses: [
            'See how a brand, product or topic is discussed across Chinese social media in one table.',
            'Compare where a topic is hottest: Douyin videos, RedNote notes, Weibo posts, Bilibili videos, WeChat articles.',
            'Feed cross-platform social listening into a dashboard, a spreadsheet or an AI summary.',
            'Find creators and content to work with on each platform.',
        ],
        returns: {
            douyin: 'Douyin videos', xiaohongshu: 'Xiaohongshu notes', weibo: 'Weibo posts', bilibili: 'Bilibili videos',
            kuaishou: 'Kuaishou videos', wechat: 'WeChat articles and Channels videos', zhihu: 'Zhihu answers and articles',
        },
        howTo: 'keywords, one per line, and the platforms to search',
        exampleInput: { searchQueries: ['露营'], platforms: ['douyin', 'xiaohongshu', 'weibo', 'bilibili'], maxResultsPerPlatform: 20 },
        costExample: 'one keyword, about 20 results on each of Douyin, Xiaohongshu, Weibo and Bilibili: 21 × $0.0045 + 20 × $0.0045 + 20 × $0.001 + 20 × $0.001 = $0.22.',
        faq: [
            ['Are the fields the same on every platform?', 'Yes: `title`, `text`, `url`, `author`, `metrics` and `published_at` mean the same everywhere; a count a platform does not show is `null`.'],
            ['Can I search only some platforms?', 'Yes. Pick them in "Platforms". Each platform you pick is searched for every keyword.'],
        ],
    },
};
