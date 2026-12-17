// What this Actor reads and how each input maps to an okdata endpoint.
// The shared run loop (lib/runner.js) does paging, charging and the free-plan limit.
import { idOrUrl, instagramShortcode } from './lib/links.js';

export default {
    name: 'instagram-comments',
    order: 14,
    title: 'Instagram Comments Scraper – Posts & Reels, No Login',
    description: 'Scrape the comments on Instagram posts and reels: text, likes and time, newest first. Paste post or reel links, no login, no cookies.',
    seoTitle: 'Instagram Comments Scraper – Posts & Reels',
    seoDescription: 'Export the comments on Instagram posts and reels with likes and time, from links. No login, no cookies. JSON, CSV or Excel.',
    platformName: 'Instagram comments',
    categories: ['SOCIAL_MEDIA', 'MARKETING', 'AUTOMATION'],
    views: ['comments'],
    events: {
        comment: { title: 'Comment', description: 'One comment on a post or reel you gave.', priceUsd: 0.001 },
    },
    input: {
        postUrls: {
            title: 'Post or reel links',
            type: 'array',
            editor: 'stringList',
            description: 'Post or reel links (instagram.com/p/… or /reel/…) or shortcodes, one per line.',
            prefill: ['https://www.instagram.com/p/DeCPVhERA8e/'],
        },
        maxCommentsPerPost: {
            title: 'Max comments per post',
            type: 'integer',
            default: 45,
            minimum: 1,
            maximum: 10000,
            description: 'Comments come in pages of about 15, newest first; the last page is kept whole.',
        },
    },
    sections: [{
        key: 'comments',
        title: 'Post or reel links',
        field: 'postUrls',
        maxField: 'maxCommentsPerPost',
        kind: 'comment',
        event: 'comment',
        path: '/v1/instagram/list/post_comments',
        callPrice: 0.005,
        pageSize: 15,
        example: 'https://www.instagram.com/p/DeCPVhERA8e/',
        plan: (entry) => ({ params: idOrUrl(entry, instagramShortcode, 'Instagram post') }),
    }],
    readme: {
        intro: 'Export the comments on any public Instagram post or reel, newest first: what people say, likes on each comment and the time. Paste links and click Start; no Instagram account or cookies.',
        uses: [
            'Read audience reactions to your own, a competitor\'s or an influencer\'s posts.',
            'Collect questions and objections under product posts and reels.',
            'Feed comments into sentiment analysis or an AI summary.',
        ],
        returns: { comments: 'Comments: text, likes, time, commenter' },
        howTo: 'post or reel links, one per line',
        exampleInput: { postUrls: ['https://www.instagram.com/p/DeCPVhERA8e/'], maxCommentsPerPost: 45 },
        costExample: '45 comments: 45 × $0.001 = $0.045.',
    },
};
