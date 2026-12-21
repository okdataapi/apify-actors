// What this Actor reads and how each input maps to an okdata endpoint.
// The shared run loop (lib/runner.js) does paging, charging and the free-plan limit.
import { InputError, channelsAccountId, channelsVideoId, extractUrl, opt } from './lib/links.js';
import { lookupId } from './lib/runner.js';

const videoId = async (entry, ctx) => {
    const id = channelsVideoId(entry);
    if (id) return id;
    const url = extractUrl(entry);
    if (url) return lookupId(ctx, '/v1/wechat_channels/get/video', { url }, 'Channels video');
    if (/^export\//.test(entry.trim())) return lookupId(ctx, '/v1/wechat_channels/get/video', { id: entry.trim() }, 'Channels video');
    throw new InputError(`Not a Channels video ID, export/… ID or share link: ${entry.slice(0, 80)}`);
};

export default {
    name: 'wechat-channels-scraper',
    order: 5,
    title: 'WeChat Channels 视频号 Scraper – Videos, Comments, No Login',
    description: 'Scrape WeChat Channels (微信视频号) videos by keyword or account, and their comments. No QR login, no cookies. Likes, comments, shares, saves and time for every video.',
    seoTitle: 'WeChat Channels Scraper – Videos & Comments (视频号)',
    seoDescription: 'Scrape WeChat Channels (视频号) videos by keyword or account, with likes, comments and shares, plus video comments. No QR login. Export JSON or CSV.',
    platformName: 'WeChat Channels (视频号)',
    categories: ['SOCIAL_MEDIA', 'VIDEOS', 'AUTOMATION'],
    views: ['posts', 'comments'],
    events: {
        'search-video': { title: 'Video from a keyword search', description: 'One Channels video returned for one of your search keywords.', priceUsd: 0.003 },
        'account-video': { title: 'Video from an account', description: 'One video from the Channels accounts you gave.', priceUsd: 0.0045 },
        'video-comment': { title: 'Comment', description: 'One comment on a video you gave.', priceUsd: 0.0015 },
    },
    input: {
        searchQueries: {
            title: 'Search keywords',
            type: 'array',
            editor: 'stringList',
            description: 'Keywords for WeChat Search, one per line. Returns Channels videos with the description, account name, time posted, length and cover. Search results usually come without like counts; account lists have every count.',
            prefill: ['露营装备推荐'],
            sectionCaption: 'Search videos',
            sectionDescription: 'Find Channels videos by keyword.',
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
            description: 'Only videos posted in this period.',
        },
        maxVideosPerQuery: {
            title: 'Max videos per keyword',
            type: 'integer',
            default: 20,
            minimum: 1,
            maximum: 500,
            description: 'Search results come in pages of about 10; the last page is kept whole.',
        },
        accounts: {
            title: 'Channels accounts',
            type: 'array',
            editor: 'stringList',
            description: 'Account IDs (v2_…@finder) or account names, one per line. A name is looked up in WeChat Search and the best match is used. Returns each account\'s videos, newest first, with likes, comments, shares and saves.',
            sectionCaption: 'Videos from accounts',
            sectionDescription: 'All videos a Channels account has posted.',
        },
        maxVideosPerAccount: {
            title: 'Max videos per account',
            type: 'integer',
            default: 15,
            minimum: 1,
            maximum: 2000,
            description: 'Videos come in pages of about 15; the last page is kept whole.',
        },
        commentVideoIds: {
            title: 'Video IDs or links for comments',
            type: 'array',
            editor: 'stringList',
            description: 'Video IDs (digits, from an account list), export/… IDs from a search, or share links, one per line. Returns the top-level comments on each video, hottest first.',
            sectionCaption: 'Comments',
            sectionDescription: 'Comments on videos, with likes, reply counts and IP region.',
        },
        maxCommentsPerVideo: {
            title: 'Max comments per video',
            type: 'integer',
            default: 25,
            minimum: 1,
            maximum: 5000,
            description: 'Comments come in pages of about 25; the last page is kept whole.',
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
            path: '/v1/wechat_channels/search/videos',
            callPrice: 0.022,
            pageSize: 10,
            example: '露营装备推荐',
            plan: (entry, input) => ({ params: { query: entry, sort: opt(input.sort), published_within: opt(input.publishedWithin) } }),
        },
        {
            key: 'account',
            title: 'Channels accounts',
            field: 'accounts',
            maxField: 'maxVideosPerAccount',
            kind: 'video',
            event: 'account-video',
            path: '/v1/wechat_channels/list/user_videos',
            callPrice: 0.045,
            pageSize: 15,
            example: 'v2_060000231003b20faec8c6e4811dc1d4c602ee30b0771bbcf220c67926bb76ab7702ac335a53@finder',
            plan: async (entry, input, ctx) => ({
                params: { id: channelsAccountId(entry) ?? await lookupId(ctx, '/v1/wechat_channels/search/users', { query: entry }, 'Channels account') },
            }),
        },
        {
            key: 'comments',
            title: 'Video IDs or links for comments',
            field: 'commentVideoIds',
            maxField: 'maxCommentsPerVideo',
            kind: 'comment',
            event: 'video-comment',
            path: '/v1/wechat_channels/list/video_comments',
            callPrice: 0.022,
            pageSize: 25,
            example: '15051893554318805499',
            plan: async (entry, input, ctx) => ({ params: { id: await videoId(entry, ctx) } }),
        },
    ],
    readme: {
        intro: 'Get WeChat Channels (微信视频号) videos by keyword or from any account, and the comments under them. No QR login, no cookies, no phone: paste keywords, account names or video links and click Start.',
        zh: {
            intro: '视频号的作品和评论数据，可以用 okdata 社媒数据 API 的这个视频号 Actor 拿，不用扫码登录微信，不用 Cookie。按关键词搜作品，返回描述、账号名、发布时间、时长和链接；按账号拿作品列表，还带点赞、评论、转发和收藏数；填作品 ID 或链接拿评论，带点赞数、回复数、IP 属地和时间。',
            events: {
                'search-video': '关键词搜到的作品',
                'account-video': '账号下的作品',
                'video-comment': '评论',
            },
        },
        uses: [
            'Find what is posted on Channels about your market, brand or product.',
            'Monitor competitors\' and creators\' Channels accounts and how each video does.',
            'Collect comments for customer feedback and content ideas.',
            'Track Channels next to Douyin and Xiaohongshu with the same fields.',
        ],
        returns: {
            search: 'Videos: description, account name, time, length, cover, link',
            account: 'Videos: description, time, likes, comments, shares, saves, length',
            comments: 'Comments: text, likes, reply count, IP region, time',
        },
        howTo: 'keywords, account names or IDs, or video IDs and links, one per line',
        exampleInput: { accounts: ['央视新闻'], maxVideosPerAccount: 15 },
        costExample: '15 videos from one account: 15 × $0.0045 = $0.0675. 50 comments: 50 × $0.0015 = $0.075.',
        faq: [
            ['Why do search results have no like counts?', 'WeChat Search does not show them for most videos. The account video list has every count, so search for the account and list its videos.'],
            ['Which ID do comments need?', 'The digit video ID from an account list. Search results give an export/… ID and share links work too; both are turned into the digit ID for you.'],
        ],
    },
};
