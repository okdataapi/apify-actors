// What this Actor reads and how each input maps to an okdata endpoint.
// The shared run loop (lib/runner.js) does paging, charging and the free-plan limit.
import { InputError, douyinVideoId, extractUrl } from './lib/links.js';
import { lookupId } from './lib/runner.js';

export default {
    name: 'douyin-comments',
    order: 12,
    title: 'Douyin 抖音 Comments Scraper – No Login',
    description: 'Scrape the comments on Douyin (抖音) videos: text, likes, reply counts, IP region and time. Paste video links or share texts, no login, no cookies.',
    seoTitle: 'Douyin Comments Scraper (抖音评论)',
    seoDescription: 'Export the comments on Douyin (抖音) videos with likes, replies, IP region and time. Share links work. No login. JSON, CSV or Excel.',
    platformName: 'Douyin comments',
    categories: ['SOCIAL_MEDIA', 'MARKETING', 'AUTOMATION'],
    views: ['comments'],
    events: {
        comment: { title: 'Comment', description: 'One comment on a video you gave.', priceUsd: 0.001 },
    },
    input: {
        videoUrls: {
            title: 'Video links or IDs',
            type: 'array',
            editor: 'stringList',
            description: 'Video links (douyin.com/video/… or v.douyin.com share links; the whole share text works too) or video IDs, one per line.',
            prefill: ['https://www.douyin.com/video/7653421528251687673'],
        },
        maxCommentsPerVideo: {
            title: 'Max comments per video',
            type: 'integer',
            default: 100,
            minimum: 1,
            maximum: 10000,
            description: 'Comments come in pages of about 20, hottest first; the last page is kept whole.',
        },
    },
    sections: [{
        key: 'comments',
        title: 'Video links or IDs',
        field: 'videoUrls',
        maxField: 'maxCommentsPerVideo',
        kind: 'comment',
        event: 'comment',
        path: '/v1/douyin/list/video_comments',
        callPrice: 0.0025,
        pageSize: 20,
        example: '7301234567890123456',
        plan: async (entry, input, ctx) => {
            const id = douyinVideoId(entry);
            if (id) return { params: { id } };
            const url = extractUrl(entry);
            if (!url) throw new InputError(`Not a Douyin video link or ID: ${entry.slice(0, 80)}`);
            return { params: { id: await lookupId(ctx, '/v1/douyin/get/video', { url }, 'Douyin video') } };
        },
    }],
    readme: {
        intro: 'Export the comments on any Douyin (抖音) video, hottest first: what people say, likes on each comment, reply counts, the IP region and the time. Paste video links or the share text from the app and click Start; no account or cookies.',
        uses: [
            'Read buyer questions and objections under product videos.',
            'Measure reactions to your own or a competitor\'s videos and live-commerce clips.',
            'Feed comments into sentiment analysis, topic clustering or an AI summary.',
        ],
        returns: { comments: 'Comments: text, likes, reply count, IP region, time, commenter' },
        howTo: 'video links, share texts or IDs, one per line',
        exampleInput: { videoUrls: ['https://www.douyin.com/video/7653421528251687673'], maxCommentsPerVideo: 100 },
        costExample: '100 comments: 100 × $0.001 = $0.10.',
    },
};
