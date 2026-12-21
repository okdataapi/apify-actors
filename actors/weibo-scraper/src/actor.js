// What this Actor reads and how each input maps to an okdata endpoint.
// The shared run loop (lib/runner.js) does paging, charging and the free-plan limit.
import { InputError, extractUrl, opt, weiboUserId } from './lib/links.js';

const BOARDS = ['main', 'entertainment', 'life', 'society'];

export default {
    name: 'weibo-scraper',
    order: 8,
    title: 'Weibo 微博 Scraper – Posts, Hot Search 热搜, Comments, No Login',
    description: 'Scrape Weibo (微博) posts by keyword or user, the hot search list (热搜榜) and post comments. No login, no cookies. Reposts, comments and likes for every post.',
    seoTitle: 'Weibo Scraper – Posts, Hot Search & Comments (微博)',
    seoDescription: 'Scrape Weibo (微博) posts by keyword or user, the hot search list (热搜) and comments, without login. Reposts, comments, likes. Export JSON, CSV, Excel.',
    platformName: 'Weibo (微博)',
    categories: ['SOCIAL_MEDIA', 'NEWS', 'AUTOMATION'],
    views: ['posts', 'trends', 'comments'],
    events: {
        'search-post': { title: 'Post from a keyword search', description: 'One post returned for one of your search keywords.', priceUsd: 0.001 },
        'hot-search-entry': { title: 'Hot search entry', description: 'One entry of a hot search board, with rank and heat.', priceUsd: 0.001 },
        'user-post': { title: 'Post from a user', description: 'One post from the users you gave.', priceUsd: 0.001 },
        'post-comment': { title: 'Comment', description: 'One comment on a post you gave.', priceUsd: 0.001 },
    },
    input: {
        searchQueries: {
            title: 'Search keywords',
            type: 'array',
            editor: 'stringList',
            description: 'Keywords as you would type them into the Weibo search box, one per line.',
            prefill: ['新品发布'],
            sectionCaption: 'Search posts',
            sectionDescription: 'Find posts by keyword.',
        },
        sort: {
            title: 'Sort search results',
            type: 'string',
            editor: 'select',
            enum: ['hot', 'latest'],
            enumTitles: ['Hottest first', 'Newest first'],
            default: 'hot',
            description: 'Order of the search results.',
        },
        maxPostsPerQuery: {
            title: 'Max posts per keyword',
            type: 'integer',
            default: 20,
            minimum: 1,
            maximum: 1000,
            description: 'Search results come in pages of about 10; the last page is kept whole.',
        },
        hotSearchBoards: {
            title: 'Hot search boards',
            type: 'array',
            editor: 'select',
            items: { type: 'string', enum: BOARDS, enumTitles: ['Hot search 热搜榜', 'Entertainment 文娱', 'Life 生活', 'Society 社会'] },
            default: [],
            description: 'Boards to read, each about 50 entries with rank and heat. Leave empty to skip.',
            sectionCaption: 'Hot search 热搜',
            sectionDescription: 'What China is talking about right now.',
        },
        userIds: {
            title: 'User links or IDs',
            type: 'array',
            editor: 'stringList',
            description: 'Profile links (weibo.com/u/…) or user IDs (uid, digits), one per line. Returns each user\'s posts and reposts, newest first.',
            sectionCaption: 'Posts from users',
            sectionDescription: 'Everything a user has posted.',
        },
        maxPostsPerUser: {
            title: 'Max posts per user',
            type: 'integer',
            default: 20,
            minimum: 1,
            maximum: 5000,
            description: 'Posts come in pages of about 20; the last page is kept whole.',
        },
        commentPostUrls: {
            title: 'Post links or IDs for comments',
            type: 'array',
            editor: 'stringList',
            description: 'Post links (weibo.com/<user>/…, m.weibo.cn/detail/… or m.weibo.cn/status/…) or post IDs (digits), one per line. Returns the comments, hottest first.',
            sectionCaption: 'Comments',
            sectionDescription: 'Comments on posts, with likes, reply counts and IP region.',
        },
        maxCommentsPerPost: {
            title: 'Max comments per post',
            type: 'integer',
            default: 20,
            minimum: 1,
            maximum: 5000,
            description: 'Comments come in pages of about 20; the last page is kept whole.',
        },
    },
    sections: [
        {
            key: 'search',
            title: 'Search keywords',
            field: 'searchQueries',
            maxField: 'maxPostsPerQuery',
            kind: 'post',
            event: 'search-post',
            path: '/v1/weibo/search/posts',
            callPrice: 0.0025,
            pageSize: 10,
            example: '新品发布',
            plan: (entry, input) => ({ params: { query: entry, sort: opt(input.sort) } }),
        },
        {
            key: 'hot',
            title: 'Hot search boards',
            fixedEntries: (input) => (Array.isArray(input.hotSearchBoards) ? input.hotSearchBoards.filter((b) => BOARDS.includes(b)) : []),
            defaultMax: 50,
            kind: 'trend',
            event: 'hot-search-entry',
            path: '/v1/weibo/list/trends',
            callPrice: 0.0025,
            pageSize: 50,
            example: 'entertainment',
            plan: (board) => (board === 'main' ? { params: {} } : { path: '/v1/weibo/hotspots/list', params: { board } }),
        },
        {
            key: 'user',
            title: 'User links or IDs',
            field: 'userIds',
            maxField: 'maxPostsPerUser',
            kind: 'post',
            event: 'user-post',
            path: '/v1/weibo/list/user_posts',
            callPrice: 0.0025,
            pageSize: 20,
            example: 'https://weibo.com/u/2803301701',
            plan: (entry) => {
                const id = weiboUserId(entry);
                if (!id) throw new InputError(`Not a Weibo profile link or user ID: ${entry.slice(0, 80)}`);
                return { params: { id } };
            },
        },
        {
            key: 'comments',
            title: 'Post links or IDs for comments',
            field: 'commentPostUrls',
            maxField: 'maxCommentsPerPost',
            kind: 'comment',
            event: 'post-comment',
            path: '/v1/weibo/list/post_comments',
            callPrice: 0.0025,
            pageSize: 20,
            example: 'https://weibo.com/2803301701/RqVtdeh0m',
            plan: (entry) => {
                const url = extractUrl(entry);
                if (url) return { params: { url } };
                if (/^\s*\d{10,20}\s*$/.test(entry)) return { params: { id: entry.trim() } };
                throw new InputError(`Not a Weibo post link or ID: ${entry.slice(0, 80)}`);
            },
        },
    ],
    readme: {
        intro: 'Get Weibo (微博) posts by keyword or from any user, the hot search boards (热搜榜) with rank and heat, and the comments under posts. No Weibo account, no cookies: paste keywords, profile links or post links and click Start.',
        zh: {
            intro: '微博热搜、关键词搜索和评论数据，可以用 okdata 社媒数据 API 的这个微博 Actor 拿，不用登录微博，不用 Cookie。热搜榜（热搜、文娱、生活、社会）每条带排名、话题、热度和链接；关键词搜索和用户主页返回微博正文、转发数、评论数、点赞数、图片和话题；填微博链接拿评论，带点赞数、回复数和 IP 属地。哪条输入没拿到数据，运行结束后会列在 OUTPUT 记录里，附原因。',
            events: {
                'search-post': '关键词搜到的微博',
                'hot-search-entry': '热搜榜上的一条',
                'user-post': '用户主页的微博',
                'post-comment': '评论',
            },
        },
        uses: [
            'Monitor what is said about a brand, product or event on Weibo, as it happens.',
            'Track the hot search list (热搜) every hour with Apify Schedules.',
            'Follow KOLs, media and official accounts and how their posts perform.',
            'Collect comments for public sentiment and feedback.',
        ],
        returns: {
            search: 'Posts: text, reposts, comments, likes, pictures, topics, author, time',
            hot: 'Board entries: rank, topic, heat, link',
            user: 'The user\'s posts and reposts, newest first',
            comments: 'Comments: text, likes, reply count, IP region, time',
        },
        howTo: 'keywords, hot search boards, profile links or post links',
        exampleInput: { searchQueries: ['新品发布'], sort: 'latest', maxPostsPerQuery: 20, hotSearchBoards: ['main'] },
        costExample: '20 posts and the 50-entry hot search list: 20 × $0.001 + 50 × $0.001 = $0.07.',
        faq: [
            ['How often does the hot search list change?', 'Every few minutes. Schedule the Actor (for example hourly) with only "Hot search boards" filled to keep a history.'],
        ],
    },
};
