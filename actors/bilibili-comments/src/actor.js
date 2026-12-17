// What this Actor reads and how each input maps to an okdata endpoint.
// The shared run loop (lib/runner.js) does paging, charging and the free-plan limit.
import { InputError, bilibiliVideoId, opt } from './lib/links.js';

export default {
    name: 'bilibili-comments',
    order: 13,
    title: 'Bilibili B站 Comments Scraper – No Login',
    description: 'Scrape the comments on Bilibili (B站) videos: text, likes, reply counts, IP region and time, hottest or newest first. Paste video links, no login.',
    seoTitle: 'Bilibili Comments Scraper (B站评论)',
    seoDescription: 'Export the comments on Bilibili (哔哩哔哩) videos with likes, replies, IP region and time. No login. JSON, CSV or Excel.',
    platformName: 'Bilibili comments',
    categories: ['SOCIAL_MEDIA', 'MARKETING', 'AUTOMATION'],
    views: ['comments'],
    events: {
        comment: { title: 'Comment', description: 'One comment on a video you gave.', priceUsd: 0.001 },
    },
    input: {
        videoUrls: {
            title: 'Video links or BV IDs',
            type: 'array',
            editor: 'stringList',
            description: 'Video links (bilibili.com/video/BV…) or BV IDs, one per line.',
            prefill: ['https://www.bilibili.com/video/BV1CV1szzEV4'],
        },
        sort: {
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
            default: 100,
            minimum: 1,
            maximum: 10000,
            description: 'Comments come in pages of about 20; the last page is kept whole.',
        },
    },
    sections: [{
        key: 'comments',
        title: 'Video links or BV IDs',
        field: 'videoUrls',
        maxField: 'maxCommentsPerVideo',
        kind: 'comment',
        event: 'comment',
        path: '/v1/bilibili/list/video_comments',
        callPrice: 0.0025,
        pageSize: 20,
        example: 'BV1KjoxBoEQJ',
        plan: (entry, input) => {
            const id = bilibiliVideoId(entry);
            if (!id) throw new InputError(`Not a Bilibili video link or BV ID: ${entry.slice(0, 80)}`);
            return { params: { id, sort: opt(input.sort) } };
        },
    }],
    readme: {
        intro: 'Export the comments on any Bilibili (B站) video, hottest or newest first: what viewers say, likes, reply counts, the IP region and the time. Paste video links and click Start; no account or cookies.',
        uses: [
            'Read viewer feedback on reviews, tutorials and product videos.',
            'Measure reactions to your own or a competitor\'s videos.',
            'Feed comments into sentiment analysis or an AI summary.',
        ],
        returns: { comments: 'Comments: text, likes, reply count, IP region, time, commenter' },
        howTo: 'video links or BV IDs, one per line',
        exampleInput: { videoUrls: ['https://www.bilibili.com/video/BV1CV1szzEV4'], sort: 'hot', maxCommentsPerVideo: 100 },
        costExample: '100 comments: 100 × $0.001 = $0.10.',
    },
};
