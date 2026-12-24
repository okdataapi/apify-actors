// What this Actor reads and how each input maps to an okdata endpoint.
// The shared run loop (lib/runner.js) does paging, charging and the free-plan limit.
import { InputError, douyinUserId, douyinVideoId, extractUrl, opt } from './lib/links.js';
import { lookupId } from './lib/runner.js';

const videoId = async (entry, ctx) => {
    const id = douyinVideoId(entry);
    if (id) return id;
    const url = extractUrl(entry);
    if (!url) throw new InputError(`Not a Douyin video link or ID: ${entry.slice(0, 80)}`);
    return lookupId(ctx, '/v1/douyin/get/video', { url }, 'Douyin video');
};

const accountId = async (entry, ctx) => {
    const id = douyinUserId(entry);
    if (id) return id;
    const url = extractUrl(entry);
    if (!url) throw new InputError(`Not a Douyin account link or sec_uid: ${entry.slice(0, 80)}`);
    return lookupId(ctx, '/v1/douyin/get/user', { url }, 'Douyin account');
};

export default {
    name: 'douyin-scraper',
    account: 'okdataapi',
    order: 2,
    title: 'Douyin 抖音 Scraper – Videos, Comments, Accounts, No Login',
    description: 'Scrape Douyin (抖音, Chinese TikTok) videos by keyword or account, video details and comments. No login, no cookies. Likes, comments, shares, saves, hashtags and author for every video.',
    seoTitle: 'Douyin Scraper – Videos, Comments & Accounts (抖音)',
    seoDescription: 'Scrape Douyin (抖音) videos by keyword or account, video details and comments without login. Likes, comments, shares and more. Export JSON, CSV, Excel.',
    platformName: 'Douyin (抖音)',
    categories: ['SOCIAL_MEDIA', 'VIDEOS', 'AUTOMATION'],
    views: ['posts', 'comments'],
    events: {
        'search-video': { title: 'Video from a keyword search', description: 'One video returned for one of your search keywords.', priceUsd: 0.0045 },
        'profile-video': { title: 'Video from an account', description: 'One video from the accounts you gave.', priceUsd: 0.001 },
        'video-detail': { title: 'Video detail', description: 'Text, counts, author, music and hashtags of one video you gave.', priceUsd: 0.0035 },
        'video-comment': { title: 'Comment', description: 'One comment on a video you gave.', priceUsd: 0.001 },
    },
    input: {
        searchQueries: {
            title: 'Search keywords',
            type: 'array',
            editor: 'stringList',
            description: 'Keywords as you would type them into the Douyin search box, one per line.',
            prefill: ['露营装备'],
            sectionCaption: 'Search videos',
            sectionDescription: 'Find videos by keyword.',
        },
        sort: {
            title: 'Sort search results',
            type: 'string',
            editor: 'select',
            enum: ['relevance', 'latest', 'most_liked'],
            enumTitles: ['Most relevant', 'Newest first', 'Most liked'],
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
            description: 'Search results come in pages of about 7 and the last page is kept whole, so a keyword can return a few more than this number.',
        },
        profileUrls: {
            title: 'Account links or sec_uid',
            type: 'array',
            editor: 'stringList',
            description: 'Account links (douyin.com/user/… or a v.douyin.com share link) or sec_uid IDs (MS4wLjABAAAA…), one per line.',
            sectionCaption: 'Videos from accounts',
            sectionDescription: 'All videos an account has posted.',
        },
        profileSort: {
            title: 'Sort account videos',
            type: 'string',
            editor: 'select',
            enum: ['latest', 'most_liked'],
            enumTitles: ['Newest first', 'Most liked first'],
            default: 'latest',
            description: 'Order of each account\'s videos.',
        },
        maxVideosPerProfile: {
            title: 'Max videos per account',
            type: 'integer',
            default: 20,
            minimum: 1,
            maximum: 5000,
            description: 'Videos come in pages of about 20; the last page is kept whole.',
        },
        videoUrls: {
            title: 'Video links or IDs',
            type: 'array',
            editor: 'stringList',
            description: 'Video links (share links work, also with the share text around them) or video IDs, one per line. Returns the full detail of each video.',
            sectionCaption: 'Video details',
            sectionDescription: 'Detail of videos you already have.',
        },
        commentVideoUrls: {
            title: 'Video links or IDs for comments',
            type: 'array',
            editor: 'stringList',
            description: 'Video links (share links work) or video IDs, one per line. Returns the top-level comments on each video, hottest first.',
            sectionCaption: 'Comments',
            sectionDescription: 'Comments on videos, with likes, reply counts and IP region.',
        },
        maxCommentsPerVideo: {
            title: 'Max comments per video',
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
            maxField: 'maxVideosPerQuery',
            kind: 'video',
            event: 'search-video',
            path: '/v1/douyin/search/videos',
            callPrice: 0.022,
            pageSize: 7,
            example: '露营装备',
            plan: (entry, input) => ({ params: { query: entry, sort: opt(input.sort), published_within: opt(input.publishedWithin), duration: opt(input.duration) } }),
        },
        {
            key: 'profile',
            title: 'Account links or sec_uid',
            field: 'profileUrls',
            maxField: 'maxVideosPerProfile',
            kind: 'video',
            event: 'profile-video',
            path: '/v1/douyin/list/user_videos',
            callPrice: 0.0025,
            pageSize: 20,
            example: 'https://www.douyin.com/user/MS4wLjABAAAAexample',
            plan: async (entry, input, ctx) => ({ params: { id: await accountId(entry, ctx), sort: opt(input.profileSort) } }),
        },
        {
            key: 'detail',
            title: 'Video links or IDs',
            field: 'videoUrls',
            kind: 'video',
            event: 'video-detail',
            path: '/v1/douyin/get/video',
            callPrice: 0.0025,
            single: true,
            example: 'https://www.douyin.com/video/7301234567890123456',
            plan: (entry) => {
                const id = douyinVideoId(entry);
                if (id) return { params: { id } };
                const url = extractUrl(entry);
                if (!url) throw new InputError(`Not a Douyin video link or ID: ${entry.slice(0, 80)}`);
                return { params: { url } };
            },
        },
        {
            key: 'comments',
            title: 'Video links or IDs for comments',
            field: 'commentVideoUrls',
            maxField: 'maxCommentsPerVideo',
            kind: 'comment',
            event: 'video-comment',
            path: '/v1/douyin/list/video_comments',
            callPrice: 0.0025,
            pageSize: 20,
            example: '7301234567890123456',
            plan: async (entry, input, ctx) => ({ params: { id: await videoId(entry, ctx) } }),
        },
    ],
    readme: {
        intro: 'Get Douyin (抖音, the Chinese TikTok) videos by keyword or from any account, the detail of videos you already have, and their comments. No Douyin account, no cookies, no browser: paste keywords, links or share texts and click Start.',
        zh: {
            intro: '批量获取抖音视频数据，可以用 okdata 社媒数据 API 的这个抖音 Actor：不用登录抖音，不用 Cookie，也不用开浏览器。一次可以填多个关键词（按综合、最新或最多点赞排序，也可以限定发布时间和视频时长）、多个账号主页链接（作品按最新或最多点赞排），或者一批视频链接，分享链接连同分享口令一起粘贴也能认。视频链接还能用来拿评论，按热度排，每条评论带点赞数、回复数、IP 属地和时间。',
            events: { 'search-video': '关键词搜到的视频', 'profile-video': '账号主页的视频', 'video-detail': '视频详情', 'video-comment': '评论' },
        },
        uses: [
            'Research what sells and trends on Douyin for a product, brand or category, ranked by likes and shares.',
            'Monitor competitors\' and creators\' accounts and how each video performs.',
            'Collect comments under videos for customer feedback, objections and content ideas.',
            'Send Douyin data to an AI agent, a spreadsheet or a dashboard on a schedule.',
        ],
        returns: {
            search: 'Videos: text, likes, comments, shares, saves, hashtags, author, time',
            profile: 'The account\'s videos, newest or most liked first, with the same fields',
            detail: 'Text, counts, author, music and hashtags of each video',
            comments: 'Comments: text, likes, reply count, IP region, time',
        },
        howTo: 'keywords, account links, video links or share texts, one per line',
        exampleInput: { searchQueries: ['露营装备'], sort: 'most_liked', maxVideosPerQuery: 21 },
        costExample: '21 videos from one keyword: 21 × $0.0045 = $0.0945. 100 comments: 100 × $0.001 = $0.10.',
        singleNoun: 'video details',
        faq: [
            ['Can I paste the share text from the Douyin app?', 'Yes. Paste the whole share text or just the v.douyin.com link; the link is read from it.'],
            ['Why does a search return fewer videos than I asked for?', 'Douyin shows a limited number of results per keyword and filter. Try other keywords, another sort order or a time filter.'],
        ],
    },
};
