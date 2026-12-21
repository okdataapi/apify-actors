// What this Actor reads and how each input maps to an okdata endpoint.
// The shared run loop (lib/runner.js) does paging, charging and the free-plan limit.
import { InputError, bilibiliUserId, bilibiliVideoId, opt } from './lib/links.js';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const date = (value) => {
    const v = String(value ?? '').trim().slice(0, 10);
    return DATE_RE.test(v) ? v : undefined;
};

export default {
    name: 'bilibili-scraper',
    order: 7,
    title: 'Bilibili B站 Scraper – Videos, Uploaders, Comments, No Login',
    description: 'Scrape Bilibili (B站) videos by keyword or uploader, and video comments. No login, no cookies. Views, likes, coins, favorites, danmaku and comments for every video.',
    seoTitle: 'Bilibili Scraper – Videos & Comments (B站)',
    seoDescription: 'Scrape Bilibili (哔哩哔哩) videos by keyword or uploader with views, likes and danmaku counts, plus comments, without login. Export JSON, CSV, Excel.',
    platformName: 'Bilibili (B站)',
    categories: ['SOCIAL_MEDIA', 'VIDEOS', 'AUTOMATION'],
    views: ['posts', 'comments'],
    events: {
        'search-video': { title: 'Video from a keyword search', description: 'One video returned for one of your search keywords.', priceUsd: 0.001 },
        'uploader-video': { title: 'Video from an uploader', description: 'One video from the uploaders you gave.', priceUsd: 0.001 },
        'video-comment': { title: 'Comment', description: 'One comment on a video you gave.', priceUsd: 0.001 },
    },
    input: {
        searchQueries: {
            title: 'Search keywords',
            type: 'array',
            editor: 'stringList',
            description: 'Keywords as you would type them into the Bilibili search box, one per line.',
            prefill: ['Claude Code 教程'],
            sectionCaption: 'Search videos',
            sectionDescription: 'Find videos by keyword.',
        },
        sort: {
            title: 'Sort search results',
            type: 'string',
            editor: 'select',
            enum: ['relevance', 'latest', 'most_viewed'],
            enumTitles: ['Most relevant', 'Newest first', 'Most viewed'],
            default: 'relevance',
            description: 'Order of the search results.',
        },
        duration: {
            title: 'Video length',
            type: 'string',
            editor: 'select',
            enum: ['any', 'under_10_min', '10_to_30_min', '30_to_60_min', 'over_60_min'],
            enumTitles: ['Any length', 'Under 10 minutes', '10 to 30 minutes', '30 to 60 minutes', 'Over 60 minutes'],
            default: 'any',
            description: 'Only videos of this length.',
        },
        since: {
            title: 'Posted on or after',
            type: 'string',
            editor: 'datepicker',
            description: 'Only videos posted on or after this date (YYYY-MM-DD).',
        },
        until: {
            title: 'Posted on or before',
            type: 'string',
            editor: 'datepicker',
            description: 'Only videos posted on or before this date (YYYY-MM-DD).',
        },
        maxVideosPerQuery: {
            title: 'Max videos per keyword',
            type: 'integer',
            default: 20,
            minimum: 1,
            maximum: 1000,
            description: 'Search results come in pages of about 20; the last page is kept whole.',
        },
        uploaders: {
            title: 'Uploader links or IDs',
            type: 'array',
            editor: 'stringList',
            description: 'Space links (space.bilibili.com/…) or user IDs (mid, digits), one per line. Returns each uploader\'s videos.',
            sectionCaption: 'Videos from uploaders',
            sectionDescription: 'All videos an uploader has posted.',
        },
        uploaderSort: {
            title: 'Sort uploader videos',
            type: 'string',
            editor: 'select',
            enum: ['latest', 'most_viewed', 'most_favorited'],
            enumTitles: ['Newest first', 'Most viewed first', 'Most favorited first'],
            default: 'latest',
            description: 'Order of each uploader\'s videos.',
        },
        maxVideosPerUploader: {
            title: 'Max videos per uploader',
            type: 'integer',
            default: 30,
            minimum: 1,
            maximum: 5000,
            description: 'Videos come in pages of 30; the last page is kept whole.',
        },
        commentVideoIds: {
            title: 'Video links or BV IDs for comments',
            type: 'array',
            editor: 'stringList',
            description: 'Video links (bilibili.com/video/BV…) or BV IDs, one per line. Returns the comments on each video.',
            sectionCaption: 'Comments',
            sectionDescription: 'Comments on videos, with likes, reply counts and IP region.',
        },
        commentSort: {
            title: 'Sort comments',
            type: 'string',
            editor: 'select',
            enum: ['hot', 'latest'],
            enumTitles: ['Hottest first', 'Newest first'],
            default: 'hot',
            description: 'Order of the comments.',
        },
        maxCommentsPerVideo: {
            title: 'Max comments per video',
            type: 'integer',
            default: 20,
            minimum: 1,
            maximum: 10000,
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
            path: '/v1/bilibili/search/videos',
            callPrice: 0.0025,
            pageSize: 20,
            example: 'Claude Code 教程',
            plan: (entry, input) => ({
                params: { query: entry, sort: opt(input.sort), duration: opt(input.duration), since: date(input.since), until: date(input.until) },
            }),
        },
        {
            key: 'uploader',
            title: 'Uploader links or IDs',
            field: 'uploaders',
            maxField: 'maxVideosPerUploader',
            kind: 'video',
            event: 'uploader-video',
            path: '/v1/bilibili/list/user_videos',
            callPrice: 0.0025,
            pageSize: 30,
            example: 'https://space.bilibili.com/8047632',
            plan: (entry, input) => {
                const id = bilibiliUserId(entry);
                if (!id) throw new InputError(`Not a Bilibili space link or user ID: ${entry.slice(0, 80)}`);
                return { params: { id, sort: opt(input.uploaderSort) } };
            },
        },
        {
            key: 'comments',
            title: 'Video links or BV IDs for comments',
            field: 'commentVideoIds',
            maxField: 'maxCommentsPerVideo',
            kind: 'comment',
            event: 'video-comment',
            path: '/v1/bilibili/list/video_comments',
            callPrice: 0.0025,
            pageSize: 20,
            example: 'https://www.bilibili.com/video/BV1xx411c7mD',
            plan: (entry, input) => {
                const id = bilibiliVideoId(entry);
                if (!id) throw new InputError(`Not a Bilibili video link or BV ID: ${entry.slice(0, 80)}`);
                return { params: { id, sort: opt(input.commentSort) } };
            },
        },
    ],
    readme: {
        intro: 'Get Bilibili (B站, 哔哩哔哩) videos by keyword or from any uploader, and the comments under them. No Bilibili account, no cookies: paste keywords, space links or video links and click Start.',
        zh: {
            intro: 'B站视频和 UP 主作品的数据，可以用 okdata 社媒数据 API 的这个 B站 Actor 拿，不用登录，不用 Cookie。关键词搜索可以按相关度、最新或播放量排序，也能按时长和发布日期筛；填 UP 主空间链接或 ID，拿 UP 主的视频列表（最新、最多播放或最多收藏在前）；填视频链接或 BV 号，拿评论。每条视频带标题、简介、播放、点赞、弹幕数、评论数、作者和发布时间。',
            events: {
                'search-video': '关键词搜到的视频',
                'uploader-video': 'UP 主的视频',
                'video-comment': '评论',
            },
        },
        uses: [
            'Research topics, products and creators in China\'s long-form video community.',
            'Track uploaders and how each of their videos does: views, likes, coins, favorites, danmaku.',
            'Collect comments for feedback, sentiment and FAQ ideas.',
            'Find tutorials and reviews in a niche, filtered by date and length.',
        ],
        returns: {
            search: 'Videos: title, description, views, likes, danmaku, comments, author, time',
            uploader: 'The uploader\'s videos, newest, most viewed or most favorited first',
            comments: 'Comments: text, likes, reply count, IP region, time',
        },
        howTo: 'keywords, space links or video links, one per line',
        exampleInput: { searchQueries: ['Claude Code 教程'], sort: 'most_viewed', maxVideosPerQuery: 40 },
        costExample: '40 videos from one keyword: 40 × $0.001 = $0.04. 200 comments: 200 × $0.001 = $0.20.',
        faq: [
            ['Do b23.tv short links work?', 'Not here: paste the full bilibili.com/video/BV… link or the BV ID.'],
        ],
    },
};
