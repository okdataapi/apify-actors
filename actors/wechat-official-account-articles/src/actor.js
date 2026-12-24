// What this Actor reads and how each input maps to an okdata endpoint.
// The shared run loop (lib/runner.js) does paging, charging and the free-plan limit.
import { InputError, opt, wechatAccountId, wechatArticleUrl } from './lib/links.js';
import { lookupId } from './lib/runner.js';

const articleUrlOrThrow = (entry) => {
    const url = wechatArticleUrl(entry);
    if (!url) throw new InputError(`Not a WeChat article link (mp.weixin.qq.com/s…): ${entry.slice(0, 80)}`);
    return url;
};

export default {
    name: 'wechat-official-account-articles',
    account: 'okdataapi',
    order: 3,
    title: 'WeChat Official Account 公众号 Scraper – Articles, Reads',
    description: 'Scrape WeChat Official Account (微信公众号) articles: an account\'s article history, keyword search, full article text and read counts. No QR login, no cookies.',
    seoTitle: 'WeChat Official Account Articles Scraper (公众号)',
    seoDescription: 'Get WeChat Official Account (公众号) article lists, full text, reads, likes and shares, and WeChat article search results, without QR login. Export JSON or CSV.',
    platformName: 'WeChat Official Accounts (微信公众号)',
    categories: ['SOCIAL_MEDIA', 'NEWS', 'AUTOMATION'],
    views: ['posts'],
    events: {
        'account-article': { title: 'Article from an account', description: 'One article from the article history of an account you gave.', priceUsd: 0.004 },
        'search-result': { title: 'Article from a keyword search', description: 'One article returned for one of your search keywords.', priceUsd: 0.002 },
        'article-detail': { title: 'Article full text', description: 'The full text of one article you gave, with its account and time.', priceUsd: 0.03 },
        'article-metrics': { title: 'Article counts', description: 'Reads, likes, 在看, shares, saves and comments of one article you gave.', priceUsd: 0.045 },
    },
    input: {
        accounts: {
            title: 'Official Accounts',
            type: 'array',
            editor: 'stringList',
            description: 'Original IDs (gh_…), WeChat IDs or account names, one per line. A name is looked up in WeChat Search and the closest account is used. Returns each account\'s articles, newest first.',
            prefill: ['36氪'],
            sectionCaption: 'Articles from accounts',
            sectionDescription: 'The article history of Official Accounts.',
        },
        maxArticlesPerAccount: {
            title: 'Max articles per account',
            type: 'integer',
            default: 20,
            minimum: 1,
            maximum: 2000,
            description: 'Articles come in pages of about 10; the last page is kept whole.',
        },
        searchQueries: {
            title: 'Search keywords',
            type: 'array',
            editor: 'stringList',
            description: 'Keywords for WeChat Search, one per line. Returns Official Account articles: title, summary, account name, time and link.',
            sectionCaption: 'Search articles',
            sectionDescription: 'Find articles on any Official Account by keyword.',
        },
        sort: {
            title: 'Sort search results',
            type: 'string',
            editor: 'select',
            enum: ['relevance', 'latest', 'popular'],
            enumTitles: ['Most relevant', 'Newest first', 'Most popular'],
            default: 'relevance',
            description: 'Order of the search results.',
        },
        publishedWithin: {
            title: 'Published within',
            type: 'string',
            editor: 'select',
            enum: ['any', 'day', 'week', 'half_year'],
            enumTitles: ['Any time', 'Last day', 'Last week', 'Last 6 months'],
            default: 'any',
            description: 'Only articles published in this period.',
        },
        maxResultsPerQuery: {
            title: 'Max articles per keyword',
            type: 'integer',
            default: 20,
            minimum: 1,
            maximum: 1000,
            description: 'Search results come in pages of about 20; the last page is kept whole.',
        },
        articleUrls: {
            title: 'Article links for full text',
            type: 'array',
            editor: 'stringList',
            description: 'Article links (mp.weixin.qq.com/s…), one per line. Returns the full text as plain text, with the account and the time it was published.',
            sectionCaption: 'Full text of articles',
            sectionDescription: 'Read whole articles from their links.',
        },
        metricsArticleUrls: {
            title: 'Article links for read counts',
            type: 'array',
            editor: 'stringList',
            description: 'Article links (short /s/ links or long links with __biz, mid, idx and sn), one per line. Returns reads, likes, 在看, shares, saves and comments right now.',
            sectionCaption: 'Read counts of articles',
            sectionDescription: 'How an article performs, from its link.',
        },
    },
    sections: [
        {
            key: 'account',
            title: 'Official Accounts',
            field: 'accounts',
            maxField: 'maxArticlesPerAccount',
            kind: 'article',
            event: 'account-article',
            path: '/v1/wechat_mp/list/account_articles',
            callPrice: 0.022,
            pageSize: 10,
            example: 'gh_363b924965e9',
            plan: async (entry, input, ctx) => {
                const id = wechatAccountId(entry) ?? await lookupId(ctx, '/v1/wechat/search/accounts', { query: entry }, 'Official Account');
                return { params: { id } };
            },
        },
        {
            key: 'search',
            title: 'Search keywords',
            field: 'searchQueries',
            maxField: 'maxResultsPerQuery',
            kind: 'article',
            event: 'search-result',
            path: '/v1/wechat/search/posts',
            callPrice: 0.022,
            pageSize: 20,
            example: '咖啡店开业',
            plan: (entry, input) => ({ params: { query: entry, type: 'article', sort: opt(input.sort), published_within: opt(input.publishedWithin) } }),
        },
        {
            key: 'detail',
            title: 'Article links for full text',
            field: 'articleUrls',
            kind: 'article',
            event: 'article-detail',
            path: '/v1/wechat_mp/get/article',
            callPrice: 0.022,
            single: true,
            example: 'https://mp.weixin.qq.com/s/xxxxxxxx',
            plan: (entry) => ({ params: { url: articleUrlOrThrow(entry) } }),
        },
        {
            key: 'metrics',
            title: 'Article links for read counts',
            field: 'metricsArticleUrls',
            kind: 'article-metrics',
            event: 'article-metrics',
            path: '/v1/wechat_mp/metrics/article',
            callPrice: 0.035,
            single: true,
            example: 'https://mp.weixin.qq.com/s/xxxxxxxx',
            plan: (entry) => ({ params: { url: articleUrlOrThrow(entry) } }),
        },
    ],
    readme: {
        intro: 'Get WeChat Official Account (微信公众号) articles without a QR login: the article history of any account, articles from WeChat Search by keyword, the full text of articles from their links, and their read counts.',
        zh: {
            intro: '批量获取公众号文章数据，可以用 okdata 社媒数据 API 的这个公众号 Actor：不用扫码登录微信，不用 Cookie。填公众号的原始 ID（gh_ 开头）、微信号或名称，拿这个号的历史文章，最新的在前；填关键词，搜所有公众号的文章，可以按相关度、最新或最热排序，也能限定发布时间；填文章链接，拿全文（纯文本，带公众号和发布时间），或者拿阅读数、点赞数、在看数、转发数、收藏数和评论数。只填名称时，用微信搜索里最接近的那个号。',
            events: { 'account-article': '公众号历史文章里的一篇', 'search-result': '关键词搜到的文章', 'article-detail': '文章全文', 'article-metrics': '文章的阅读、点赞、在看等数据' },
        },
        uses: [
            'Archive or monitor what competitors and industry media publish on WeChat.',
            'Find articles about a brand, product or topic across all Official Accounts.',
            'Turn articles into plain text for AI summaries, RAG or translation.',
            'Track reads, likes and shares of your own or others\' articles over time.',
        ],
        returns: {
            account: 'Articles: title, link, cover, time (full text with the section below)',
            search: 'Articles: title, summary, account name, time, link',
            detail: 'Full text as plain text, account, time',
            metrics: 'Reads, likes, 在看, shares, saves and comment count',
        },
        howTo: 'account IDs or names, keywords, or article links, one per line',
        exampleInput: { accounts: ['36氪'], maxArticlesPerAccount: 20 },
        costExample: '20 articles from one account: 20 × $0.004 = $0.08. Full text of 10 articles: 10 × $0.03 = $0.30.',
        singleNoun: 'full texts or read counts',
        faq: [
            ['Where do I find an account\'s gh_ ID?', 'You do not need it: an account name works, and the closest account from WeChat Search is used. For an exact match, use the original ID (gh_…) or the WeChat ID.'],
            ['Can I get read counts for many articles?', 'Yes. Paste the links into "Article links for read counts", one per line; each article is one event.'],
        ],
    },
};
